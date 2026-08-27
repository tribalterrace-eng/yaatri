import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ServiceRequestGrid } from '@/app/journey/[id]/services/ServiceRequestGrid';
import { CANONICAL_JOURNEY_CASE_SCENARIO } from '@/domain/assistant/journey-case-selector';
import type { BookingDraft } from '@/domain/booking/types';
import { demoId, iso } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

function resetStore() {
  useSessionStore.setState({
    session: freshSession(),
    demoJourneyActive: false,
    draft: null,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
    locale: 'en',
  });
}

/**
 * Activates the demo journey on a given scenario at a given demo-clock
 * minute, and returns the journey id `getDemoFrontendState` derives for it —
 * `ServiceRequestGrid` renders its "ready" state only when the `journeyId`
 * prop matches that derived id.
 */
function activateJourney(scenarioId: Parameters<typeof freshSession>[0], clockMin = 90): string {
  const session = { ...freshSession(scenarioId), clockMin };
  useSessionStore.setState({ session, demoJourneyActive: true });
  const frontend = getDemoFrontendState(session);
  if (frontend.kind !== 'ready') throw new Error('scenario setup failed');
  return frontend.activeJourney.id;
}

const JOURNEY_ID = 'demo_journey_12951';

describe('ServiceRequestGrid — no active journey', () => {
  beforeEach(resetStore);

  it('shows the "No active journey" empty state with a "Plan a journey" action', () => {
    render(<ServiceRequestGrid journeyId={JOURNEY_ID} />);

    expect(screen.getByText('No active journey')).toBeInTheDocument();
    const action = screen.getByRole('link', { name: 'Plan a journey' });
    expect(action).toHaveAttribute('href', '/plan');
  });
});

describe('ServiceRequestGrid — missing confirmed seat', () => {
  beforeEach(resetStore);

  it('shows "Services need your confirmed seat" when the first passenger is not CNF/RAC', () => {
    // wl_unlikely_plan_b stays waitlisted (chart event "remainWaitlisted"), so
    // the first passenger's status is never CNF or RAC on this scenario.
    const journeyId = activateJourney('wl_unlikely_plan_b');

    render(<ServiceRequestGrid journeyId={journeyId} />);

    expect(screen.getByText('Services need your confirmed seat')).toBeInTheDocument();
    expect(
      screen.getByText(/A request attaches your coach and berth\. Yours is not confirmed yet/),
    ).toBeInTheDocument();
  });
});

describe('ServiceRequestGrid — layout and content, confirmed berth, ONBOARD phase', () => {
  beforeEach(resetStore);

  function renderOnboard() {
    const journeyId = activateJourney('happy_path_confirmed', 90);
    render(<ServiceRequestGrid journeyId={journeyId} />);
  }

  it('renders "Your active requests" before "Practical help" in the DOM', () => {
    renderOnboard();

    const headings = screen.getAllByRole('heading');
    const activeIndex = headings.findIndex((h) => /Your active requests/.test(h.textContent ?? ''));
    const practicalIndex = headings.findIndex((h) => h.textContent === 'Practical help');

    expect(activeIndex).toBeGreaterThanOrEqual(0);
    expect(practicalIndex).toBeGreaterThanOrEqual(0);
    expect(activeIndex).toBeLessThan(practicalIndex);
  });

  it('keeps urgent assistance in a separate region from Practical help', () => {
    renderOnboard();

    const urgentRegion = screen.getByRole('region', { name: 'Urgent assistance' });
    const practicalRegion = screen.getByRole('region', { name: 'Practical help' });

    expect(within(urgentRegion).getByRole('button', { name: /Medical help/ })).toBeInTheDocument();
    expect(within(urgentRegion).getByRole('button', { name: /Security help/ })).toBeInTheDocument();
    expect(within(urgentRegion).getByRole('button', { name: /Women's safety help/ })).toBeInTheDocument();

    expect(within(practicalRegion).queryByRole('button', { name: /Medical help/ })).not.toBeInTheDocument();
    expect(within(practicalRegion).queryByRole('button', { name: /Security help/ })).not.toBeInTheDocument();
    expect(within(practicalRegion).queryByRole('button', { name: /Women's safety help/ })).not.toBeInTheDocument();
  });

  it('never fabricates dispatch claims or invented ETAs', () => {
    renderOnboard();

    const body = document.body.textContent ?? '';
    expect(body).not.toMatch(/sent to staff immediately/i);
    expect(body).not.toMatch(/dispatched/i);
    expect(body).not.toMatch(/will be dispatched/i);
    expect(body).not.toMatch(/~\d+m/);
  });

  it('makes food and comfort services explicit while onboard', () => {
    const draft: BookingDraft = {
      id: demoId('draft', 'services-food'),
      state: 'CONFIRMED',
      selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 },
      trainId: demoId('train', '12951'),
      passengers: [
        { id: demoId('passenger', 'services-food'), name: 'Asha Rao', age: 30, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false },
      ],
      boardingPoint: 'BCT',
      contactMobileMasked: '+91 ••••• ••342',
      quote: null,
      createdAt: iso('2026-08-24T14:30:00+05:30'),
      updatedAt: iso('2026-08-24T14:30:00+05:30'),
    };
    const session = { ...freshSession('happy_path_confirmed'), clockMin: 90, draftId: draft.id, bookingState: 'CONFIRMED' as const };
    useSessionStore.setState({ session, draft, demoJourneyActive: true });
    const frontend = getDemoFrontendState({ session, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
    if (frontend.kind !== 'ready') throw new Error('scenario setup failed');
    render(<ServiceRequestGrid journeyId={frontend.activeJourney.id} />);

    expect(screen.getByRole('heading', { name: 'Services while onboard' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Available onboard now' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Order food' })).toHaveAttribute('href', expect.stringMatching(/\/food$/));

    const practicalRegion = screen.getByRole('region', { name: 'Practical help' });
    expect(within(practicalRegion).getByRole('button', { name: /Clean my berth area/ })).toBeInTheDocument();
    expect(within(practicalRegion).getByRole('button', { name: /Drinking water/ })).toBeInTheDocument();
    expect(within(practicalRegion).getByRole('button', { name: /Fresh linen/ })).toBeInTheDocument();
  });

  it('uses the Hindi catalogue for the concierge hierarchy and urgent path', () => {
    const session = { ...freshSession('happy_path_confirmed'), clockMin: 90 };
    useSessionStore.setState({ session, demoJourneyActive: true, locale: 'hi' });
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('scenario setup failed');

    render(<ServiceRequestGrid journeyId={frontend.activeJourney.id} />);

    expect(screen.getByRole('heading', { name: 'यात्रा कन्सीयर्ज' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'तत्काल सहायता' })).toBeInTheDocument();
    expect(screen.getByText('आपकी सक्रिय अनुरोध')).toBeInTheDocument();
  });
});

describe('ServiceRequestGrid — phase-aware service previews', () => {
  beforeEach(resetStore);

  it('shows the at-station support preview without pretending unknown capability is requestable', () => {
    const journeyId = activateJourney('happy_path_confirmed', 60);
    render(<ServiceRequestGrid journeyId={journeyId} />);

    expect(screen.getByRole('heading', { name: 'Services at the station' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Station support preview' })).toBeInTheDocument();
    expect(screen.getAllByText('Availability not confirmed')).toHaveLength(3);
    expect(screen.getByText('Porter for luggage')).toBeInTheDocument();
    expect(screen.getByText('Wheelchair support')).toBeInTheDocument();
    expect(screen.getByText('Elderly passenger support')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Porter for luggage/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Preview another journey phase' })).toHaveAttribute(
      'href',
      `/journey/${journeyId}#journey-phase-demo`,
    );
  });
});

describe('ServiceRequestGrid — unknown capability values (porter)', () => {
  beforeEach(resetStore);

  it('shows unknown price, meeting point, ETA and provider for the explicit canonical porter capability', async () => {
    // The canonical Journey Case is the only explicit exception that permits
    // a locally-recorded porter request while those facts remain unknown.
    const journeyId = activateJourney(CANONICAL_JOURNEY_CASE_SCENARIO, 30);
    render(<ServiceRequestGrid journeyId={journeyId} />);

    // Porter is the one recommendation here, so it is promoted out of the
    // practical-help catalogue entirely rather than appearing twice — the
    // recommendation card's own action opens the identical detail view.
    expect(screen.queryByRole('button', { name: /^Porter for luggage$/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Review porter support/ }));

    expect(await screen.findByText('Price unavailable')).toBeInTheDocument();
    expect(screen.getByText('Unconfirmed')).toBeInTheDocument();
    expect(screen.getAllByText('Unknown — not supplied').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('No provider confirmed')).toBeInTheDocument();
  });
});

describe('ServiceRequestGrid — urgent two-step confirmation', () => {
  beforeEach(resetStore);

  it('requires an explicit confirm step before recording an urgent request', () => {
    const journeyId = activateJourney('happy_path_confirmed', 90);
    render(<ServiceRequestGrid journeyId={journeyId} />);

    fireEvent.click(screen.getByRole('button', { name: /Medical help/ }));
    const requestHelp = screen.getByRole('button', { name: 'Request urgent help' });
    expect(requestHelp).toBeInTheDocument();

    // Not yet recorded.
    expect(useSessionStore.getState().serviceRequests).toHaveLength(0);

    fireEvent.click(requestHelp);

    expect(screen.getByText('Confirm a simulated urgent request?')).toBeInTheDocument();
    expect(
      screen.getByText(/It does not contact a real responder and cannot guarantee a response\./),
    ).toBeInTheDocument();

    // Still not recorded until the explicit confirm.
    expect(useSessionStore.getState().serviceRequests).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: 'Yes, record simulated request' }));

    const requests = useSessionStore.getState().serviceRequests;
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({ kind: 'medical', state: 'REQUESTED' });
  });
});

describe('ServiceRequestGrid — idempotency', () => {
  beforeEach(resetStore);

  it('reopens the existing active request instead of creating a second one', () => {
    const journeyId = activateJourney('happy_path_confirmed', 90);
    render(<ServiceRequestGrid journeyId={journeyId} />);

    fireEvent.click(screen.getByRole('button', { name: /Clean my berth area/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue to review' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm and record request' }));

    expect(useSessionStore.getState().serviceRequests.filter((r) => r.kind === 'cleaning')).toHaveLength(1);

    // Tap the same practical-help item again.
    fireEvent.click(screen.getByRole('button', { name: /Clean my berth area/ }));

    expect(
      screen.getByText(/You already have this request open\. Here is its current state/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Continue to review' })).not.toBeInTheDocument();
    expect(useSessionStore.getState().serviceRequests.filter((r) => r.kind === 'cleaning')).toHaveLength(1);
  });
});

describe('ServiceRequestGrid — completed journey', () => {
  beforeEach(resetStore);

  it('offers no new onboard request once the journey has completed', () => {
    const journeyId = activateJourney('happy_path_confirmed', 180);
    render(<ServiceRequestGrid journeyId={journeyId} />);

    expect(screen.getByText('No onboard help is offered after a journey completes.')).toBeInTheDocument();
    expect(
      screen.getByText('No urgent option is configured for this phase in this prototype.'),
    ).toBeInTheDocument();
  });
});

describe('ServiceRequestGrid — offline', () => {
  beforeEach(resetStore);

  it('explains offline state and prevents raising a new request', () => {
    const journeyId = activateJourney('offline_ticket', 0);
    render(<ServiceRequestGrid journeyId={journeyId} />);

    expect(screen.getByText(/You are offline\. Stored requests stay readable\./)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Clean my berth area/ }));

    expect(
      screen.getByText(/You are offline\. A new request cannot be raised or queued right now/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Continue to review' })).not.toBeInTheDocument();
    expect(useSessionStore.getState().serviceRequests).toHaveLength(0);
  });
});
