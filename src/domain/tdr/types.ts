/**
 * Yaatri — TDR (Ticket Deposit Receipt) domain types (C5).
 *
 * Models passenger TDR filing, reason categorization, review lifecycles, and refund calculation.
 */

import type { DemoId, IsoInstant, Paise } from '../shared/primitives';

export const TDR_REASONS = [
  'train_cancelled',
  'train_delayed_over_3hrs',
  'ac_failure',
  'passenger_not_travelled',
  'wrong_coach_allocated',
  'other',
] as const;

export type TdrReason = (typeof TDR_REASONS)[number];

export const TDR_REASON_LABELS: Record<TdrReason, string> = {
  train_cancelled: 'Train Cancelled by Railways',
  train_delayed_over_3hrs: 'Train Delayed > 3 Hours (Passenger Not Travelled)',
  ac_failure: 'AC Failure / Deficiency in AC Coach',
  passenger_not_travelled: 'Passenger Did Not Travel (Chart Prepared)',
  wrong_coach_allocated: 'Lower Class Allocated / Seat Not Allotted',
  other: 'Other Operational Disruption',
};

export type TdrStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'REFUNDED';

export interface TdrTimelineEvent {
  readonly at: IsoInstant;
  readonly message: string;
  readonly by: string;
}

export interface TdrRecord {
  readonly id: DemoId<'tdr'>;
  readonly pnr: string;
  readonly trainNumber: string;
  readonly reason: TdrReason;
  readonly description?: string;
  readonly status: TdrStatus;
  readonly filedAt: IsoInstant;
  readonly estimatedRefundP: Paise;
  readonly timeline: readonly TdrTimelineEvent[];
}
