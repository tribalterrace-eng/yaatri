/**
 * Yaatri — resolution: cancellation, refund, and charting.
 *
 * Three machines, one shared idea: a passenger with a problem should always
 * be able to see what state they are in, what happens next, and roughly when.
 * "Processing" with no timeline is the failure these replace.
 *
 * All three render on the same `RailProgress` primitive as booking steps and
 * live route — one visual grammar for progress, wherever it appears.
 */

import { defineMachine } from '../shared/machine';

// ─────────────────────────────────────────────────────────────
// Cancellation
// ─────────────────────────────────────────────────────────────

export type CancellationState =
  | 'NONE'
  | 'CANCEL_REQUESTED'
  | 'CANCELLED'
  | 'PARTIALLY_CANCELLED'
  | 'MODIFIED_TICKET';

export type CancellationEvent =
  | 'requestFull'
  | 'requestPartial'
  | 'confirmFull'
  | 'confirmPartial'
  | 'issueModifiedTicket'
  | 'abandon';

export const cancellationMachine = defineMachine<CancellationState, CancellationEvent>(
  'cancellation',
  'NONE',
  {
    NONE: {
      requestFull: 'CANCEL_REQUESTED',
      requestPartial: 'CANCEL_REQUESTED',
    },
    CANCEL_REQUESTED: {
      confirmFull: 'CANCELLED',
      confirmPartial: 'PARTIALLY_CANCELLED',
      // Backing out of a cancellation must always be possible and must
      // leave the ticket exactly as it was.
      abandon: 'NONE',
    },
    PARTIALLY_CANCELLED: {
      // Remaining passengers keep their own statuses — the reissued ticket
      // is not a fresh booking, and their CNF/RAC does not reset.
      issueModifiedTicket: 'MODIFIED_TICKET',
    },
    CANCELLED: {},
    MODIFIED_TICKET: {},
  },
);

// ─────────────────────────────────────────────────────────────
// Refund
// ─────────────────────────────────────────────────────────────

export type RefundState =
  | 'NONE'
  | 'REFUND_REQUESTED'
  | 'REFUND_APPROVED'
  | 'BANK_PROCESSING'
  | 'REFUNDED';

export type RefundEvent = 'request' | 'approve' | 'sendToBank' | 'settle';

export const refundMachine = defineMachine<RefundState, RefundEvent>('refund', 'NONE', {
  NONE: { request: 'REFUND_REQUESTED' },
  REFUND_REQUESTED: { approve: 'REFUND_APPROVED' },
  REFUND_APPROVED: { sendToBank: 'BANK_PROCESSING' },
  BANK_PROCESSING: { settle: 'REFUNDED' },
  REFUNDED: {},
});

/**
 * The refund is not finished from the passenger's point of view until the
 * money is back. An open refund keeps surfacing on Home and in Trips even
 * after the journey itself is over.
 */
export const isRefundOpen = (state: RefundState): boolean =>
  state !== 'NONE' && state !== 'REFUNDED';

// ─────────────────────────────────────────────────────────────
// Charting — signature moment 4
// ─────────────────────────────────────────────────────────────

/**
 * The chart prepares roughly four hours before departure. For anyone holding
 * RAC or WL, that is the moment their evening is decided — and today nobody
 * designs for it. We announce it, count down to it, and have Plan B ready
 * before the outcome is known.
 */
export type ChartState =
  | 'CHART_PENDING'
  | 'CHART_PREPARING'
  | 'CHART_CONFIRMED'
  | 'CHART_RAC'
  | 'CHART_WAITLISTED';

export type ChartEvent = 'beginPreparation' | 'confirm' | 'moveToRac' | 'remainWaitlisted';

export const chartMachine = defineMachine<ChartState, ChartEvent>('chart', 'CHART_PENDING', {
  CHART_PENDING: { beginPreparation: 'CHART_PREPARING' },
  CHART_PREPARING: {
    confirm: 'CHART_CONFIRMED',
    moveToRac: 'CHART_RAC',
    remainWaitlisted: 'CHART_WAITLISTED',
  },
  CHART_CONFIRMED: {},
  CHART_RAC: {},
  CHART_WAITLISTED: {},
});

/** After charting, a still-waitlisted ticket is auto-cancelled and refunded. */
export const needsAutomaticRefund = (state: ChartState): boolean => state === 'CHART_WAITLISTED';

/** Plan B is offered before the outcome, not after — while it is still useful. */
export const shouldOfferPlanB = (state: ChartState): boolean =>
  state === 'CHART_PENDING' || state === 'CHART_PREPARING' || state === 'CHART_WAITLISTED';
