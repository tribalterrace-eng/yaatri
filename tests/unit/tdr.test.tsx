import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { TdrRequestForm } from '@/app/journey/[id]/tdr/TdrRequestForm';
import { tdrMachine } from '@/domain/tdr/machine';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature C5 — Deep TDR (Ticket Deposit Receipt)', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      demoJourneyActive: true,
      tdrRequests: [],
    });
  });

  it('machine invariants: verifies TDR lifecycle transitions', () => {
    expect(tdrMachine.can('SUBMITTED', 'review')).toBe(true);
    expect(tdrMachine.next('SUBMITTED', 'review')).toBe('UNDER_REVIEW');
    expect(tdrMachine.next('UNDER_REVIEW', 'approve')).toBe('APPROVED');
    expect(tdrMachine.next('APPROVED', 'refund')).toBe('REFUNDED');
  });

  it('renders honest no-journey empty state when demoJourneyActive is false and never renders fabricated data', () => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      demoJourneyActive: false,
      tdrRequests: [],
    });

    render(<TdrRequestForm journeyId="demo_journey_12951" />);

    // Assert honest no-journey gate renders
    expect(screen.getByText('No active journey')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /plan a journey/i })).toBeInTheDocument();

    // Assert no form field, submit button, or fabricated data exists
    expect(screen.queryByRole('heading', { name: /file tdr/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /file tdr for/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/2847356829/)).not.toBeInTheDocument();
    expect(screen.queryByText(/12951/)).not.toBeInTheDocument();
  });

  it('renders real TDR form when demoJourneyActive is true with genuine active ticket and files claim into store', () => {
    render(<TdrRequestForm journeyId="demo_journey_12951" />);

    expect(screen.getByRole('heading', { name: /tdr record \(simulated\)/i })).toBeInTheDocument();
    expect(screen.getByText(/simulated estimate:/i)).toBeInTheDocument();
    expect(screen.getByText(/12951 · Mumbai Rajdhani/i)).toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /save tdr record for/i });
    fireEvent.click(submitBtn);

    const store = useSessionStore.getState();
    expect(store.tdrRequests).toHaveLength(1);
    expect(store.tdrRequests[0].status).toBe('UNDER_REVIEW');

    expect(screen.getByText('Under review')).toBeInTheDocument();
    expect(screen.queryByText(/CCM/i)).not.toBeInTheDocument();
    // Compliance: Assert TDR timeline message contains simulated disclosure
    expect(screen.getByText(/TDR record prepared in this prototype/i)).toBeInTheDocument();
  });
});
