import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

import { CancellationForm } from '@/app/journey/[id]/cancel/CancellationForm';
import { RefundTimeline } from '@/app/journey/[id]/refund/RefundTimeline';
import type { BookingDraft } from '@/domain/booking/types';
import type { PassengerProfile } from '@/domain/identity/types';
import { demoId, iso } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

const asha: PassengerProfile = { id: demoId('passenger', 'asha-rao'), name: 'Asha Rao', age: 29, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false };
const vikram: PassengerProfile = { id: demoId('passenger', 'vikram-rao'), name: 'Vikram Rao', age: 34, gender: 'male', berthPreference: 'upper', nationality: 'IN', isInfant: false };

const twoPassengerDraft: BookingDraft = {
  id: demoId('draft', 'cancel-test'),
  state: 'DRAFT',
  selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 2 },
  trainId: demoId('train', '12951'),
  passengers: [asha, vikram],
  boardingPoint: 'BCT',
  contactMobileMasked: '+91 ••••• ••342',
  quote: null,
  createdAt: iso('2026-08-24T14:30:00+05:30'),
  updatedAt: iso('2026-08-24T14:30:00+05:30'),
};

function journeyIdFor(draft: BookingDraft | null, scenarioId: Parameters<typeof freshSession>[0] = 'happy_path_confirmed') {
  const state = getDemoFrontendState({ session: freshSession(scenarioId), draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
  if (state.kind !== 'ready') throw new Error('setup failed: frontend state unavailable');
  return state.activeJourney.id;
}

describe('CancellationForm', () => {
  beforeEach(() => {
    push.mockReset();
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      draft: twoPassengerDraft,
      savedPassengers: [],
      foodCart: null,
      serviceRequests: [],
      assistant: null,
      demoJourneyActive: true,
    });
  });

  it('shows the refund amount and rule before confirmation is reachable, and never changes an unselected passenger status', () => {
    const journeyId = journeyIdFor(twoPassengerDraft, 'happy_path_confirmed');
    render(<CancellationForm journeyId={journeyId} />);

    // Capture the untouched passenger's original coach/berth badge before any
    // interaction — read from their selection row (role-scoped, since the
    // reused TicketCard above also renders their name).
    const vikramRow = () => screen.getByRole('checkbox', { name: /Vikram Rao/ }).closest('li');
    const originalRowText = vikramRow()?.textContent ?? '';
    const originalCnf = originalRowText.match(/CNF · [^\s]+/)?.[0];
    expect(originalCnf).toBeTruthy();

    // Select only Asha Rao for cancellation.
    fireEvent.click(screen.getByRole('checkbox', { name: /Asha Rao/ }));

    // The deduction, refund amount, and rule must already be visible, and the
    // confirm action must already be reachable — all BEFORE it is clicked.
    const estimateSection = screen.getByRole('region', { name: /Refund estimate/i });
    expect(within(estimateSection).getByText(/Simulated rule:/i)).toBeInTheDocument();
    expect(within(estimateSection).getByText(/Refund amount/i)).toBeInTheDocument();
    expect(within(estimateSection).getAllByText(/₹/).length).toBeGreaterThan(0);

    const confirmButton = screen.getByRole('button', { name: /Confirm cancellation/i });
    expect(confirmButton).toBeEnabled();

    // The untouched passenger's status has not moved just from selecting someone else.
    expect(vikramRow()?.textContent).toBe(originalRowText);

    // Now confirm — the cost was visible well before this point.
    fireEvent.click(confirmButton);

    // The selected passenger is cancelled in the modified ticket.
    expect(screen.getByText('Asha Rao').closest('li')?.textContent).toMatch(/Cancelled/);

    // The unselected passenger keeps the EXACT same coach/berth badge as before.
    expect(screen.getByText('Vikram Rao').closest('li')?.textContent).toContain(originalCnf);

    // A single safe next action leads to the refund timeline.
    expect(screen.getByRole('button', { name: /View refund timeline/i })).toBeInTheDocument();
  });

  it('disables the confirm action until at least one passenger is selected', () => {
    const journeyId = journeyIdFor(twoPassengerDraft, 'happy_path_confirmed');
    render(<CancellationForm journeyId={journeyId} />);

    expect(screen.getByRole('button', { name: /Confirm cancellation/i })).toBeDisabled();
  });

  it('supports a full-booking cancellation that cancels every passenger', () => {
    const journeyId = journeyIdFor(twoPassengerDraft, 'happy_path_confirmed');
    render(<CancellationForm journeyId={journeyId} />);

    fireEvent.click(screen.getByRole('checkbox', { name: /Cancel the entire booking/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm cancellation/i }));

    expect(screen.getByText('Asha Rao').closest('li')?.textContent).toMatch(/Cancelled/);
    expect(screen.getByText('Vikram Rao').closest('li')?.textContent).toMatch(/Cancelled/);
  });

  it('shows the already-applied charge and modified ticket for a scenario that already has a cancellation', () => {
    useSessionStore.setState({
      session: freshSession('partial_cancel_refund'),
      draft: null,
      savedPassengers: [],
      foodCart: null,
      serviceRequests: [],
      assistant: null,
      demoJourneyActive: true,
    });
    const journeyId = journeyIdFor(null, 'partial_cancel_refund');

    render(<CancellationForm journeyId={journeyId} />);

    expect(screen.getByText(/Simulated partial-cancellation rule/i)).toBeInTheDocument();
    expect(screen.getByText(/₹1,240/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /View refund timeline/i })).toBeInTheDocument();
    // No interactive selection remains once a cancellation already exists.
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});

describe('RefundTimeline', () => {
  it('is reachable for the partial_cancel_refund scenario with amount, masked destination, expected date, and a four-step rail', () => {
    useSessionStore.setState({
      session: freshSession('partial_cancel_refund'),
      draft: null,
      savedPassengers: [],
      foodCart: null,
      serviceRequests: [],
      assistant: null,
      demoJourneyActive: true,
    });
    const journeyId = journeyIdFor(null, 'partial_cancel_refund');

    render(<RefundTimeline journeyId={journeyId} />);

    const amountSection = screen.getByRole('region', { name: /Refund amount/i });
    expect(within(amountSection).getByText(/₹1,240/)).toBeInTheDocument();
    expect(within(amountSection).getByText('HDFC ••4821')).toBeInTheDocument();
    expect(within(amountSection).getByText(/29 Aug/)).toBeInTheDocument();
    const steps = screen.getAllByRole('listitem');
    expect(steps.length).toBeGreaterThanOrEqual(4);
    expect(screen.getByText('Requested')).toBeInTheDocument();
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(screen.getByText('Bank processing')).toBeInTheDocument();
    expect(screen.getByText('Refunded')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Record a support note/i })).toBeInTheDocument();
  });

  it('shows an honest empty state when no refund is in progress for this scenario', () => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      draft: twoPassengerDraft,
      savedPassengers: [],
      foodCart: null,
      serviceRequests: [],
      assistant: null,
      demoJourneyActive: true,
    });
    const journeyId = journeyIdFor(twoPassengerDraft, 'happy_path_confirmed');

    render(<RefundTimeline journeyId={journeyId} />);

    expect(screen.getByText(/No refund in progress/i)).toBeInTheDocument();
  });
});
