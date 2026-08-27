import { beforeEach, describe, expect, it } from 'vitest';

import type { Ticket } from '@/domain/booking/types';
import { demoId, iso, known } from '@/domain/shared/primitives';
import {
  readCachedTicket,
  removeCachedTicket,
  saveCachedTicket,
  type CachedTicketRecord,
} from '@/lib/offline-ticket-cache';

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
  passengers: [],
};

const record: CachedTicketRecord = {
  version: 1,
  ticket,
  cachedAt: iso('2026-08-24T14:30:00+05:30'),
  transactionRef: 'TXN DEMO 12951',
  paidAmountFormatted: '₹2,150',
};

beforeEach(() => localStorage.clear());

describe('offline ticket cache', () => {
  it('round-trips a versioned ticket record by PNR', () => {
    expect(saveCachedTicket(record)).toBe(true);
    expect(readCachedTicket(ticket.pnr)).toEqual(record);
  });

  it('rejects malformed or unsupported cached records', () => {
    localStorage.setItem(`yaatri_ticket_${ticket.pnr}`, JSON.stringify({ version: 2, ticket }));
    expect(readCachedTicket(ticket.pnr)).toBeNull();

    localStorage.setItem(`yaatri_ticket_${ticket.pnr}`, '{broken');
    expect(readCachedTicket(ticket.pnr)).toBeNull();
  });

  it('removes the stored ticket copy', () => {
    saveCachedTicket(record);
    expect(removeCachedTicket(ticket.pnr)).toBe(true);
    expect(readCachedTicket(ticket.pnr)).toBeNull();
  });
});
