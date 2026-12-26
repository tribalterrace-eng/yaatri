import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Yaatri — frontend route smoke test.
 *
 * Every route the app exposes, proven to render without throwing AND to show
 * its own real content (not an error boundary, not a blank shell). IDs are
 * never hardcoded — every demo id (journey, draft, train) is derived at
 * runtime from `getDemoFrontendState`/`getTrainByNumber`, the same frozen
 * view model and lookup the app itself uses, so this test cannot drift from
 * what the app actually computes.
 *
 * `next/navigation` is mocked once for the whole file. `useParams` needs a
 * different value per dynamic route under test, so its backing value is
 * created with `vi.hoisted` — the documented-safe way to give a `vi.mock`
 * factory a mutable value without risking a temporal-dead-zone hoisting bug.
 */

const { push, getRouteParams, setRouteParams } = vi.hoisted(() => {
  let params: Record<string, string> = {};
  return {
    push: vi.fn(),
    getRouteParams: () => params,
    setRouteParams: (next: Record<string, string>) => {
      params = next;
    },
  };
});

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useParams: () => getRouteParams(),
  notFound: () => {
    throw new Error('notFound() was called unexpectedly in the route smoke test');
  },
}));

// Matches the established suite convention (screens.test.tsx,
// booking-screens.test.tsx): a plain stand-in that still exposes `alt` text,
// with no raw <img> element and so no need for an eslint-disable.
vi.mock('next/image', () => ({
  default: ({ alt }: { alt: string }) => <span aria-label={alt} />,
}));

import LandingPage from '@/app/page';
import DemoControlsPage from '@/app/%5F_demo/page';
import HomePage from '@/app/home/page';
import PlanPage from '@/app/plan/page';
import ComparePage from '@/app/plan/results/page';
import JourneyListPage from '@/app/journey/page';
import TopServicesPage from '@/app/services/page';
import AccountPage from '@/app/account/page';
import TrustPage from '@/app/trust/page';
import TatkalPage from '@/app/tatkal/page';
import HowItScalesPage from '@/app/how-it-scales/page';
import TrainDetailPage from '@/app/train/[trainId]/page';
import PassengersPage from '@/app/book/[draftId]/passengers/page';
import ReviewPage from '@/app/book/[draftId]/review/page';
import PayPage from '@/app/book/[draftId]/pay/page';
import RecoveryPage from '@/app/book/[draftId]/recovery/page';
import JourneyDetailPage from '@/app/journey/[id]/page';
import FoodPage from '@/app/journey/[id]/food/page';
import OnboardServicesPage from '@/app/journey/[id]/services/page';
import CancelPage from '@/app/journey/[id]/cancel/page';
import RefundPage from '@/app/journey/[id]/refund/page';

import type { BookingDraft } from '@/domain/booking/types';
import type { SearchSelection } from '@/domain/rail/types';
import { demoId, formatINR, iso } from '@/domain/shared/primitives';
import { getTrainByNumber, quoteFor, searchJourneys } from '@/domain/rail/service';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import en from '@/i18n/en.json';
import { FOOD_ITEMS } from '@/mocks/fixtures/food';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { SCENARIO_IDS, freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

const DEFAULT_SEARCH: SearchSelection = { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 };

const response = (data: unknown, ok = true) => ({ ok, json: async () => ({ ok, data }) }) as Response;

/** The deterministic journey train, derived the same way `demo-view-models.ts`
 * derives it (by train NUMBER, never by hardcoding its demo id string). */
const TRAIN = (() => {
  const frontend = getDemoFrontendState(freshSession());
  if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for the default session');
  const train = getTrainByNumber(frontend.activeJourney.trainNumber);
  if (!train) throw new Error('expected the deterministic journey train to exist in the fixtures');
  return train;
})();

function makeDraft(overrides: Pick<BookingDraft, 'id' | 'trainId'> & Partial<Omit<BookingDraft, 'id' | 'trainId'>>): BookingDraft {
  return {
    state: 'DRAFT',
    selection: DEFAULT_SEARCH,
    passengers: [],
    boardingPoint: 'BCT',
    contactMobileMasked: '',
    quote: null,
    createdAt: iso('2026-08-24T14:30:00+05:30'),
    updatedAt: iso('2026-08-24T14:30:00+05:30'),
    ...overrides,
  };
}

function resetStore() {
  useSessionStore.setState({
    session: freshSession(),
    demoJourneyActive: false,
    locale: 'en',
    searchSelection: DEFAULT_SEARCH,
    recentSearches: [],
    draft: null,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
    hasSeenOnboarding: true,
  });
}

beforeEach(() => {
  vi.unstubAllGlobals();
  push.mockReset();
  setRouteParams({});
  resetStore();
});

describe('Frontend route smoke — static routes', () => {
  it('/ renders LandingPage with its own content', () => {
    render(<LandingPage />);

    expect(screen.getByText('Yaatri')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: en['action.continueDemo'] })).toBeInTheDocument();
  });

  it('/__demo (folder %5F_demo) renders DemoControlsPage with its own content', () => {
    render(<DemoControlsPage />);

    expect(screen.getByRole('heading', { name: 'Demo controls' })).toBeInTheDocument();
    const scenarios = screen.getByRole('region', { name: 'Scenarios' });
    expect(within(scenarios).getAllByRole('button')).toHaveLength(SCENARIO_IDS.length);
    const currentScenarioId = useSessionStore.getState().session.scenarioId;
    expect(within(scenarios).getByText(SCENARIOS[currentScenarioId].title)).toBeInTheDocument();
  });

  it('/home renders HomePage with its own content', () => {
    useSessionStore.setState({ session: freshSession('happy_path_confirmed'), demoJourneyActive: true });

    render(<HomePage />);

    expect(screen.getByRole('heading', { name: en['home.greeting'] })).toBeInTheDocument();
    expect(screen.getByText('Mumbai Rajdhani')).toBeInTheDocument();
  });

  it('/plan renders PlanPage with its own content', () => {
    render(<PlanPage />);

    expect(screen.getByRole('heading', { name: en['plan.title'] })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: en['action.search'] })).toBeInTheDocument();
  });

  it('/plan/results renders ComparePage with its own content', async () => {
    const session = freshSession();
    const results = searchJourneys(DEFAULT_SEARCH, session);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(results)));
    useSessionStore.setState({ session, searchSelection: DEFAULT_SEARCH });

    render(<ComparePage />);

    expect(await screen.findByRole('heading', { name: new RegExp(`${results.length} trains`) })).toBeInTheDocument();
  });

  it('/journey renders JourneyPage with its own content', () => {
    useSessionStore.setState({ session: freshSession('happy_path_confirmed'), demoJourneyActive: true });

    render(<JourneyListPage />);

    expect(within(screen.getByRole('region', { name: 'Upcoming' })).getByText('Mumbai Rajdhani')).toBeInTheDocument();
  });

  it('/services renders the top-level Services page with its own content', () => {
    useSessionStore.setState({ session: { ...freshSession('happy_path_confirmed'), clockMin: 90 }, demoJourneyActive: true });

    render(<TopServicesPage />);

    expect(screen.getByRole('heading', { name: 'Journey concierge' })).toBeInTheDocument();
  });

  it('/account renders AccountPage with its own content', () => {
    render(<AccountPage />);

    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument();
  });

  it('/trust renders TrustPage with its own content', () => {
    render(<TrustPage />);

    expect(screen.getByRole('heading', { name: 'What is real, what is mocked' })).toBeInTheDocument();
  });

  it('/tatkal renders TatkalPage with its own content', () => {
    render(<TatkalPage />);

    expect(screen.getByRole('heading', { name: 'Tatkal Ready' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Opening soon' })).toBeInTheDocument();
  });

  it('/how-it-scales renders HowItScalesPage with its own content', () => {
    render(<HowItScalesPage />);

    expect(screen.getByRole('heading', { name: 'How this would actually scale' })).toBeInTheDocument();
  });
});

describe('Frontend route smoke — dynamic routes', () => {
  it('/train/[trainId] renders TrainDetailPage with its own content', async () => {
    const session = freshSession();
    const results = searchJourneys(DEFAULT_SEARCH, session);
    const quote = quoteFor({ trainId: TRAIN.id, selection: DEFAULT_SEARCH }, session);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(response(results)).mockResolvedValueOnce(response(quote)),
    );
    useSessionStore.setState({ session, searchSelection: DEFAULT_SEARCH, draft: null, savedPassengers: [] });

    const jsx = await TrainDetailPage({ params: Promise.resolve({ trainId: TRAIN.id }) });
    render(jsx);

    expect(screen.getByRole('heading', { name: TRAIN.name })).toBeInTheDocument();
    expect(await screen.findByText(en['train.fareBreakdown'])).toBeInTheDocument();
        expect((await screen.findAllByText(formatINR(quote.totalP))).length).toBeGreaterThan(0);
  });

  it('/book/[draftId]/passengers renders PassengersPage with its own content', () => {
    const session = freshSession();
    const draft = makeDraft({ id: demoId('draft', 'route-smoke-passengers'), trainId: TRAIN.id, state: 'DRAFT' });
    useSessionStore.setState({ session, searchSelection: DEFAULT_SEARCH, draft, savedPassengers: [] });
    setRouteParams({ draftId: draft.id });

    render(<PassengersPage />);

    expect(screen.getByRole('heading', { name: en['booking.passengerDetails'] })).toBeInTheDocument();
    // The label also renders a required-field asterisk after the text, so
    // match on the leading copy rather than the exact string (same approach
    // as booking-screens.test.tsx's `/Passenger name/`).
    expect(screen.getByLabelText(new RegExp(en['booking.passengerName']))).toBeInTheDocument();
  });

  it('/book/[draftId]/review renders ReviewPage with its own content', () => {
    const session = freshSession();
    const quote = quoteFor({ trainId: TRAIN.id, selection: DEFAULT_SEARCH }, session);
    const draft = makeDraft({
      id: demoId('draft', 'route-smoke-review'),
      trainId: TRAIN.id,
      state: 'QUOTED',
      quote,
      contactMobileMasked: '+91 ••••• ••342',
      passengers: [{ id: demoId('passenger', 'route-smoke-review'), name: 'Route Smoke Passenger', age: 30, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false }],
    });
    useSessionStore.setState({ session, searchSelection: DEFAULT_SEARCH, draft, savedPassengers: [] });
    setRouteParams({ draftId: draft.id });

    render(<ReviewPage />);

    expect(screen.getByRole('heading', { name: en['booking.reviewBooking'] })).toBeInTheDocument();
    expect(screen.getByText(en['train.fareBreakdown'])).toBeInTheDocument();
    expect(screen.getAllByText(formatINR(quote.totalP)).length).toBeGreaterThan(0);
  });

  it('/book/[draftId]/pay renders PayPage with its own content', () => {
    const session = freshSession();
    const quote = quoteFor({ trainId: TRAIN.id, selection: DEFAULT_SEARCH }, session);
    const draft = makeDraft({ id: demoId('draft', 'route-smoke-pay'), trainId: TRAIN.id, state: 'QUOTED', quote });
    const frontend = getDemoFrontendState({ session, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state');
    useSessionStore.setState({ session, searchSelection: DEFAULT_SEARCH, draft, savedPassengers: [] });
    setRouteParams({ draftId: draft.id });

    render(<PayPage />);

    expect(screen.getByRole('heading', { name: en['booking.choosePaymentMethod'] })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(frontend.paymentAttempt.idempotencyKey))).toBeInTheDocument();
  });

  it('/book/[draftId]/recovery renders RecoveryPage with its own content', () => {
    const session = freshSession('payment_unknown_reconciled_confirmed');
    const draft = makeDraft({ id: demoId('draft', 'route-smoke-recovery'), trainId: TRAIN.id, state: 'PAYMENT_PENDING', contactMobileMasked: '9876543210' });
    const frontend = getDemoFrontendState({ session, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state');
    useSessionStore.setState({ session, draft, savedPassengers: [], demoJourneyActive: true });
    setRouteParams({ draftId: draft.id });

    render(<RecoveryPage />);

    expect(screen.getByText('Do not pay again')).toBeInTheDocument();
    expect(screen.getByText(frontend.payment.transactionRef)).toBeInTheDocument();
  });

  it('/journey/[id] renders JourneyDetailPage with its own content', () => {
    const session = freshSession('happy_path_confirmed');
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') throw new Error('expected a ready frontend state with an available ticket');
    useSessionStore.setState({ session, demoJourneyActive: true });
    setRouteParams({ id: frontend.activeJourney.id });

    render(<JourneyDetailPage />);

    expect(screen.getByRole('heading', { name: 'Journey Space' })).toBeInTheDocument();
    expect(screen.getByText(frontend.ticket.value.pnr)).toBeInTheDocument();
  });

  it('/journey/[id]/food renders FoodPage with its own content', () => {
    const draft = makeDraft({
      id: demoId('draft', 'route-smoke-food'),
      trainId: TRAIN.id,
      state: 'CONFIRMED',
      passengers: [{ id: demoId('passenger', 'route-smoke-food'), name: 'Route Smoke Passenger', age: 30, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false }],
    });
    const session = { ...freshSession('happy_path_confirmed'), clockMin: 90, draftId: draft.id, bookingState: 'CONFIRMED' as const };
    const frontend = getDemoFrontendState({ session, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state');
    useSessionStore.setState({ session, draft, demoJourneyActive: true });
    setRouteParams({ id: frontend.activeJourney.id });

    render(<FoodPage />);

    expect(screen.getByRole('heading', { name: 'Order food' })).toBeInTheDocument();
    expect(screen.getByText(FOOD_ITEMS[0].name)).toBeInTheDocument();
  });

  it('/journey/[id]/services renders the onboard ServicesPage with its own content', () => {
    const session = { ...freshSession('happy_path_confirmed'), clockMin: 90 };
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state');
    useSessionStore.setState({ session, demoJourneyActive: true });
    setRouteParams({ id: frontend.activeJourney.id });

    render(<OnboardServicesPage />);

    expect(screen.getByRole('heading', { name: 'Journey concierge' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Drinking water/ })).toBeInTheDocument();
  });

  it('/journey/[id]/cancel renders CancelPage with its own content', () => {
    const session = freshSession('happy_path_confirmed');
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state');
    useSessionStore.setState({ session, demoJourneyActive: true });
    setRouteParams({ id: frontend.activeJourney.id });

    render(<CancelPage />);

    expect(screen.getByRole('heading', { name: 'Cancel your booking' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Cancel the entire booking' })).toBeInTheDocument();
  });

  it('/journey/[id]/refund renders RefundPage with its own content', () => {
    const session = freshSession('partial_cancel_refund');
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready' || !frontend.refund) throw new Error('expected a ready frontend state with an open refund');
    useSessionStore.setState({ session, demoJourneyActive: true });
    setRouteParams({ id: frontend.activeJourney.id });

    render(<RefundPage />);

    expect(screen.getByRole('heading', { name: 'Refund status' })).toBeInTheDocument();
    expect(screen.getByText(formatINR(frontend.refund.amountP))).toBeInTheDocument();
  });
});
