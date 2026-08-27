import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({}),
}));

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={typeof src === 'string' ? src : ''} />
  ),
}));

import { JourneySpace } from '@/app/journey/[id]/JourneySpace';
import JourneyPage from '@/app/journey/page';
import { FoodOrdering } from '@/app/journey/[id]/food/FoodOrdering';
import { ServiceRequestGrid } from '@/app/journey/[id]/services/ServiceRequestGrid';
import TopServicesPage from '@/app/services/page';
import type { BookingDraft } from '@/domain/booking/types';
import { demoId, iso } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { FOOD_ITEMS } from '@/mocks/fixtures/food';
import { capabilityFor, pricingLabel } from '@/mocks/fixtures/service-capabilities';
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
  });
}

function eligibleFoodDraft(): BookingDraft {
  return {
    id: demoId('draft', 'journey-space-food'),
    state: 'CONFIRMED',
    selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 },
    trainId: demoId('train', '12951'),
    passengers: [
      { id: demoId('passenger', 'journey-space-food'), name: 'Asha Rao', age: 30, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false },
    ],
    boardingPoint: 'BCT',
    contactMobileMasked: '+91 ••••• ••342',
    quote: null,
    createdAt: iso('2026-08-24T14:30:00+05:30'),
    updatedAt: iso('2026-08-24T14:30:00+05:30'),
  };
}

describe('Journey Space', () => {
  beforeEach(resetStore);

  it('shows the PNR and ticket while offline, and never fabricates a platform number', () => {
    const session = freshSession('offline_ticket');
    useSessionStore.setState({ session, demoJourneyActive: true });
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') {
      throw new Error('scenario setup failed');
    }

    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    expect(screen.getByText(frontend.ticket.value.pnr)).toBeInTheDocument();
    expect(screen.getAllByText(/offline/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/live platform and delay updates are unavailable/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Platform \d/)).not.toBeInTheDocument();
  });

  it("shows an honest unavailable state for a journey id that does not match the demo journey, instead of fabricating one", () => {
    useSessionStore.setState({ session: freshSession('happy_path_confirmed'), demoJourneyActive: true });

    render(<JourneySpace journeyId="demo_journey_does-not-exist" />);

    expect(screen.getByText(/journey isn.t available/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /trips/i })).toHaveAttribute('href', '/journey');
  });

  it('shows the chart-preparing countdown and lets a waitlisted passenger review and hide Plan B', () => {
    const session = { ...freshSession('wl_likely_confirmed_at_chart'), clockMin: 30 };
    useSessionStore.setState({ session, demoJourneyActive: true });
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('scenario setup failed');

    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    expect(screen.getByRole('heading', { name: 'Chart preparation has started' })).toBeInTheDocument();
    expect(screen.getByText('Outcome in 30 min')).toBeInTheDocument();
    expect(screen.getByText('Plan B is ready')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Review Plan B' }));
    expect(screen.getByText('Plan B keeps your original ticket unchanged.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hide Plan B' }));
    expect(screen.queryByText('Plan B keeps your original ticket unchanged.')).not.toBeInTheDocument();
  });

  it('keeps Plan B available after a chart outcome remains waitlisted', () => {
    const session = { ...freshSession('wl_unlikely_plan_b'), clockMin: 60 };
    useSessionStore.setState({ session, demoJourneyActive: true });
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('scenario setup failed');

    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    expect(screen.getByRole('heading', { name: 'Chart outcome: still waitlisted' })).toBeInTheDocument();
    expect(screen.getByText('Plan B remains ready')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Review Plan B' })).toBeInTheDocument();
  });
});

describe('Trips list', () => {
  beforeEach(resetStore);

  it('buckets the demo journey by phase and keeps an open refund reachable after completion', () => {
    useSessionStore.setState({ session: freshSession('happy_path_confirmed'), demoJourneyActive: true });
    const { unmount } = render(<JourneyPage />);

    expect(within(screen.getByRole('region', { name: 'Upcoming' })).getByText('Mumbai Rajdhani')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Completed' })).queryByText('Mumbai Rajdhani')).not.toBeInTheDocument();
    unmount();

    const completed = { ...freshSession('partial_cancel_refund'), clockMin: 180 };
    useSessionStore.setState({ session: completed, demoJourneyActive: true });
    const frontend = getDemoFrontendState(completed);
    if (frontend.kind !== 'ready') throw new Error('scenario setup failed');

    render(<JourneyPage />);
    expect(
      within(screen.getByRole('region', { name: 'Completed' })).getByRole('link', { name: /refund/i }),
    ).toHaveAttribute('href', `/journey/${frontend.activeJourney.id}/refund`);
  });

  it('shows an honest empty state when there is no active demo journey', () => {
    render(<JourneyPage />);
    expect(screen.getByText('No trips yet')).toBeInTheDocument();
  });
});

describe('Food ordering', () => {
  beforeEach(resetStore);

  it('prefills coach, berth and the eligible stop without asking the passenger, and renders every menu photo', () => {
    const draft: BookingDraft = {
      id: demoId('draft', 'food-flow'),
      state: 'CONFIRMED',
      selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 },
      trainId: demoId('train', '12951'),
      passengers: [
        { id: demoId('passenger', 'food-flow'), name: 'Asha Rao', age: 30, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false },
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
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') throw new Error('scenario setup failed');
    const status = frontend.ticket.value.passengers[0].status;
    if (status.kind !== 'CNF') throw new Error('expected a confirmed berth');

    render(<FoodOrdering journeyId={frontend.activeJourney.id} />);

    expect(screen.getByText(new RegExp(`Coach ${status.coach}`))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`Berth ${status.berth}`))).toBeInTheDocument();
    expect(screen.getByText(/Dadar/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/coach/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/berth/i)).not.toBeInTheDocument();

    for (const item of FOOD_ITEMS) {
      expect(screen.getByAltText(new RegExp(item.name))).toBeInTheDocument();
    }
  });
});

describe('Onboard services', () => {
  beforeEach(resetStore);

  it('requests a service with journey context attached automatically, and marks medical/security/women-safety urgent in their own region', () => {
    const session = { ...freshSession('happy_path_confirmed'), clockMin: 90 };
    useSessionStore.setState({ session, demoJourneyActive: true });
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') throw new Error('scenario setup failed');
    const status = frontend.ticket.value.passengers[0].status;
    if (status.kind !== 'CNF') throw new Error('expected a confirmed berth');
    const pnr = frontend.ticket.value.pnr;

    render(<ServiceRequestGrid journeyId={frontend.activeJourney.id} />);

    // Journey context (train, PNR, coach, berth) is attached automatically,
    // not re-asked of the passenger. The PNR/coach/berth values render as
    // separate tabular-nums spans inside one line, so match on that line's
    // full text rather than a substring split across elements.
    expect(
      screen.getByText(
        (_, node) => node?.textContent === `PNR ${pnr} · Coach ${status.coach} · Berth ${status.berth}`,
      ),
    ).toBeInTheDocument();

    // Required hierarchy: journey context -> recommendation -> active
    // requests -> practical help -> a separate urgent region. The surface
    // never opens as an icon grid or a set of filter tabs.
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();

    const headings = screen.getAllByRole('heading');
    const contextIndex = headings.findIndex((h) => h.textContent === 'Journey concierge');
    const recommendationIndex = headings.findIndex((h) => h.textContent === 'Recommended next step');
    const activeIndex = headings.findIndex((h) => /Your active requests/.test(h.textContent ?? ''));
    const practicalIndex = headings.findIndex((h) => h.textContent === 'Practical help');
    const urgentIndex = headings.findIndex((h) => h.textContent === 'Urgent assistance');
    expect(contextIndex).toBeGreaterThanOrEqual(0);
    expect(contextIndex).toBeLessThan(recommendationIndex);
    expect(recommendationIndex).toBeLessThan(activeIndex);
    expect(activeIndex).toBeLessThan(practicalIndex);
    expect(practicalIndex).toBeLessThan(urgentIndex);

    // Medical, security, and women's safety live in their own "Urgent
    // assistance" region, and are absent from "Practical help".
    const urgentRegion = screen.getByRole('region', { name: 'Urgent assistance' });
    const practicalRegion = screen.getByRole('region', { name: 'Practical help' });
    expect(within(urgentRegion).getByRole('button', { name: /Medical help/ })).toBeInTheDocument();
    expect(within(urgentRegion).getByRole('button', { name: /Security help/ })).toBeInTheDocument();
    expect(within(urgentRegion).getByRole('button', { name: /Women's safety help/ })).toBeInTheDocument();
    expect(within(practicalRegion).queryByRole('button', { name: /Medical help/ })).not.toBeInTheDocument();
    expect(within(practicalRegion).queryByRole('button', { name: /Security help/ })).not.toBeInTheDocument();
    expect(within(practicalRegion).queryByRole('button', { name: /Women's safety help/ })).not.toBeInTheDocument();

    // No fabricated dispatch/immediacy claim anywhere in the rendered output.
    expect(screen.queryByText(/sent to staff immediately/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/dispatched/i)).not.toBeInTheDocument();

    // Open the Women's safety request. Price/wait/cancellation copy must
    // come only from the capability record, never a hardcoded label.
    fireEvent.click(within(urgentRegion).getByRole('button', { name: /Women's safety help/ }));
    const womenSafetyCapability = capabilityFor('women-safety');
    if (!womenSafetyCapability) throw new Error('missing women-safety capability record');
    expect(womenSafetyCapability.etaMin).toBeNull();
    expect(screen.getByText(pricingLabel(womenSafetyCapability.pricing))).toBeInTheDocument();
    expect(screen.getAllByText('Unknown — not supplied').length).toBeGreaterThanOrEqual(1);

    // Urgent requests require an explicit two-step confirmation.
    const requestUrgentHelp = screen.getByRole('button', { name: 'Request urgent help' });
    fireEvent.click(requestUrgentHelp);

    // Nothing is recorded after the first click, before the explicit confirm.
    expect(useSessionStore.getState().serviceRequests).toHaveLength(0);
    expect(screen.getByText('Confirm a simulated urgent request?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Yes, record simulated request' }));

    const requests = useSessionStore.getState().serviceRequests;
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({ kind: 'women-safety', coach: status.coach, berth: status.berth, state: 'REQUESTED' });
  });

  it('renders the dark navy live header and in-transit food card with quick add', () => {
    const draft = eligibleFoodDraft();
    const session = { ...freshSession('happy_path_confirmed'), clockMin: 90, draftId: draft.id, bookingState: 'CONFIRMED' as const };
    useSessionStore.setState({ session, draft, demoJourneyActive: true });
    const frontend = getDemoFrontendState({ session, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
    if (frontend.kind !== 'ready') throw new Error('scenario setup failed');

    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    // 1. Live Header rendered with train info and phase
    expect(screen.getByText('Live Status')).toBeInTheDocument();
    expect(screen.getAllByText(/12951 · Mumbai Rajdhani/).length).toBeGreaterThan(0);

    // 2. In-Transit Food Card rendered with station cutoff and dish carousel
    expect(screen.getByRole('heading', { name: /Order food to/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Popular Meals for Next Stop/i })).toBeInTheDocument();

    // 3. Quick-adding a meal updates store foodCart
    const addButtons = screen.getAllByRole('button', { name: /\+ Add/i });
    expect(addButtons.length).toBeGreaterThan(0);
    fireEvent.click(addButtons[0]);

    const updatedCart = useSessionStore.getState().foodCart;
    expect(updatedCart).not.toBeNull();
    expect(updatedCart?.lines.length).toBeGreaterThan(0);
  });
});

describe('Top-level Services', () => {
  beforeEach(resetStore);

  it('shows the phase-aware concierge for the active journey, never an opening icon grid', () => {
    useSessionStore.setState({ session: freshSession('happy_path_confirmed'), demoJourneyActive: true });

    render(<TopServicesPage />);

    // The canonical concierge, not a directory of service tiles.
    expect(screen.getByRole('heading', { name: 'Journey concierge', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Practical help' })).toBeInTheDocument();
    // Emergency & safety is visually and behaviorally separate from routine help.
    expect(screen.getByRole('region', { name: 'Urgent assistance' })).toBeInTheDocument();
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('shows an honest empty state when there is no active journey', () => {
    render(<TopServicesPage />);
    expect(screen.getByText(/no active journey/i)).toBeInTheDocument();
  });
});
