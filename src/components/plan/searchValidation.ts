/**
 * Yaatri — Plan-page glue over the ARP domain contract (Part 1).
 *
 * This file owns NO booking rules of its own: every date judgement is
 * delegated to `calculateDateEligibility` / `validateJourneyDate` in
 * `@/domain/rail/arp`, which is the single source of truth for the ARP
 * contract (see that file's header). What lives here is Plan-page-specific
 * orchestration — resolving a whole `SearchSelection`/return-date/leg-list
 * against that contract — shared between `plan/page.tsx` and the plan
 * components so every entry point (initial load, recent-search restore,
 * form submit, train/quota refinement) agrees on the same answer.
 */

import {
  calculateDateEligibility,
  validateJourneyDate,
  type DateEligibility,
} from '@/domain/rail/arp';
import type { Quota, SearchLeg, SearchSelection } from '@/domain/rail/types';

export interface DateFieldValidation {
  readonly allowed: boolean;
  readonly reason: string | null;
  readonly eligibility: DateEligibility;
}

/**
 * Validate a single journey date (the outbound/departure leg, or a
 * multi-city leg) against the ARP window for its origin station, quota and
 * — when known — the selected train.
 */
export function validateDepartureDate(options: {
  readonly date: string;
  readonly originStation: string;
  readonly quota: Quota | string;
  readonly trainNumber?: string;
  readonly now?: Date;
}): DateFieldValidation {
  const eligibility = calculateDateEligibility({
    originStation: options.originStation,
    quota: options.quota,
    trainNumber: options.trainNumber,
    now: options.now,
  });
  const validation = validateJourneyDate(options.date, eligibility, { now: options.now });
  return { allowed: validation.allowed, reason: validation.reason ?? null, eligibility };
}

/**
 * Validate a return date: it must fall strictly after the departure date
 * (Part 1 §7) AND inside its own ARP window, calculated from the return
 * leg's origin — the outbound journey's destination station.
 */
export function validateReturnDate(options: {
  readonly returnDate: string;
  readonly departureDate: string;
  readonly originStation: string;
  readonly quota: Quota | string;
  readonly now?: Date;
}): DateFieldValidation {
  const eligibility = calculateDateEligibility({
    originStation: options.originStation,
    quota: options.quota,
    now: options.now,
  });

  if (options.returnDate <= options.departureDate) {
    return {
      allowed: false,
      reason: 'Return date must be after the departure date',
      eligibility,
    };
  }

  const validation = validateJourneyDate(options.returnDate, eligibility, { now: options.now });
  return { allowed: validation.allowed, reason: validation.reason ?? null, eligibility };
}

export interface LegValidationResult {
  readonly allowed: boolean;
  /** One entry per leg — null when that leg is valid. */
  readonly reasons: readonly (string | null)[];
  readonly firstInvalidIndex: number | null;
}

/**
 * Multi-city legs must each sit inside their own ARP window (each leg
 * originates from a different station, so each gets its own eligibility
 * calculation) AND stay chronologically ordered — Part 1 §7.
 */
export function validateLegs(legs: readonly SearchLeg[], quota: Quota | string, now?: Date): LegValidationResult {
  const reasons: (string | null)[] = [];
  let firstInvalidIndex: number | null = null;

  legs.forEach((leg, index) => {
    if (!leg.from.trim() || !leg.to.trim()) {
      reasons.push('Origin and destination are required for this leg');
      if (firstInvalidIndex === null) firstInvalidIndex = index;
      return;
    }

    const base = validateDepartureDate({ date: leg.date, originStation: leg.from, quota, now });
    let allowed = base.allowed;
    let reason = base.reason;

    if (allowed && index > 0 && leg.date < legs[index - 1].date) {
      allowed = false;
      reason = `Must be on or after leg ${index}'s date (${legs[index - 1].date})`;
    }

    reasons.push(allowed ? null : reason);
    if (!allowed && firstInvalidIndex === null) firstInvalidIndex = index;
  });

  return { allowed: firstInvalidIndex === null, reasons, firstInvalidIndex };
}

export interface ResolvedSelection {
  readonly selection: SearchSelection;
  readonly wasCorrected: boolean;
  readonly reason: string | null;
}

/**
 * Entry-point guard for a `SearchSelection` that may have been read straight
 * from persisted storage or a recent-search shortcut, so its date may have
 * expired since it was saved (Part 1 §2/§3/§7). Only the date is ever
 * touched — origin, destination, class, quota, passenger count and any
 * multi-city legs are preserved verbatim.
 */
export function resolveSafeSearchSelection(selection: SearchSelection, now?: Date): ResolvedSelection {
  const result = validateDepartureDate({
    date: selection.date,
    originStation: selection.from,
    quota: selection.quota,
    now,
  });

  if (result.allowed) {
    return { selection, wasCorrected: false, reason: null };
  }

  return {
    selection: { ...selection, date: result.eligibility.minJourneyDate },
    wasCorrected: true,
    reason: result.reason,
  };
}
