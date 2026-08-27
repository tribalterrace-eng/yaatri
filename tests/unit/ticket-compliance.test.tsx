import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DownloadableTicketPass } from '@/components/journey/DownloadableTicketPass';
import { TicketCard } from '@/components/journey/TicketCard';
import type { Ticket } from '@/domain/booking/types';
import { demoId, iso, known } from '@/domain/shared/primitives';
import { saveCachedTicket } from '@/lib/offline-ticket-cache';

const ticket: Ticket = {
  pnr: '3573882181',
  bookingId: demoId('booking', '12951'),
  trainNumber: '12951',
  trainName: 'Mumbai Rajdhani',
  from: 'BCT',
  to: 'NDLS',
  departure: iso('2026-08-24T16:50:00+05:30'),
  arrival: iso('2026-08-25T06:50:00+05:30'),
  trainClass: '3A',
  boardingPoint: 'BCT',
  chartStatus: known('prepared'),
  passengers: [
    {
      profile: {
        id: demoId('passenger', 'kirti'),
        name: 'Kirti Bhardwaj',
        age: 31,
        gender: 'female',
        berthPreference: 'lower',
        nationality: 'IN',
        isInfant: false,
      },
      status: { kind: 'CNF', coach: 'B1', berth: 58, berthType: 'lower' },
    },
  ],
};

describe('DownloadableTicketPass compliance and browser copy', () => {
  it('presents an independent simulated ticket with no official or scannable claims', () => {
    render(<DownloadableTicketPass ticket={ticket} />);

    expect(screen.getByText('Yaatri simulated journey ticket')).toBeInTheDocument();
    expect(screen.queryByText(/Official IRCTC/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Scannable QR/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/TTE Verification/i)).not.toBeInTheDocument();
    expect(screen.getByText(/independent prototype/i)).toBeInTheDocument();
  });

  it('reports a successful browser copy only after storage succeeds', () => {
    render(<DownloadableTicketPass ticket={ticket} />);

    fireEvent.click(screen.getByRole('button', { name: 'Keep ticket available in this browser' }));

    expect(screen.getByRole('status')).toHaveTextContent('Ticket saved in this browser');
  });

  it('keeps the compact ticket and dialog free of official ERS or QR claims', () => {
    render(<TicketCard ticket={ticket} now={iso('2026-08-24T06:00:00.000Z')} cachedAt={iso('2026-08-24T06:00:00.000Z')} />);

    expect(screen.getByRole('button', { name: 'View simulated ticket' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'View simulated ticket' }));
    expect(screen.getByRole('dialog', { name: 'Yaatri simulated journey ticket' })).toBeInTheDocument();
    expect(screen.queryByText(/Electronic Reservation Slip|ERS|QR/i)).not.toBeInTheDocument();
  });

  it('uses the saved browser record offline and labels it as non-live', () => {
    const cachedTicket = { ...ticket, trainName: 'Saved Browser Train' };
    saveCachedTicket({
      version: 1,
      ticket: cachedTicket,
      cachedAt: iso('2026-08-24T06:00:00.000Z'),
      transactionRef: 'TXN-CACHED',
      paidAmountFormatted: '₹1,875',
    });

    render(<TicketCard ticket={ticket} now={iso('2026-08-24T07:00:00.000Z')} cachedAt={iso('2026-08-24T07:00:00.000Z')} offline />);

    expect(screen.getByRole('status')).toHaveTextContent('Saved browser copy—live details unavailable');
    expect(screen.getByRole('heading', { name: /Saved Browser Train/ })).toBeInTheDocument();
  });
});
