import { describe, expect, it } from 'vitest';
import {
  calculateDateEligibility,
  validateJourneyDate,
  addDaysToDate,
} from '@/domain/rail/arp';

describe('Advanced Reservation Period (ARP) Rules (BUILD/surfaces/plan.md)', () => {
  it('calculates standard 60 days excluding journey date from origin station', () => {
    const fixedNow = new Date('2026-08-25T10:00:00+05:30');
    const eligibility = calculateDateEligibility({ now: fixedNow, originStation: 'BCT' });

    expect(eligibility.ruleCode).toBe('STANDARD_60_DAYS');
    expect(eligibility.maxDays).toBe(60);
    expect(eligibility.minJourneyDate).toBe('2026-08-25');
    // 2026-08-25 + 60 days
    expect(eligibility.maxJourneyDate).toBe(addDaysToDate('2026-08-25', 60));
    expect(eligibility.opensAt).toBe('08:00 IST');
    expect(eligibility.originDateBasis).toContain('Calculated from train origin station');
    expect(eligibility.isOpeningDayBookableNow).toBe(true);
  });

  it('opening day is disabled before 08:00 IST and enabled after 08:00 IST', () => {
    const morningEarly = new Date('2026-08-25T07:30:00+05:30');
    const earlyEligibility = calculateDateEligibility({ now: morningEarly });
    expect(earlyEligibility.isOpeningDayBookableNow).toBe(false);
    expect(earlyEligibility.maxJourneyDate).toBe(addDaysToDate('2026-08-25', 59));

    const openingDate = addDaysToDate('2026-08-25', 60);
    const earlyValidation = validateJourneyDate(openingDate, earlyEligibility, { now: morningEarly });
    expect(earlyValidation.allowed).toBe(false);
    expect(earlyValidation.reason).toContain('Opens at 08:00 IST');

    const morningLate = new Date('2026-08-25T08:15:00+05:30');
    const lateEligibility = calculateDateEligibility({ now: morningLate });
    expect(lateEligibility.isOpeningDayBookableNow).toBe(true);
    expect(lateEligibility.maxJourneyDate).toBe(openingDate);

    const lateValidation = validateJourneyDate(openingDate, lateEligibility, { now: morningLate });
    expect(lateValidation.allowed).toBe(true);
  });

  it('refines to 30 days for short intercity day trains (from a simulated capability record)', () => {
    const fixedNow = new Date('2026-08-25T10:00:00+05:30');
    const eligibility = calculateDateEligibility({
      now: fixedNow,
      trainNumber: '12015',
    });

    expect(eligibility.ruleCode).toBe('SHORT_INTERCITY_30_DAYS');
    expect(eligibility.maxDays).toBe(30);
    expect(eligibility.maxJourneyDate).toBe(addDaysToDate('2026-08-25', 30));

    const day45 = addDaysToDate('2026-08-25', 45);
    const validation = validateJourneyDate(day45, eligibility, { now: fixedNow });
    expect(validation.allowed).toBe(false);
    expect(validation.reason).toContain("This train's simulated booking window is shorter (30 days)");
  });

  it('refines to 365 days for Foreign Tourist (FT) quota', () => {
    const fixedNow = new Date('2026-08-25T10:00:00+05:30');
    const eligibility = calculateDateEligibility({
      now: fixedNow,
      quota: 'FT',
    });

    expect(eligibility.ruleCode).toBe('FOREIGN_TOURIST_365_DAYS');
    expect(eligibility.maxDays).toBe(365);
    expect(eligibility.maxJourneyDate).toBe(addDaysToDate('2026-08-25', 365));
  });

  it('rejects past dates with clear inline reason', () => {
    const fixedNow = new Date('2026-08-25T10:00:00+05:30');
    const eligibility = calculateDateEligibility({ now: fixedNow });
    const pastDate = '2026-08-20';
    const validation = validateJourneyDate(pastDate, eligibility, { now: fixedNow });

    expect(validation.allowed).toBe(false);
    expect(validation.reason).toBe('Past dates cannot be booked');
  });
});
