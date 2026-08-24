import { describe, expect, it } from 'vitest';

import { createIdempotencyStore, once } from '@/domain/shared/envelope';
import {
  addPaise,
  dayOffsetIST,
  demoId,
  formatDuration,
  formatINR,
  formatTimeIST,
  isDemoId,
  iso,
  known,
  mapMaybe,
  minutesBetween,
  notKnown,
  observed,
  orElse,
  paise,
  rupees,
  stalenessMinutes,
  type Maybe,
} from '@/domain/shared/primitives';

describe('money', () => {
  it('accepts integer paise', () => {
    expect(paise(254500)).toBe(254500);
  });

  it('refuses floats — the whole point of storing paise', () => {
    expect(() => paise(2545.5)).toThrow(/integer paise/);
  });

  it('refuses negative amounts', () => {
    expect(() => paise(-1)).toThrow(/negative/);
  });

  it('converts rupees without float drift', () => {
    expect(rupees(2545)).toBe(254500);
    expect(rupees(0.1)).toBe(10);
    expect(rupees(1120.35)).toBe(112035);
  });

  it('adds without leaving the integer domain', () => {
    expect(addPaise(rupees(180), rupees(20), rupees(30))).toBe(23000);
  });

  it('formats with Indian digit grouping, not Western', () => {
    // ₹2,54,500 — lakh grouping. A Western formatter would say ₹254,500.
    expect(formatINR(rupees(254500))).toContain('2,54,500');
    expect(formatINR(rupees(2545))).toContain('2,545');
  });
});

describe('time', () => {
  const depart = iso('2026-08-25T16:55:00+05:30');
  const arrive = iso('2026-08-26T08:30:00+05:30');

  it('rejects a string without an offset', () => {
    expect(() => iso('2026-08-25 16:55')).toThrow(/ISO 8601/);
    expect(() => iso('2026-08-25T16:55:00')).toThrow(/ISO 8601/);
  });

  it('renders in IST regardless of the machine timezone', () => {
    expect(formatTimeIST(depart)).toBe('16:55');
    // Same instant, written in UTC — must still display as IST.
    expect(formatTimeIST(iso('2026-08-25T11:25:00Z'))).toBe('16:55');
  });

  it('measures a journey in minutes', () => {
    expect(minutesBetween(depart, arrive)).toBe(935);
  });

  it('formats a duration the way a train row shows it', () => {
    expect(formatDuration(935)).toBe('15h 35m');
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(60)).toBe('1h 00m');
  });

  it('computes the +1 as a calendar difference, not a duration', () => {
    expect(dayOffsetIST(depart, arrive)).toBe(1);
    // A four-hour hop across midnight is still +1 day.
    expect(dayOffsetIST(iso('2026-08-25T23:00:00+05:30'), iso('2026-08-26T03:00:00+05:30'))).toBe(1);
    // A long same-day journey is not.
    expect(dayOffsetIST(iso('2026-08-25T06:00:00+05:30'), iso('2026-08-25T22:00:00+05:30'))).toBe(0);
  });
});

describe('demo ids', () => {
  it('prefixes every id so nothing looks like a real record', () => {
    expect(demoId('booking', 'rajdhani-25aug')).toBe('demo_booking_rajdhani-25aug');
    expect(isDemoId(demoId('pnr', 42))).toBe(true);
  });

  it('is derived, not random — the same input always gives the same id', () => {
    expect(demoId('train', '12951')).toBe(demoId('train', '12951'));
  });

  it('slugifies messy discriminators', () => {
    expect(demoId('station', 'Mumbai Central (BCT)')).toBe('demo_station_mumbai-central-bct');
  });

  it('refuses an empty discriminator', () => {
    expect(() => demoId('booking', '   ')).toThrow(/non-empty/);
  });
});

describe('Maybe — unknown stays unknown', () => {
  it('carries the reason we show the passenger', () => {
    const platform = notKnown('Usually announced 30–45 minutes before arrival.');
    expect(platform.known).toBe(false);
    expect(platform.reason).toMatch(/30–45/);
  });

  it('forces the unknown branch to be handled', () => {
    // Behind a function so control-flow analysis cannot pre-narrow it —
    // this is how a real screen receives a platform: as `Maybe<string>`,
    // with no idea yet which branch it holds.
    const readPlatform = (): Maybe<string> => notKnown('not announced');

    const platform = readPlatform();
    // There is no `.value` to read without narrowing first.
    const label = platform.known ? `Platform ${platform.value}` : 'Platform not confirmed yet';
    expect(label).toBe('Platform not confirmed yet');
  });

  it('maps only over a known value', () => {
    expect(mapMaybe(known(2), (n) => n * 10)).toEqual({ known: true, value: 20 });
    expect(mapMaybe(notKnown('nope'), (n: number) => n * 10)).toEqual({
      known: false,
      reason: 'nope',
    });
  });

  it('falls back explicitly, never silently', () => {
    expect(orElse(known('2'), '?')).toBe('2');
    expect(orElse(notKnown('unannounced'), '?')).toBe('?');
  });
});

describe('Observed — freshness and confidence', () => {
  const at = iso('2026-08-25T14:32:00+05:30');

  it('stamps every value as simulated', () => {
    expect(observed(7, at).source).toBe('simulated');
  });

  it('refuses a confidence level without its basis', () => {
    expect(() => observed('WL 12', at, { confidence: 'likely' })).toThrow(/basis/);
  });

  it('accepts a confidence level that states its basis', () => {
    const availability = observed('WL 12', at, {
      confidence: 'likely',
      basis: "Based on this train's last 30 days at this quota.",
    });
    expect(availability.confidence).toBe('likely');
    expect(availability.basis).toMatch(/30 days/);
  });

  it('measures staleness so a screen can decide to warn', () => {
    expect(stalenessMinutes(observed(7, at), iso('2026-08-25T14:38:00+05:30'))).toBe(6);
  });
});

describe('idempotency', () => {
  it('runs an operation once per key, however many times it is called', () => {
    const store = createIdempotencyStore<{ pnr: string }>();
    let charges = 0;

    const pay = (key: string) =>
      once(store, key, () => {
        charges += 1;
        return { pnr: '2847356829' };
      });

    const first = pay('demo_pay_a91f');
    const second = pay('demo_pay_a91f');
    const third = pay('demo_pay_a91f');

    expect(charges).toBe(1);
    expect(second).toBe(first);
    expect(third).toBe(first);
  });

  it('treats a genuinely new attempt as new', () => {
    const store = createIdempotencyStore<number>();
    let calls = 0;
    once(store, 'key-a', () => ++calls);
    once(store, 'key-b', () => ++calls);
    expect(calls).toBe(2);
  });
});
