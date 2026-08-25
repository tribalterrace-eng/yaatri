/**
 * Yaatri — simulated Advanced Reservation Period (ARP) capability records.
 *
 * Train-specific and quota-specific ARP exceptions are DATA, never a hardcoded
 * train number inside domain logic. Every record here is deterministic
 * prototype data: it is not a live Railway Board feed, timetable lookup, or
 * operator integration. A record only claims what its own fields state.
 */

import type { ArpRuleCode } from '@/domain/rail/arp';
import { iso, type IsoInstant } from '@/domain/shared/primitives';

export interface ArpCapabilityRecord {
  readonly ruleCode: ArpRuleCode;
  /** Days ahead of today the window extends, excluding the journey date. */
  readonly maxDays: number;
  /** Opening-day booking time, IST. */
  readonly opensAt: string;
  /** Shown inline on a date the rule excludes. Plain language, no jargon. */
  readonly shortReason: string;
  /** Freshness metadata for the record itself. */
  readonly sourceUpdatedAt: IsoInstant;
  /** Always SIMULATED in this prototype. */
  readonly source: 'SIMULATED';
}

const SOURCE_UPDATED_AT = iso('2026-08-25T00:00:00+05:30');

/** The default rule when no train or quota exception applies. */
export const STANDARD_ARP: ArpCapabilityRecord = {
  ruleCode: 'STANDARD_60_DAYS',
  maxDays: 60,
  opensAt: '08:00 IST',
  shortReason: 'Outside the standard booking window',
  sourceUpdatedAt: SOURCE_UPDATED_AT,
  source: 'SIMULATED',
};

/**
 * Quota exceptions, keyed by the quota code the search selection carries.
 * Absent key means "no exception recorded" — the standard rule applies.
 */
export const QUOTA_ARP_CAPABILITIES: Readonly<Record<string, ArpCapabilityRecord>> = {
  FT: {
    ruleCode: 'FOREIGN_TOURIST_365_DAYS',
    maxDays: 365,
    opensAt: '08:00 IST',
    shortReason: 'Outside the simulated foreign tourist quota window',
    sourceUpdatedAt: SOURCE_UPDATED_AT,
    source: 'SIMULATED',
  },
};

/**
 * Train-specific exceptions, keyed by the train number carried by this
 * prototype's own train fixtures (`src/mocks/fixtures/trains.ts`). These are
 * synthetic capability entries: they do not assert the real-world advance
 * reservation period of any actual service.
 */
export const TRAIN_ARP_CAPABILITIES: Readonly<Record<string, ArpCapabilityRecord>> = {
  // 12015 Ajmer Shatabdi — a same-day intercity service in the fixture set.
  '12015': {
    ruleCode: 'SHORT_INTERCITY_30_DAYS',
    maxDays: 30,
    opensAt: '08:00 IST',
    shortReason: "This train's simulated booking window is shorter (30 days)",
    sourceUpdatedAt: SOURCE_UPDATED_AT,
    source: 'SIMULATED',
  },
};

/**
 * Resolve the applicable capability record. Quota exception wins over a train
 * exception, because a quota window is granted to the passenger rather than
 * to the service. Returns the standard rule when nothing is recorded.
 */
export function resolveArpCapability(options?: {
  readonly trainNumber?: string;
  readonly quota?: string;
}): ArpCapabilityRecord {
  const quota = options?.quota;
  if (quota && QUOTA_ARP_CAPABILITIES[quota]) return QUOTA_ARP_CAPABILITIES[quota];

  const trainNumber = options?.trainNumber;
  if (trainNumber && TRAIN_ARP_CAPABILITIES[trainNumber]) return TRAIN_ARP_CAPABILITIES[trainNumber];

  return STANDARD_ARP;
}
