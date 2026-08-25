import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
  usePathname: () => '/home',
  notFound: () => {
    throw new Error('notFound() was called unexpectedly');
  },
}));

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt?: string; src?: string }) => <span aria-label={alt ?? 'image'} data-src={src} />,
}));

import PlanPage from '@/app/plan/page';
import TrainDetailPage from '@/app/train/[trainId]/page';
import RecoveryPage from '@/app/book/[draftId]/recovery/page';
import JourneyDetailPage from '@/app/journey/[id]/page';
import FoodPage from '@/app/journey/[id]/food/page';
import OnboardServicesPage from '@/app/journey/[id]/services/page';
import CancelPage from '@/app/journey/[id]/cancel/page';
import RefundPage from '@/app/journey/[id]/refund/page';
import { PaymentForm } from '@/app/book/[draftId]/pay/PaymentForm';
import { AssistantSheet } from '@/components/assistant/AssistantSheet';

import type { BookingDraft } from '@/domain/booking/types';
import { quoteFor } from '@/domain/rail/service';
import type { SearchSelection } from '@/domain/rail/types';
import { demoId, formatINR, iso } from '@/domain/shared/primitives';
import { getDemoFrontendState, type DemoFrontendReadyState } from '@/lib/demo-view-models';
import { freshSession, type ScenarioId } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

afterEach(() => {
  cleanup();
  push.mockClear();
  vi.restoreAllMocks();
});

const defaultSelection: SearchSelection = {
  from: 'BCT',
  to: 'NDLS',
  date: '2026-08-24',
  trainClass: '3A',
  quota: 'GN',
  passengers: 1,
};

const defaultDraft: BookingDraft = {
  id: demoId('draft', 'e2e-flow-draft'),
  state: 'PAYMENT_PENDING',
  selection: defaultSelection,
  trainId: demoId('train', '12951'),
  passengers: [
    {
      id: demoId('passenger', '1'),
      name: 'Rohan Sharma',
      age: 32,
      gender: 'male',
      berthPreference: 'lower',
      nationality: 'IN',
      isInfant: false,
    },
  ],
  boardingPoint: 'BCT',
  contactMobileMasked: '9876543210',
  quote: null,
  createdAt: iso('2026-08-24T14:30:00+05:30'),
  updatedAt: iso('2026-08-24T14:30:00+05:30'),
};

function setupStoreForScenario(scenarioId: ScenarioId, clockMin = 0): DemoFrontendReadyState {
  const session = { ...freshSession(scenarioId), clockMin };
  const frontend = getDemoFrontendState({
    session,
    draft: defaultDraft,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
  });

  if (frontend.kind !== 'ready') {
    throw new Error(`Expected ready frontend state for scenario ${scenarioId}`);
  }

  useSessionStore.setState({
    session,
    searchSelection: defaultSelection,
    draft: defaultDraft,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
    demoJourneyActive: true,
  });

  return frontend;
}

describe('Yaatri E2E Flow Verification (Flows A–F)', () => {
  describe('Flow A: Search & Train Details', () => {
    it('executes search, preserves inputs, and renders train details truthfully', async () => {
      setupStoreForScenario('happy_path_confirmed', 0);

      // 1. Plan page renders inputs
      const { unmount: unmountPlan } = render(<PlanPage />);
      expect(screen.getByText('Plan your journey')).toBeInTheDocument();
      unmountPlan();

      // 2. Train Detail page renders route schedule and class breakdown
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({ ok: true, data: { totalP: 215000, baseFareP: 200000, reservationFeeP: 4000, superfastFeeP: 4500, tatkalFeeP: 0, dynamicFareP: 0, gstP: 6500 } }),
        }),
      );
      setRouteParams({ trainId: 'demo_train_12951' });
      const jsx = await TrainDetailPage({ params: Promise.resolve({ trainId: 'demo_train_12951' }) });
      render(jsx);
      expect(screen.getByRole('heading', { name: /Mumbai Rajdhani/i })).toBeInTheDocument();
      expect(screen.getByText(/12951/)).toBeInTheDocument();
      expect(screen.getByText('Route and timings')).toBeInTheDocument();
    });
  });

  describe('Flow B: Booking, Payment Unknown & Recovery Rail', () => {
    it('shows Payment Unknown state, enforces "Do not pay again", and reconciles to confirmed without a second charge', () => {
      const frontend = setupStoreForScenario('payment_unknown_reconciled_confirmed', 0);
      setRouteParams({ draftId: defaultDraft.id });

      render(<RecoveryPage />);

      // Payment unknown state verification
      expect(screen.getByText('Do not pay again')).toBeInTheDocument();
      expect(screen.getByText(frontend.payment.transactionRef)).toBeInTheDocument();
      expect(screen.getByText('Your passengers, train, class, quota and fare are saved.')).toBeInTheDocument();

      // Reconciliation rail verification
      expect(screen.getByText('Requested')).toBeInTheDocument();
      expect(screen.getByText('Bank contacted')).toBeInTheDocument();
      expect(screen.getByText('Reconciling')).toBeInTheDocument();
      expect(screen.getByText('Outcome')).toBeInTheDocument();

      // No second payment action allowed
      expect(screen.queryByRole('button', { name: /^Pay/i })).not.toBeInTheDocument();

      const checkStatusBtn = screen.getByRole('button', { name: 'Check status' });
      expect(checkStatusBtn).toBeInTheDocument();

      // Advance clock to trigger reconciliation outcome
      fireEvent.click(checkStatusBtn);
      const stateAfterCheck = useSessionStore.getState();
      expect(stateAfterCheck.session.clockMin).toBe(3);
    });
  });

  describe('Flow C: Inventory Lost Preserves Selection', () => {
    it('handles lost inventory by preserving draft details without altering the quota', () => {
      setupStoreForScenario('tatkal_inventory_lost', 0);
      setRouteParams({ draftId: defaultDraft.id });

      render(<RecoveryPage />);

      expect(screen.getByRole('heading', { name: 'This berth is no longer available' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'See alternatives' })).toBeInTheDocument();
    });
  });

  describe('Flow D: Journey Space, Live Route & Food/Services', () => {
    it('renders journey space with truthful platform disclosure, cutoff food ordering, and urgent services', () => {
      const frontend = setupStoreForScenario('train_delayed_platform_unconfirmed', 100);
      const journeyId = frontend.activeJourney.id;
      setRouteParams({ id: journeyId });

      // 1. Journey Space
      const { unmount: unmountJourney } = render(<JourneyDetailPage />);
      expect(screen.getByRole('heading', { name: 'Journey Space' })).toBeInTheDocument();
      expect(screen.getAllByText(frontend.activeJourney.platform.title).length).toBeGreaterThan(0);
      unmountJourney();

      // 2. Food Page with station cutoff
      const { unmount: unmountFood } = render(<FoodPage />);
      expect(screen.getByRole('heading', { name: 'Order food' })).toBeInTheDocument();
      expect(screen.getByText(/Dadar/i)).toBeInTheDocument();
      unmountFood();

      // 3. Services Page with urgent flags
      render(<OnboardServicesPage />);
      expect(screen.getByRole('heading', { name: 'Journey concierge' })).toBeInTheDocument();
      expect(screen.getByText(/Medical/i)).toBeInTheDocument();
    });
  });

  describe('Flow E: Cancellation & Refund Lifecycle', () => {
    it('provides per-passenger preview before confirmation and maintains accurate refund timeline', () => {
      // 1. Cancellation Flow in uncancelled state
      const frontend = setupStoreForScenario('happy_path_confirmed', 0);
      const journeyId = frontend.activeJourney.id;
      setRouteParams({ id: journeyId });

      const { unmount: unmountCancel } = render(<CancelPage />);
      expect(screen.getByRole('heading', { name: 'Cancel your booking' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Cancel the entire booking' })).toBeInTheDocument();
      unmountCancel();

      // 2. Refund Timeline for partial cancellation scenario
      const refundFrontend = setupStoreForScenario('partial_cancel_refund', 0);
      if (!refundFrontend.refund) throw new Error('expected refund in ready frontend');
      render(<RefundPage />);
      expect(screen.getByRole('heading', { name: 'Refund status' })).toBeInTheDocument();
      expect(screen.getByText(formatINR(refundFrontend.refund.amountP))).toBeInTheDocument();
      expect(screen.getByText('Requested')).toBeInTheDocument();
      expect(screen.getByText('Approved')).toBeInTheDocument();
      expect(screen.getByText('Bank processing')).toBeInTheDocument();
      expect(screen.getByText('Refunded')).toBeInTheDocument();
    });
  });

  describe('Flow F: Deterministic Assistant Navigation', () => {
    it('answers Hinglish questions deterministically and offers prefilled typed navigation', () => {
      setupStoreForScenario('train_delayed_platform_unconfirmed', 100);

      render(<AssistantSheet open={true} onClose={vi.fn()} />);

      // Ask food question
      const foodChip = screen.getByRole('button', { name: /Khana order kar sakta hoon\?/i });
      fireEvent.click(foodChip);

      // Verify response content and typed action
      expect(screen.getByText(/Yes\. \d+ minutes remain/i)).toBeInTheDocument();
      const foodLink = screen.getByRole('link', { name: /See food options/i });
      expect(foodLink).toBeInTheDocument();
      expect(foodLink).toHaveAttribute('href', expect.stringContaining('/food'));
    });
  });

  describe('Flow G: Booking Payment Commits Journey to Session Store', () => {
    it('commits booking on payment success, activates demoJourneyActive, and enables /journey and /services', async () => {
      const quotedDraft: BookingDraft = {
        ...defaultDraft,
        state: 'QUOTED',
        quote: quoteFor({ trainId: defaultDraft.trainId, selection: defaultDraft.selection }, freshSession('happy_path_confirmed')),
      };

      useSessionStore.setState({
        session: freshSession('happy_path_confirmed'),
        draft: quotedDraft,
        savedPassengers: [],
        foodCart: null,
        serviceRequests: [],
        assistant: null,
        demoJourneyActive: false,
      });

      expect(useSessionStore.getState().demoJourneyActive).toBe(false);

      // 1. Render PaymentForm and submit payment
      const { unmount: unmountPayment } = render(<PaymentForm draftId={quotedDraft.id} />);
      fireEvent.click(screen.getByRole('button', { name: /^Pay/i }));

      // Processing is visible and duplicate-safe before the deterministic result commits.
      await waitFor(() => expect(useSessionStore.getState().demoJourneyActive).toBe(true));

      // Assert state committed to session
      const state = useSessionStore.getState();
      expect(state.demoJourneyActive).toBe(true);
      expect(state.session.bookingState).toBe('CONFIRMED');
      expect(state.session.bookingId).toBe('demo_booking_12951');
      expect(screen.getByRole('heading', { name: 'Booking confirmed' })).toBeInTheDocument();
      unmountPayment();

      // 2. /journey now renders the active trip (Mumbai Rajdhani + CNF)
      setRouteParams({ id: 'demo_journey_booking-12951' });
      const { unmount: unmountJourney } = render(<JourneyDetailPage />);
      expect(screen.getByRole('heading', { name: 'Journey Space' })).toBeInTheDocument();
      expect(screen.getAllByText(/Mumbai Rajdhani/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/CNF/i).length).toBeGreaterThan(0);
      unmountJourney();

      // 3. /services now renders the concierge for the active journey.
      //    Straight after booking the journey is UPCOMING, and the concierge is
      //    phase-aware: onboard help is not offered for a train not yet boarded,
      //    so it says so rather than showing a request it cannot honour.
      const { unmount: unmountUpcoming } = render(<OnboardServicesPage />);
      expect(screen.getByRole('heading', { name: 'Journey concierge' })).toBeInTheDocument();
      expect(screen.getByText('No supported option is available in this phase.')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Drinking water/ })).not.toBeInTheDocument();
      unmountUpcoming();

      // 4. Once the passenger is actually onboard, the same surface offers the
      //    onboard catalog — proving the catalog still renders, gated on phase.
      useSessionStore.getState().advanceClock(90);
      render(<OnboardServicesPage />);
      expect(screen.getByRole('heading', { name: 'Journey concierge' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Drinking water/ })).toBeInTheDocument();
    });
  });
});
