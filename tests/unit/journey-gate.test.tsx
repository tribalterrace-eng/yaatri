import { render, screen } from '@testing-library/react';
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
import HomePage from '@/app/home/page';
import { FoodOrdering } from '@/app/journey/[id]/food/FoodOrdering';
import { ServiceRequestGrid } from '@/app/journey/[id]/services/ServiceRequestGrid';
import { CancellationForm } from '@/app/journey/[id]/cancel/CancellationForm';
import { RefundTimeline } from '@/app/journey/[id]/refund/RefundTimeline';
import type { BookingDraft } from '@/domain/booking/types';
import { getTrainByNumber } from '@/domain/rail/service';
import { demoId, formatINR, iso } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { FOOD_ITEMS } from '@/mocks/fixtures/food';
import { freshSession, type DemoSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

/**
 * Yaatri — journey gate test.
 *
 * BUILD/NEXT_SESSION_PICKUP.md §4 invariant 5: `getDemoFrontendState` derives
 * a journey from `session.scenarioId` alone and never consults
 * `demoJourneyActive`. So `frontend.kind === 'ready'` can be true while the
 * user genuinely has no journey — reachable by ordinary navigation: view a
 * journey, return to `/`, click "Continue as demo" (which calls
 * `startNoJourney()`, setting `demoJourneyActive: false` — persisted to
 * localStorage), then press Back, or open a `/journey/<id>` URL still in
 * history. Every surface under `/journey/[id]/` must gate on
 * `demoJourneyActive && frontend.kind === 'ready'`, exactly like `/account`,
 * `/services`, `/journey` and the assistant sheet already do.
 *
 * Each surface below gets two tests: with `demoJourneyActive: false` and a
 * scenario whose `frontend.kind` is `'ready'`, the surface must render the
 * honest no-journey empty state with none of the live PNR/status/fare it
 * would otherwise show; with `demoJourneyActive: true` the same surface must
 * still render its live details, proving the gate does not over-correct and
 * break the working path.
 */

function setupStore(session: DemoSession, demoJourneyActive: boolean, draft: BookingDraft | null = null) {
  useSessionStore.setState({
    session,
    demoJourneyActive,
    draft,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
  });
}

beforeEach(() => {
  setupStore(freshSession(), false);
});

describe('JourneySpace — invariant 5', () => {
  const session = freshSession('happy_path_confirmed');
  const frontend = getDemoFrontendState(session);
  if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') {
    throw new Error('expected a ready frontend state with an available ticket for happy_path_confirmed');
  }
  const journeyId = frontend.activeJourney.id;
  const pnr = frontend.ticket.value.pnr;

  it('renders the honest no-journey state when demoJourneyActive is false, even though frontend.kind is ready', () => {
    setupStore(session, false);

    render(<JourneySpace journeyId={journeyId} />);

    expect(screen.getByText('No active journey')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Plan a journey' })).toHaveAttribute('href', '/plan');

    expect(screen.queryByRole('heading', { name: 'Journey Space' })).not.toBeInTheDocument();
    expect(screen.queryByText(pnr)).not.toBeInTheDocument();
    expect(screen.queryByText('PNR')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Route' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Platform' })).not.toBeInTheDocument();
  });

  it('still renders live journey details when demoJourneyActive is true', () => {
    setupStore(session, true);

    render(<JourneySpace journeyId={journeyId} />);

    expect(screen.getByRole('heading', { name: 'Journey Space' })).toBeInTheDocument();
    expect(screen.getByText(pnr)).toBeInTheDocument();
    expect(screen.queryByText('No active journey')).not.toBeInTheDocument();
  });
});

describe('FoodOrdering — invariant 5', () => {
  // The deterministic journey train, looked up by number like
  // `demo-view-models.ts` does — never a hardcoded id. A draft is required
  // here (unlike the other surfaces) because `bookingContext` only derives a
  // real, food-outlet-bearing next stop when `origin === 'draft'`; without
  // one it falls back to a canned "Mathura Jn" stop that has no fixture
  // outlet, which would make the food menu itself absent in BOTH the true
  // and false cases and defeat the point of this test.
  const train = getTrainByNumber('12951');
  if (!train) throw new Error('expected the deterministic journey train (12951) to exist in fixtures');
  const draft: BookingDraft = {
    id: demoId('draft', 'journey-gate-food'),
    state: 'CONFIRMED',
    selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 },
    trainId: train.id,
    passengers: [
      { id: demoId('passenger', 'journey-gate-food'), name: 'Journey Gate Passenger', age: 30, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false },
    ],
    boardingPoint: 'BCT',
    contactMobileMasked: '+91 ••••• ••342',
    quote: null,
    createdAt: iso('2026-08-24T14:30:00+05:30'),
    updatedAt: iso('2026-08-24T14:30:00+05:30'),
  };
  const session: DemoSession = { ...freshSession('happy_path_confirmed'), clockMin: 90, draftId: draft.id, bookingState: 'CONFIRMED' };
  const frontend = getDemoFrontendState({ session, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
  if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for happy_path_confirmed at clockMin 90 with a draft');
  const journeyId = frontend.activeJourney.id;

  it('renders the honest no-journey state when demoJourneyActive is false, even though frontend.kind is ready', () => {
    setupStore(session, false, draft);

    render(<FoodOrdering journeyId={journeyId} />);

    expect(screen.getByText('No active journey')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Plan a journey' })).toHaveAttribute('href', '/plan');

    expect(screen.queryByRole('heading', { name: 'Order food' })).not.toBeInTheDocument();
    expect(screen.queryByText(FOOD_ITEMS[0].name)).not.toBeInTheDocument();
  });

  it('still renders the live food menu when demoJourneyActive is true', () => {
    setupStore(session, true, draft);

    render(<FoodOrdering journeyId={journeyId} />);

    expect(screen.getByRole('heading', { name: 'Order food' })).toBeInTheDocument();
    expect(screen.getByText(FOOD_ITEMS[0].name)).toBeInTheDocument();
    expect(screen.queryByText('No active journey')).not.toBeInTheDocument();
  });
});

describe('ServiceRequestGrid — invariant 5', () => {
  const session: DemoSession = { ...freshSession('happy_path_confirmed'), clockMin: 90 };
  const frontend = getDemoFrontendState(session);
  if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for happy_path_confirmed at clockMin 90');
  const journeyId = frontend.activeJourney.id;

  it('renders the honest no-journey state when demoJourneyActive is false, even though frontend.kind is ready', () => {
    setupStore(session, false);

    render(<ServiceRequestGrid journeyId={journeyId} />);

    expect(screen.getByText('No active journey')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Plan a journey' })).toHaveAttribute('href', '/plan');

    expect(screen.queryByRole('heading', { name: 'Journey concierge' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Drinking water/ })).not.toBeInTheDocument();
  });

  it('still renders the live service catalog when demoJourneyActive is true', () => {
    setupStore(session, true);

    render(<ServiceRequestGrid journeyId={journeyId} />);

    expect(screen.getByRole('heading', { name: 'Journey concierge' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Drinking water/ })).toBeInTheDocument();
    expect(screen.queryByText('No active journey')).not.toBeInTheDocument();
  });
});

describe('CancellationForm — invariant 5', () => {
  const session = freshSession('happy_path_confirmed');
  const frontend = getDemoFrontendState(session);
  if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') {
    throw new Error('expected a ready frontend state with an available ticket for happy_path_confirmed');
  }
  const journeyId = frontend.activeJourney.id;
  const pnr = frontend.ticket.value.pnr;

  it('renders the honest no-journey state when demoJourneyActive is false, even though frontend.kind is ready', () => {
    setupStore(session, false);

    render(<CancellationForm journeyId={journeyId} />);

    expect(screen.getByText('No active journey')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Plan a journey' })).toHaveAttribute('href', '/plan');

    expect(screen.queryByRole('heading', { name: 'Cancel your booking' })).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Cancel the entire booking' })).not.toBeInTheDocument();
    expect(screen.queryByText(pnr)).not.toBeInTheDocument();
  });

  it('still renders the live cancellation form when demoJourneyActive is true', () => {
    setupStore(session, true);

    render(<CancellationForm journeyId={journeyId} />);

    expect(screen.getByRole('heading', { name: 'Cancel your booking' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Cancel the entire booking' })).toBeInTheDocument();
    expect(screen.getByText(pnr)).toBeInTheDocument();
    expect(screen.queryByText('No active journey')).not.toBeInTheDocument();
  });
});

describe('RefundTimeline — invariant 5', () => {
  const session = freshSession('partial_cancel_refund');
  const frontend = getDemoFrontendState(session);
  if (frontend.kind !== 'ready' || !frontend.refund) {
    throw new Error('expected a ready frontend state with an open refund for partial_cancel_refund');
  }
  const journeyId = frontend.activeJourney.id;
  const refundAmount = formatINR(frontend.refund.amountP);

  it('renders the honest no-journey state when demoJourneyActive is false, even though frontend.kind is ready', () => {
    setupStore(session, false);

    render(<RefundTimeline journeyId={journeyId} />);

    expect(screen.getByText('No active journey')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Plan a journey' })).toHaveAttribute('href', '/plan');

    expect(screen.queryByRole('heading', { name: 'Refund status' })).not.toBeInTheDocument();
    expect(screen.queryByText(refundAmount)).not.toBeInTheDocument();
  });

  it('still renders the live refund timeline when demoJourneyActive is true', () => {
    setupStore(session, true);

    render(<RefundTimeline journeyId={journeyId} />);

    expect(screen.getByRole('heading', { name: 'Refund status' })).toBeInTheDocument();
    expect(screen.getByText(refundAmount)).toBeInTheDocument();
    expect(screen.queryByText('No active journey')).not.toBeInTheDocument();
  });
});

describe('JourneySummaryCard — Ticket Status Grammar (Fix 1)', () => {
  it('renders CNF and berth for confirmed scenario and NEVER displays search grammar AVAILABLE', () => {
    const session = freshSession('happy_path_confirmed');
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected ready frontend');

    setupStore(session, true);
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    // Assert ticket grammar
    expect(screen.getAllByText(/CNF/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Confirmed. You have a berth.').length).toBeGreaterThan(0);

    // Assert search grammar "AVAILABLE" is NOT on the journey summary card
    expect(screen.queryByText(/AVAILABLE/i)).not.toBeInTheDocument();
  });

  it('renders WL position with confidence and basis for waitlist scenario', () => {
    const session = freshSession('wl_likely_confirmed_at_chart');
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected ready frontend');

    setupStore(session, true);
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    expect(screen.getAllByText(/WL 12/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Not a guarantee\. Simulated\./i)).toBeInTheDocument();
  });

  it('renders home page with ticket-unknown scenario and never fabricates PNR 2847356829', () => {
    const session = freshSession('payment_unknown_refund_pending');
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected ready frontend');
    expect(frontend.ticket.kind).not.toBe('available');

    setupStore(session, true);
    render(<HomePage />);

    // Assert train number is rendered
    expect(screen.getByText('12951')).toBeInTheDocument();
    // Assert fabricated PNR 2847356829 is nowhere on the screen
    expect(screen.queryByText(/2847356829/)).not.toBeInTheDocument();
  });
});

