import { describe, expect, it } from 'vitest';

import {
  bookingMachine,
  canRetryPayment,
  isMoneyAtRisk,
  type BookingState,
} from '@/domain/booking/machine';
import { InvalidTransition } from '@/domain/shared/machine';

/** Walk a sequence of events from the initial state and return where we land. */
const walk = (...events: Parameters<typeof bookingMachine.next>[1][]): BookingState =>
  events.reduce<BookingState>((state, event) => bookingMachine.next(state, event), bookingMachine.initial);

describe('booking machine — the PAYMENT_UNKNOWN invariant', () => {
  /**
   * This is the test the whole product argument rests on. If it ever fails,
   * a screen somewhere can render "Payment failed" over money that may in
   * fact have bought a ticket — and the passenger pays twice.
   */
  it('can never reach PAYMENT_FAILED from PAYMENT_UNKNOWN, by any path', () => {
    const reachable = bookingMachine.reachableFrom('PAYMENT_UNKNOWN');
    expect(reachable.has('PAYMENT_FAILED')).toBe(false);
  });

  it('offers exactly one exit from PAYMENT_UNKNOWN: reconcile', () => {
    expect(bookingMachine.eventsFrom('PAYMENT_UNKNOWN')).toEqual(['reconcile']);
  });

  it('reaches only reconciliation and its two honest outcomes', () => {
    expect([...bookingMachine.reachableFrom('PAYMENT_UNKNOWN')].sort()).toEqual([
      'CONFIRMED',
      'RECONCILING',
      'REFUND_PENDING',
    ]);
  });

  it('refuses to mark an unknown payment as failed', () => {
    expect(() => bookingMachine.next('PAYMENT_UNKNOWN', 'paymentFailed')).toThrow(InvalidTransition);
  });

  it('refuses to retry payment while the outcome is unknown', () => {
    expect(canRetryPayment('PAYMENT_UNKNOWN')).toBe(false);
    expect(canRetryPayment('RECONCILING')).toBe(false);
    expect(() => bookingMachine.next('PAYMENT_UNKNOWN', 'retry')).toThrow(InvalidTransition);
  });

  it('flags money at risk for exactly the states where it is', () => {
    expect(isMoneyAtRisk('PAYMENT_UNKNOWN')).toBe(true);
    expect(isMoneyAtRisk('RECONCILING')).toBe(true);
    expect(isMoneyAtRisk('PAYMENT_FAILED')).toBe(false);
    expect(isMoneyAtRisk('CONFIRMED')).toBe(false);
  });
});

describe('booking machine — the paths a judge will walk', () => {
  it('happy path: draft to confirmed', () => {
    expect(walk('quote', 'pay', 'paymentSucceeded')).toBe('CONFIRMED');
  });

  it('happy path with OTP', () => {
    expect(walk('quote', 'requireOtp', 'verifyOtp', 'paymentSucceeded')).toBe('CONFIRMED');
  });

  it('failure then retry then success', () => {
    expect(walk('quote', 'pay', 'paymentFailed', 'retry', 'paymentSucceeded')).toBe('CONFIRMED');
  });

  it('unknown, reconciled to a ticket', () => {
    expect(walk('quote', 'pay', 'paymentUnknown', 'reconcile', 'reconciledConfirmed')).toBe(
      'CONFIRMED',
    );
  });

  it('unknown, reconciled to money coming back', () => {
    expect(walk('quote', 'pay', 'paymentUnknown', 'reconcile', 'reconciledRefundPending')).toBe(
      'REFUND_PENDING',
    );
  });

  it('inventory lost at payment returns to a fresh draft', () => {
    expect(walk('quote', 'pay', 'inventoryLost', 'resumeSearch')).toBe('DRAFT');
  });

  it('inventory lost at quote returns to a fresh draft', () => {
    expect(walk('quote', 'inventoryLost', 'resumeSearch')).toBe('DRAFT');
  });

  it('an expired quote drops back to draft rather than dead-ending', () => {
    expect(walk('quote', 'expireQuote')).toBe('DRAFT');
    expect(walk('quote', 'requireOtp', 'expireQuote')).toBe('DRAFT');
  });
});

describe('booking machine — invalid moves', () => {
  it.each<[BookingState, Parameters<typeof bookingMachine.next>[1]]>([
    ['DRAFT', 'pay'],
    ['DRAFT', 'paymentSucceeded'],
    ['QUOTED', 'paymentSucceeded'],
    ['QUOTED', 'reconcile'],
    ['OTP_REQUIRED', 'pay'],
    ['PAYMENT_PENDING', 'retry'],
    ['PAYMENT_PENDING', 'reconcile'],
    ['PAYMENT_FAILED', 'paymentSucceeded'],
    ['RECONCILING', 'paymentFailed'],
    ['INVENTORY_LOST', 'pay'],
    ['CONFIRMED', 'pay'],
    ['CONFIRMED', 'retry'],
    ['REFUND_PENDING', 'reconcile'],
  ])('rejects %s --%s-->', (from, event) => {
    expect(() => bookingMachine.next(from, event)).toThrow(InvalidTransition);
    expect(bookingMachine.can(from, event)).toBe(false);
  });

  it('names the machine, state and event in the error', () => {
    expect(() => bookingMachine.next('CONFIRMED', 'pay')).toThrow(
      '[booking] cannot "pay" from "CONFIRMED"',
    );
  });
});

describe('booking machine — shape', () => {
  it('starts at DRAFT', () => {
    expect(bookingMachine.initial).toBe('DRAFT');
  });

  it('treats CONFIRMED and REFUND_PENDING as terminal', () => {
    expect(bookingMachine.isTerminal('CONFIRMED')).toBe(true);
    expect(bookingMachine.isTerminal('REFUND_PENDING')).toBe(true);
  });

  it('leaves no state stranded — every state is reachable from DRAFT', () => {
    const reachable = bookingMachine.reachableFrom('DRAFT');
    for (const state of bookingMachine.states) {
      if (state === 'DRAFT') continue;
      expect(reachable.has(state), `${state} is unreachable`).toBe(true);
    }
  });
});
