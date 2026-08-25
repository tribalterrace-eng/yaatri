import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { PnrLookupClient } from '@/app/pnr/PnrLookupClient';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature A3 — PNR Status Lookup', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      demoJourneyActive: true,
      pnrLookups: [],
    });
  });

  it('renders PNR search form with initial empty helper state', () => {
    render(<PnrLookupClient />);

    expect(screen.getByRole('heading', { name: /PNR status/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter 10-digit pnr/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /check status/i })).toBeInTheDocument();
    expect(screen.getByText(/enter a pnr to check status/i)).toBeInTheDocument();
  });

  it('resolves demo PNR to valid ticket and adds to recent lookups', () => {
    const session = freshSession('happy_path_confirmed');
    useSessionStore.setState({ session, demoJourneyActive: true });
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') throw new Error('scenario setup failed');
    const demoPnr = frontend.ticket.value.pnr;

    render(<PnrLookupClient />);

    const input = screen.getByPlaceholderText(/enter 10-digit pnr/i);
    fireEvent.change(input, { target: { value: demoPnr } });
    fireEvent.click(screen.getByRole('button', { name: /check status/i }));

    expect(screen.getAllByText(demoPnr).length).toBeGreaterThan(0);
    expect(screen.getByText(/12951/)).toBeInTheDocument();

    const lookups = useSessionStore.getState().pnrLookups;
    expect(lookups).toHaveLength(1);
    expect(lookups[0].pnr).toBe(demoPnr);
    expect(lookups[0].found).toBe(true);
  });

  it('renders honest not-found empty state for unknown PNR', () => {
    render(<PnrLookupClient />);

    const input = screen.getByPlaceholderText(/enter 10-digit pnr/i);
    fireEvent.change(input, { target: { value: '9999999999' } });
    fireEvent.click(screen.getByRole('button', { name: /check status/i }));

    expect(screen.getByText(/PNR not found in this demo/i)).toBeInTheDocument();
    expect(screen.getByText(/9999999999 · is not in this simulated session/i)).toBeInTheDocument();

    const lookups = useSessionStore.getState().pnrLookups;
    expect(lookups).toHaveLength(1);
    expect(lookups[0].found).toBe(false);
  });
});
