import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useParams: () => ({ id: 'demo_journey_booking-12951', draftId: 'demo_draft_12951-2026-08-24-3a-gn' }),
  usePathname: () => '/home',
  notFound: () => {
    throw new Error('notFound() was called');
  },
}));

vi.mock('next/image', () => ({
  default: ({ alt }: { alt?: string }) => <span aria-label={alt ?? 'image'} />,
}));

import LandingPage from '@/app/page';
import HomePage from '@/app/home/page';
import RecoveryPage from '@/app/book/[draftId]/recovery/page';
import JourneyDetailPage from '@/app/journey/[id]/page';
import RefundPage from '@/app/journey/[id]/refund/page';
import { AssistantSheet } from '@/components/assistant/AssistantSheet';

import type { BookingDraft } from '@/domain/booking/types';
import { demoId, iso } from '@/domain/shared/primitives';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

afterEach(() => {
  cleanup();
  push.mockClear();
});

const draft: BookingDraft = {
  id: demoId('draft', '12951-2026-08-24-3a-gn'),
  state: 'PAYMENT_UNKNOWN',
  selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 },
  trainId: demoId('train', '12951'),
  passengers: [{ id: demoId('passenger', '1'), name: 'Rohan Sharma', age: 30, gender: 'male', berthPreference: 'lower', nationality: 'IN', isInfant: false }],
  boardingPoint: 'BCT',
  contactMobileMasked: '9876543210',
  quote: null,
  createdAt: iso('2026-08-24T14:30:00+05:30'),
  updatedAt: iso('2026-08-24T14:30:00+05:30'),
};

function runJudgePath() {
  // 1. Landing
  useSessionStore.getState().reset();
  useSessionStore.setState({ hasSeenOnboarding: true });
  const { unmount: unmountLanding } = render(<LandingPage />);
  expect(screen.getByText('Your railway journey, explained.')).toBeInTheDocument();
  unmountLanding();

  // 2. Home
  useSessionStore.setState({ session: freshSession('happy_path_confirmed'), demoJourneyActive: true });
  const { unmount: unmountHome } = render(<HomePage />);
  expect(screen.getByText(/Here is what matters for your journey/i)).toBeInTheDocument();
  unmountHome();

  // 3. Payment Recovery
  useSessionStore.setState({ session: freshSession('payment_unknown_reconciled_confirmed'), draft, demoJourneyActive: true });
  const { unmount: unmountRecovery } = render(<RecoveryPage />);
  expect(screen.getByText('Do not pay again')).toBeInTheDocument();
  unmountRecovery();

  // 4. Journey Space (Live delayed)
  useSessionStore.setState({ session: freshSession('train_delayed_platform_unconfirmed'), demoJourneyActive: true });
  const { unmount: unmountJourney } = render(<JourneyDetailPage />);
  expect(screen.getByRole('heading', { name: 'Journey Space' })).toBeInTheDocument();
  expect(screen.getAllByText('Platform not confirmed yet').length).toBeGreaterThan(0);
  unmountJourney();

  // 5. Refund
  useSessionStore.setState({ session: freshSession('partial_cancel_refund'), demoJourneyActive: true });
  const { unmount: unmountRefund } = render(<RefundPage />);
  expect(screen.getByRole('heading', { name: 'Refund status' })).toBeInTheDocument();
  unmountRefund();

  // 6. Assistant Query
  const { unmount: unmountAssistant } = render(<AssistantSheet open={true} onClose={vi.fn()} />);
  const racButton = screen.getByRole('button', { name: /RAC ka matlab kya hai\?/i });
  fireEvent.click(racButton);
  expect(screen.getByText(/Aap board kar sakte hain/i)).toBeInTheDocument();
  unmountAssistant();
}

describe('Cold-Browser Full Judge Journey Simulation (D4-7)', () => {
  it('executes Pass 1 of full judge path without errors', () => {
    runJudgePath();
  });

  it('executes Pass 2 of full judge path from clean reset with identical deterministic outcomes', () => {
    runJudgePath();
  });
});
