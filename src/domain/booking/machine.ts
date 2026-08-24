/**
 * Yaatri — booking and payment state machine.
 *
 * The single most important file in the product. Signature moment 2 lives here.
 *
 * The rule this table enforces, from AGENTS.md:
 *
 *   "Never render PAYMENT_UNKNOWN as a failure."
 *
 * PAYMENT_UNKNOWN accepts exactly ONE event — `reconcile`. There is no path
 * from it to PAYMENT_FAILED, and there never can be without editing this table
 * on purpose. A screen cannot label an unknown payment as failed, because the
 * domain will not produce that state. The invariant is asserted in
 * machine.test.ts, not left to code review.
 */

import { defineMachine } from '../shared/machine';

export type BookingState =
  | 'DRAFT'
  | 'QUOTED'
  | 'OTP_REQUIRED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_FAILED'
  | 'PAYMENT_UNKNOWN'
  | 'RECONCILING'
  | 'INVENTORY_LOST'
  | 'CONFIRMED'
  | 'REFUND_PENDING';

export type BookingEvent =
  | 'quote'
  | 'expireQuote'
  | 'requireOtp'
  | 'verifyOtp'
  | 'pay'
  | 'paymentSucceeded'
  | 'paymentFailed'
  | 'paymentUnknown'
  | 'retry'
  | 'reconcile'
  | 'reconciledConfirmed'
  | 'reconciledRefundPending'
  | 'inventoryLost'
  | 'resumeSearch';

export const bookingMachine = defineMachine<BookingState, BookingEvent>('booking', 'DRAFT', {
  DRAFT: {
    quote: 'QUOTED',
  },
  QUOTED: {
    requireOtp: 'OTP_REQUIRED',
    pay: 'PAYMENT_PENDING',
    expireQuote: 'DRAFT',
    inventoryLost: 'INVENTORY_LOST',
  },
  OTP_REQUIRED: {
    verifyOtp: 'PAYMENT_PENDING',
    expireQuote: 'DRAFT',
  },
  PAYMENT_PENDING: {
    paymentSucceeded: 'CONFIRMED',
    paymentFailed: 'PAYMENT_FAILED',
    paymentUnknown: 'PAYMENT_UNKNOWN',
    inventoryLost: 'INVENTORY_LOST',
  },
  PAYMENT_FAILED: {
    // Retry is idempotency-keyed at the service layer, so this loop
    // can never produce a second ticket or a second charge.
    retry: 'PAYMENT_PENDING',
    resumeSearch: 'DRAFT',
  },
  PAYMENT_UNKNOWN: {
    // Deliberately the only exit. Money may have moved; a ticket may exist.
    // Until the bank answers, the honest state is "we are checking".
    reconcile: 'RECONCILING',
  },
  RECONCILING: {
    reconciledConfirmed: 'CONFIRMED',
    reconciledRefundPending: 'REFUND_PENDING',
  },
  INVENTORY_LOST: {
    // The passenger's data survives this — preservation is the service
    // layer's job. The machine only says where they may go next.
    resumeSearch: 'DRAFT',
  },
  CONFIRMED: {},
  REFUND_PENDING: {},
});

/** States where the passenger is owed a clear, non-alarming explanation. */
export const UNSETTLED_STATES: readonly BookingState[] = [
  'PAYMENT_PENDING',
  'PAYMENT_UNKNOWN',
  'RECONCILING',
];

/**
 * True while money may have moved but the outcome is not known.
 *
 * Drives the "Do not pay again" panel — and, just as importantly, the
 * absence of any second Pay button on the recovery screen.
 */
export const isMoneyAtRisk = (state: BookingState): boolean =>
  state === 'PAYMENT_UNKNOWN' || state === 'RECONCILING';

/** A retry affordance is honest here. Never shown while `isMoneyAtRisk`. */
export const canRetryPayment = (state: BookingState): boolean =>
  bookingMachine.can(state, 'retry');
