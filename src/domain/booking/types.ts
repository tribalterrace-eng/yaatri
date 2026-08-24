/**
 * Yaatri — booking domain: draft, payment, booking, ticket.
 *
 * The state field on each entity is typed to the machine in machine.ts —
 * a screen can read it but only the domain services can move it, and only
 * through `bookingMachine.next()`.
 */

import type { PassengerProfile } from '../identity/types';
import type { FareQuote, SearchSelection, StationCode, TrainClass } from '../rail/types';
import type { DemoId, IsoInstant, Maybe, Paise } from '../shared/primitives';
import type { BookingState } from './machine';

// ─────────────────────────────────────────────────────────────
// Draft — everything the passenger has entered, preserved
// ─────────────────────────────────────────────────────────────

export interface BookingDraft {
  readonly id: DemoId<'draft'>;
  readonly state: BookingState;
  readonly selection: SearchSelection;
  readonly trainId: DemoId<'train'>;
  readonly passengers: readonly PassengerProfile[];
  readonly boardingPoint: StationCode;
  readonly contactMobileMasked: string;
  readonly quote: FareQuote | null;
  readonly coachPreference?: string | null;
  readonly berthPreference?: string | null;
  /**
   * On INVENTORY_LOST this whole object survives untouched — preservation is
   * the point of keeping the draft as one value. Only `state` moves.
   */
  readonly createdAt: IsoInstant;
  readonly updatedAt: IsoInstant;
}

// ─────────────────────────────────────────────────────────────
// Payment
// ─────────────────────────────────────────────────────────────

export const PAYMENT_METHODS = ['upi', 'card', 'netbanking', 'wallet'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface PaymentAttempt {
  readonly id: DemoId<'pay'>;
  /** The idempotency key IS the identity — the outcome derives from it (§6). */
  readonly idempotencyKey: string;
  readonly draftId: DemoId<'draft'>;
  readonly method: PaymentMethod;
  readonly amountP: Paise;
  /** Shown copyable on the recovery screen. Derived from the key. */
  readonly transactionRef: string;
  readonly at: IsoInstant;
}

// ─────────────────────────────────────────────────────────────
// Booking + ticket
// ─────────────────────────────────────────────────────────────

/** Per-passenger outcome — survives partial cancellation individually. */
export type PassengerStatus =
  | { readonly kind: 'CNF'; readonly coach: string; readonly berth: number; readonly berthType: string }
  | { readonly kind: 'RAC'; readonly position: number; readonly coach: string; readonly berth: number }
  | { readonly kind: 'WL'; readonly position: number }
  | { readonly kind: 'CANCELLED' };

export interface TicketPassenger {
  readonly profile: PassengerProfile;
  readonly status: PassengerStatus;
}

export interface Booking {
  readonly id: DemoId<'booking'>;
  readonly state: BookingState;
  readonly draftId: DemoId<'draft'>;
  readonly pnr: string;
  readonly transactionRef: string;
  readonly trainId: DemoId<'train'>;
  readonly journeyDate: string;
  readonly trainClass: TrainClass;
  readonly paidP: Paise;
  readonly passengers: readonly TicketPassenger[];
  readonly bookedAt: IsoInstant;
}

/**
 * The ticket the service worker caches — the offline moment (signature 3).
 * Coach/berth are `Maybe`: RAC and WL tickets genuinely do not have them yet,
 * and the UI must say so rather than showing a blank.
 */
export interface Ticket {
  readonly pnr: string;
  readonly bookingId: DemoId<'booking'>;
  readonly trainNumber: string;
  readonly trainName: string;
  readonly from: StationCode;
  readonly to: StationCode;
  readonly departure: IsoInstant;
  readonly arrival: IsoInstant;
  readonly trainClass: TrainClass;
  readonly passengers: readonly TicketPassenger[];
  readonly boardingPoint: StationCode;
  /** "Chart not prepared" is a legitimate, honest value. */
  readonly chartStatus: Maybe<'prepared'>;
}

// ─────────────────────────────────────────────────────────────
// Associated session & auxiliary types (Waves 1-5)
// ─────────────────────────────────────────────────────────────

export interface WakeUpAlert {
  readonly id: DemoId<'wakeup'>;
  readonly journeyId: DemoId<'journey'>;
  readonly beforeStationCode: StationCode;
  readonly leadMin: number;
  readonly state: 'SET' | 'DISMISSED' | 'FIRED';
  readonly createdAt: IsoInstant;
}

export interface PnrLookupRecord {
  readonly pnr: string;
  readonly lookedUpAt: IsoInstant;
  readonly found: boolean;
  readonly summary?: string;
}

export type TdrReason =
  | 'train_cancelled'
  | 'train_delayed_over_3hrs'
  | 'ac_failure'
  | 'passenger_not_travelled'
  | 'wrong_coach_allocated'
  | 'other';

export type TdrStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'REFUNDED';

export interface TdrRequest {
  readonly id: DemoId<'tdr'>;
  readonly pnr: string;
  readonly bookingId?: DemoId<'booking'>;
  readonly reason: TdrReason;
  readonly reasonDetail?: string;
  readonly status: TdrStatus;
  readonly filingDate: IsoInstant;
  readonly refundEligibleP?: Paise;
}

export interface EnquiryRecord {
  readonly id: DemoId<'enquiry'>;
  readonly query: string;
  readonly category: 'train' | 'station' | 'fare' | 'rules' | 'pnr';
  readonly response: string;
  readonly at: IsoInstant;
}
