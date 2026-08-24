import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

import { RecoveryPanel } from '@/app/book/[draftId]/recovery/RecoveryPanel';
import { TatkalReady } from '@/app/tatkal/TatkalReady';
import type { BookingDraft } from '@/domain/booking/types';
import type { PassengerProfile } from '@/domain/identity/types';
import { demoId, iso } from '@/domain/shared/primitives';
import { getDemoFrontendState, type DemoFrontendReadyState } from '@/lib/demo-view-models';
import { freshSession, type ScenarioId } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

const draft: BookingDraft = {
  id: demoId('draft', 'recovery-test'),
  state: 'PAYMENT_PENDING',
  selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 },
  trainId: demoId('train', '12951'),
  passengers: [],
  boardingPoint: 'BCT',
  contactMobileMasked: '9876543210',
  quote: null,
  createdAt: iso('2026-08-24T14:30:00+05:30'),
  updatedAt: iso('2026-08-24T14:30:00+05:30'),
};

/** Computes the same ready-state view model the panel will render, so
 * assertions never hardcode derived values like the transaction reference. */
function recoveryFrontend(scenarioId: ScenarioId, clockMin: number): { readonly session: ReturnType<typeof freshSession>; readonly frontend: DemoFrontendReadyState } {
  const session = { ...freshSession(scenarioId), clockMin };
  const frontend = getDemoFrontendState({ session, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
  if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for this fixture');
  return { session, frontend };
}

function setRecoverySession(scenarioId: ScenarioId, clockMin: number, demoJourneyActive = false) {
  const { session, frontend } = recoveryFrontend(scenarioId, clockMin);
  useSessionStore.setState({ session, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null, demoJourneyActive });
  return frontend;
}

describe('RecoveryPanel', () => {
  beforeEach(() => {
    push.mockClear();
  });

  it('shows "Do not pay again", the transaction reference, preserved data, the reconciliation rail, a Check status action, and no Pay button while payment is unknown', () => {
    const frontend = setRecoverySession('payment_unknown_reconciled_confirmed', 0, false);
    render(<RecoveryPanel draftId={draft.id} />);

    expect(screen.getByText('Do not pay again')).toBeInTheDocument();
    expect(screen.getByText(frontend.payment.transactionRef)).toBeInTheDocument();
    expect(screen.getByText('Your passengers, train, class, quota and fare are saved.')).toBeInTheDocument();
    expect(screen.getByText('Requested')).toBeInTheDocument();
    expect(screen.getByText('Bank contacted')).toBeInTheDocument();
    expect(screen.getByText('Reconciling')).toBeInTheDocument();
    expect(screen.getByText('Outcome')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Check status' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument();
    expect(useSessionStore.getState().demoJourneyActive).toBe(false);
  });

  it('never shows a pay or retry affordance while reconciling either', () => {
    setRecoverySession('payment_unknown_reconciled_confirmed', 2, false);
    render(<RecoveryPanel draftId={draft.id} />);

    expect(screen.getByText('RECONCILING')).toBeInTheDocument();
    expect(screen.getByText('Do not pay again')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Check status' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument();
  });

  it('reaches CONFIRMED by clicking Check status, activating journey in session, with no pay button at any point', () => {
    setRecoverySession('payment_unknown_reconciled_confirmed', 0, false);
    render(<RecoveryPanel draftId={draft.id} />);

    expect(screen.getByText('PAYMENT_UNKNOWN')).toBeInTheDocument();
    expect(useSessionStore.getState().demoJourneyActive).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Check status' }));

    expect(useSessionStore.getState().session.clockMin).toBe(3);
    expect(useSessionStore.getState().demoJourneyActive).toBe(true);
    expect(useSessionStore.getState().session.bookingState).toBe('CONFIRMED');

    expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
    expect(screen.queryByText('Do not pay again')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'View ticket' }));
    expect(push).toHaveBeenCalledWith('/journey');
  });

  it('reaches REFUND_PENDING with a View refund timeline action and no pay button and does not activate journey', () => {
    setRecoverySession('payment_unknown_refund_pending', 0, false);
    render(<RecoveryPanel draftId={draft.id} />);

    fireEvent.click(screen.getByRole('button', { name: 'Check status' }));

    expect(screen.getByText('REFUND_PENDING')).toBeInTheDocument();
    expect(useSessionStore.getState().demoJourneyActive).toBe(false);
    expect(useSessionStore.getState().session.bookingState).not.toBe('CONFIRMED');
    expect(screen.queryByText('Do not pay again')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'View refund timeline' }));
    expect(push).toHaveBeenCalledWith(expect.stringMatching(/^\/journey\/.+\/refund$/));
  });
});

describe('TatkalReady', () => {
  beforeEach(() => {
    push.mockClear();
  });

  it('shows the readiness checklist, refund/no-guarantee copy, and a disabled Book now before the window opens', () => {
    useSessionStore.setState({ session: freshSession('happy_path_confirmed'), draft: null, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null, demoJourneyActive: false });
    render(<TatkalReady />);

    expect(screen.getByText('Opening soon')).toBeInTheDocument();
    expect(screen.getByText(/Opens in 10 min/)).toBeInTheDocument();
    expect(screen.getByText('Signed in · Ready')).toBeInTheDocument();
    expect(screen.getByText('Passengers saved · Not yet')).toBeInTheDocument();
    expect(screen.getByText(/inventory is not guaranteed/i)).toBeInTheDocument();
    expect(screen.getByText(/Tatkal refunds follow railway rules/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book now' })).toBeDisabled();
  });

  it('books a confirmed Tatkal ticket once the window is open, with no second pay affordance', () => {
    useSessionStore.setState({ session: { ...freshSession('happy_path_confirmed'), clockMin: 10 }, draft: null, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null, demoJourneyActive: false });
    render(<TatkalReady />);

    expect(screen.getByText('Window open')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Book now' }));

    expect(screen.getByText('Tatkal booking confirmed')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'View ticket' }));
    expect(push).toHaveBeenCalledWith('/journey');
  });

  it('preserves passenger details and never silently changes the quota when Tatkal inventory disappears', () => {
    const savedPassengers: readonly PassengerProfile[] = [
      { id: demoId('passenger', 'ananya'), name: 'Ananya Rao', age: 29, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false },
    ];
    useSessionStore.setState({ session: { ...freshSession('tatkal_inventory_lost'), clockMin: 10 }, draft: null, savedPassengers, foodCart: null, serviceRequests: [], assistant: null, demoJourneyActive: false });
    render(<TatkalReady />);

    fireEvent.click(screen.getByRole('button', { name: 'Book now' }));

    expect(screen.getByText('This berth is no longer available')).toBeInTheDocument();
    expect(screen.getByText(/Ananya Rao — still saved\./)).toBeInTheDocument();
    expect(screen.getByText(/Tatkal quota selection has not changed/)).toBeInTheDocument();
    expect(useSessionStore.getState().savedPassengers).toEqual(savedPassengers);
    expect(useSessionStore.getState().searchSelection.quota).toBe('GN');
    expect(screen.queryByRole('button', { name: /pay/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Return to comparison' }));
    expect(push).toHaveBeenCalledWith('/plan/results');
  });
});
