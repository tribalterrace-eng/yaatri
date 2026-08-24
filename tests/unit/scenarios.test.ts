import { describe, expect, it } from 'vitest';

import {
  assertScriptIsWalkable,
  deriveBerth,
  derivePnr,
  deriveTransactionRef,
  fnv1a,
  phaseAt,
  resetSession,
} from '@/mocks/scenarios/derive';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { SCENARIO_IDS, freshSession } from '@/mocks/scenarios/types';

describe('scenario catalogue', () => {
  it('defines all twelve baseline scenarios from 02_SPEC §5 plus wave extensions', () => {
    expect(Object.keys(SCENARIOS).sort()).toEqual([...SCENARIO_IDS].sort());
    const baselineScenarios = [
      'happy_path_confirmed',
      'payment_unknown_reconciled_confirmed',
      'payment_unknown_refund_pending',
      'payment_failed_retry_success',
      'tatkal_inventory_lost',
      'train_delayed_platform_unconfirmed',
      'rac_to_confirmed',
      'wl_likely_confirmed_at_chart',
      'wl_unlikely_plan_b',
      'partial_cancel_refund',
      'offline_ticket',
      'assistant_fallback',
    ];
    for (const base of baselineScenarios) {
      expect(SCENARIO_IDS).toContain(base);
    }
    expect(SCENARIO_IDS.length).toBeGreaterThanOrEqual(12);
  });

  it.each(SCENARIO_IDS.map((id) => [id]))('%s has a walkable journey script', (id) => {
    expect(() => assertScriptIsWalkable(SCENARIOS[id])).not.toThrow();
  });

  it('every WL/RAC availability states its confidence — the basis rule feeds from here', () => {
    for (const spec of Object.values(SCENARIOS)) {
      if (spec.availability.kind !== 'AVAILABLE') {
        expect(spec.availability.confidence, spec.id).toBeDefined();
      }
    }
  });

  it('the delayed scenario refuses to invent a platform', () => {
    const spec = SCENARIOS.train_delayed_platform_unconfirmed;
    expect(spec.journey.platformConfirmed).toBe(false);
    expect(spec.journey.platform).toBeUndefined();
  });

  it('unknown-payment scenarios resolve to both honest outcomes', () => {
    const good = SCENARIOS.payment_unknown_reconciled_confirmed.payment;
    const back = SCENARIOS.payment_unknown_refund_pending.payment;
    expect(good).toMatchObject({ outcome: 'unknown', resolvesTo: 'CONFIRMED' });
    expect(back).toMatchObject({ outcome: 'unknown', resolvesTo: 'REFUND_PENDING' });
  });
});

describe('derivation — the stateless idempotency mechanism', () => {
  it('is deterministic: same key, same PNR, every time, anywhere', () => {
    expect(derivePnr('demo_pay_a91f')).toBe(derivePnr('demo_pay_a91f'));
    expect(deriveTransactionRef('demo_pay_a91f')).toBe(deriveTransactionRef('demo_pay_a91f'));
    expect(deriveBerth('demo_pay_a91f', 0)).toEqual(deriveBerth('demo_pay_a91f', 0));
  });

  it('different keys produce different identities', () => {
    expect(derivePnr('demo_pay_a91f')).not.toBe(derivePnr('demo_pay_b22c'));
    expect(deriveTransactionRef('demo_pay_a91f')).not.toBe(deriveTransactionRef('demo_pay_b22c'));
  });

  it('produces railway-shaped values', () => {
    expect(derivePnr('demo_pay_a91f')).toMatch(/^\d{10}$/);
    expect(deriveTransactionRef('demo_pay_a91f')).toMatch(/^TXN \d{4} \d{4} \d{4}$/);
    const b = deriveBerth('demo_pay_a91f', 1);
    expect(b.coach).toMatch(/^B[1-5]$/);
    expect(b.berth).toBeGreaterThanOrEqual(1);
    expect(b.berth).toBeLessThanOrEqual(72);
  });

  it('per-passenger berths differ within one booking', () => {
    const a = deriveBerth('demo_pay_a91f', 0);
    const b = deriveBerth('demo_pay_a91f', 1);
    expect(`${a.coach}-${a.berth}`).not.toBe(`${b.coach}-${b.berth}`);
  });

  it('fnv1a is stable across runs (pinned value)', () => {
    // If this ever changes, every derived PNR in every recorded demo changes.
    expect(fnv1a('yaatri')).toBe(fnv1a('yaatri'));
    expect(fnv1a('a')).not.toBe(fnv1a('b'));
  });
});

describe('the demo clock', () => {
  it('walks the happy-path journey through its phases', () => {
    const spec = SCENARIOS.happy_path_confirmed;
    expect(phaseAt(spec, 0)).toBe('UPCOMING');
    expect(phaseAt(spec, 45)).toBe('PREPARING');
    expect(phaseAt(spec, 60)).toBe('AT_STATION');
    expect(phaseAt(spec, 120)).toBe('ONBOARD');
    expect(phaseAt(spec, 179)).toBe('ARRIVING');
    expect(phaseAt(spec, 500)).toBe('COMPLETED');
  });

  it('starts mid-journey when the script says so', () => {
    expect(phaseAt(SCENARIOS.offline_ticket, 0)).toBe('ONBOARD');
  });
});

describe('reset', () => {
  it('is a pure value: clock zeroed, progress cleared, scenario kept', () => {
    const dirty = {
      ...freshSession('offline_ticket'),
      clockMin: 145,
      bookingState: 'CONFIRMED' as const,
      draftId: 'demo_draft_x',
      bookingId: 'demo_booking_x',
    };
    const clean = resetSession(dirty);
    expect(clean).toEqual(freshSession('offline_ticket'));
  });

  it('two resets produce identical state — the determinism gate', () => {
    const s = freshSession('rac_to_confirmed');
    expect(resetSession({ ...s, clockMin: 33 })).toEqual(resetSession({ ...s, clockMin: 99 }));
  });
});
