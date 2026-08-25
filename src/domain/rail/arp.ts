/**
 * Yaatri — Advanced Reservation Period (ARP) domain rules.
 *
 * Authority: IRCTC / Railway Board circular effective 2024-11-01.
 * Standard ARP: 60 days excluding the journey date.
 * Booking opens at 08:00:00 IST on opening day.
 * Eligibility is calculated from the train's originating station date, not boarding station.
 */

import { resolveArpCapability } from '@/mocks/fixtures/arp-capabilities';

import { DISPLAY_TIMEZONE, type IsoInstant } from '../shared/primitives';

export type ArpRuleCode =
  | 'STANDARD_60_DAYS'
  | 'SHORT_INTERCITY_30_DAYS'
  | 'FOREIGN_TOURIST_365_DAYS'
  | 'SPECIAL_EXCEPTION';

export interface DateEligibility {
  readonly minJourneyDate: string; // YYYY-MM-DD
  readonly maxJourneyDate: string; // YYYY-MM-DD
  readonly opensAt: string; // e.g. "08:00 IST"
  readonly originDateBasis: string; // Context string explaining calculation origin
  readonly ruleCode: ArpRuleCode;
  readonly sourceUpdatedAt: IsoInstant;
  readonly isOpeningDayBookableNow: boolean;
  readonly maxDays: number;
  /** Provenance of the resolved window. Always SIMULATED in this prototype. */
  readonly capabilitySource: 'SIMULATED';
  /** Plain-language reason shown inline on an out-of-window date. */
  readonly outOfWindowReason: string;
}

export interface DateValidationResult {
  readonly allowed: boolean;
  readonly reason?: string;
}

/**
 * Gets current IST date string "YYYY-MM-DD" and current hour/min in IST.
 */
export function getCurrentIstTime(nowInput?: Date): {
  readonly dateStr: string;
  readonly hours: number;
  readonly minutes: number;
  readonly isAfter0800: boolean;
} {
  const now = nowInput ?? new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: DISPLAY_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const getPart = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const dateStr = `${getPart('year')}-${getPart('month')}-${getPart('day')}`;
  const hours = parseInt(getPart('hour'), 10);
  const minutes = parseInt(getPart('minute'), 10);
  const isAfter0800 = hours > 8 || (hours === 8 && minutes >= 0);

  return { dateStr, hours, minutes, isAfter0800 };
}

/**
 * Helper to add days to a YYYY-MM-DD string in IST timezone.
 */
export function addDaysToDate(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Calculate date eligibility for a given rule and train/quota context.
 *
 * Train- and quota-specific windows are never hardcoded here: they are
 * resolved from an explicit typed simulated capability record. When no record
 * exists for the train or quota, the standard rule applies.
 */
export function calculateDateEligibility(options?: {
  readonly ruleCode?: ArpRuleCode;
  readonly trainNumber?: string;
  readonly quota?: string;
  readonly now?: Date;
  readonly originStation?: string;
}): DateEligibility {
  const capability = resolveArpCapability({
    trainNumber: options?.trainNumber,
    quota: options?.quota,
  });

  // An explicit caller-supplied ruleCode only narrows presentation; the
  // capability record still owns the window length it is paired with.
  const ruleCode: ArpRuleCode = options?.ruleCode ?? capability.ruleCode;
  const maxDays = capability.maxDays;

  const { dateStr: today, isAfter0800 } = getCurrentIstTime(options?.now);
  const minJourneyDate = today;

  // Standard rule: `maxDays` excluding the journey date.
  // Before 08:00 IST the opening day is not yet open, so the window is one day shorter.
  const nominalMaxDate = addDaysToDate(today, maxDays);
  const activeMaxDate = isAfter0800 ? nominalMaxDate : addDaysToDate(today, maxDays - 1);

  const originStation = options?.originStation ? ` from ${options.originStation}` : '';

  return {
    minJourneyDate,
    maxJourneyDate: activeMaxDate,
    opensAt: capability.opensAt,
    originDateBasis: `Calculated from train origin station departure date${originStation}, not individual boarding station.`,
    ruleCode,
    sourceUpdatedAt: capability.sourceUpdatedAt,
    isOpeningDayBookableNow: isAfter0800,
    maxDays,
    capabilitySource: capability.source,
    outOfWindowReason: capability.shortReason,
  };
}

/**
 * Validate a candidate journey date against current eligibility.
 */
export function validateJourneyDate(
  candidateDate: string,
  eligibility: DateEligibility,
  options?: { readonly now?: Date }
): DateValidationResult {
  const { dateStr: today, isAfter0800 } = getCurrentIstTime(options?.now);

  if (candidateDate < today) {
    return { allowed: false, reason: 'Past dates cannot be booked' };
  }

  const openingDate = addDaysToDate(today, eligibility.maxDays);

  if (candidateDate === openingDate && !isAfter0800) {
    return {
      allowed: false,
      reason: `Opens at ${eligibility.opensAt} today for ${candidateDate}`,
    };
  }

  if (candidateDate > eligibility.maxJourneyDate) {
    if (eligibility.ruleCode === 'STANDARD_60_DAYS') {
      return {
        allowed: false,
        reason: `Outside booking window (Bookable through ${eligibility.maxJourneyDate})`,
      };
    }
    return { allowed: false, reason: eligibility.outOfWindowReason };
  }

  return { allowed: true };
}
