/**
 * Yaatri — resolution domain: cancellation and refunds.
 *
 * The shared sentence structure of every resolution surface:
 *   What happened → Current state → Ticket/money impact → Timeline → Next action
 *
 * These types carry the data for that sentence; the machines in machine.ts
 * carry the states; the copy lives in i18n.
 */

import type { DemoId, IsoInstant, Paise } from '../shared/primitives';
import type { CancellationState, RefundState } from './machine';

export interface CancellationCharge {
  /** What the railway keeps, per the rule shown BEFORE confirmation. */
  readonly deductionP: Paise;
  readonly refundP: Paise;
  /** The rule as shown to the passenger — "50% deduction within 12h of departure". */
  readonly ruleApplied: string;
}

export interface Cancellation {
  readonly id: DemoId<'cancel'>;
  readonly idempotencyKey: string;
  readonly bookingId: DemoId<'booking'>;
  readonly state: CancellationState;
  /** Empty = full cancellation. Named = partial; the rest keep their status. */
  readonly passengerIds: readonly DemoId<'passenger'>[];
  readonly charge: CancellationCharge;
  readonly requestedAt: IsoInstant;
}

export interface RefundTimelineStep {
  readonly state: RefundState;
  readonly at: IsoInstant | null;
  /** Expected date for future steps — "by 29 Aug". Honest estimate, labelled simulated. */
  readonly expectedBy: string | null;
}

export interface Refund {
  readonly id: DemoId<'refund'>;
  readonly bookingId: DemoId<'booking'>;
  readonly state: RefundState;
  readonly amountP: Paise;
  /** Masked destination — "HDFC ••4821". */
  readonly destinationMasked: string;
  readonly timeline: readonly RefundTimelineStep[];
}
