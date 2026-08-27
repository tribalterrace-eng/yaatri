import type { Ticket } from '@/domain/booking/types';
import type { IsoInstant } from '@/domain/shared/primitives';

export interface CachedTicketRecord {
  readonly version: 1;
  readonly ticket: Ticket;
  readonly cachedAt: IsoInstant;
  readonly transactionRef: string;
  readonly paidAmountFormatted: string;
}

const cacheKey = (pnr: string) => `yaatri_ticket_${pnr}`;

function browserStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function isCachedTicketRecord(value: unknown): value is CachedTicketRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<CachedTicketRecord>;
  return (
    record.version === 1 &&
    typeof record.cachedAt === 'string' &&
    typeof record.transactionRef === 'string' &&
    typeof record.paidAmountFormatted === 'string' &&
    Boolean(record.ticket) &&
    typeof record.ticket?.pnr === 'string'
  );
}

export function saveCachedTicket(record: CachedTicketRecord): boolean {
  const storage = browserStorage();
  if (!storage) return false;
  try {
    storage.setItem(cacheKey(record.ticket.pnr), JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function readCachedTicket(pnr: string): CachedTicketRecord | null {
  const storage = browserStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(cacheKey(pnr));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isCachedTicketRecord(parsed) && parsed.ticket.pnr === pnr ? parsed : null;
  } catch {
    return null;
  }
}

export function removeCachedTicket(pnr: string): boolean {
  const storage = browserStorage();
  if (!storage) return false;
  try {
    storage.removeItem(cacheKey(pnr));
    return true;
  } catch {
    return false;
  }
}
