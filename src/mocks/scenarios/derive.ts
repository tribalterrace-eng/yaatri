/**
 * Yaatri — deterministic derivation.
 *
 * The stateless-server design (04_ENGINEERING §6) in code: outcomes are pure
 * functions of the idempotency key. No store, no randomness, no instance
 * affinity — the same key produces the same PNR on any machine, forever.
 * That is what makes "do not pay again" structural: a duplicate request
 * cannot create a second anything, because there is nothing new to create.
 */

import { journeyMachine, type JourneyPhase } from '../../domain/journey/machine';
import { chartMachine } from '../../domain/resolve/machine';
import type { DemoSession, ScenarioSpec } from './types';

/** FNV-1a, 32-bit. Not cryptographic — deterministic spread is all we need. */
export function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** N decimal digits derived from a key — stable, uniform enough for display. */
function digits(key: string, count: number): string {
  let out = '';
  let round = 0;
  while (out.length < count) {
    out += String(fnv1a(`${key}#${round}`)).padStart(10, '0');
    round += 1;
  }
  return out.slice(0, count);
}

/** 10-digit PNR, railway-shaped, derived from the payment idempotency key. */
export const derivePnr = (idempotencyKey: string): string => digits(`pnr:${idempotencyKey}`, 10);

/** "TXN 8419 2274 0031" — the copyable reference on the recovery screen. */
export function deriveTransactionRef(idempotencyKey: string): string {
  const d = digits(`txn:${idempotencyKey}`, 12);
  return `TXN ${d.slice(0, 4)} ${d.slice(4, 8)} ${d.slice(8, 12)}`;
}

/** Coach+berth for a CNF passenger — derived per passenger index, stable. */
export function deriveBerth(idempotencyKey: string, passengerIndex: number): {
  coach: string;
  berth: number;
  berthType: 'Lower' | 'Middle' | 'Upper' | 'Side Lower' | 'Side Upper';
} {
  const h = fnv1a(`berth:${idempotencyKey}:${passengerIndex}`);
  const coach = `B${(h % 5) + 1}`;
  const berth = (h % 72) + 1;
  const types = ['Lower', 'Middle', 'Upper', 'Side Lower', 'Side Upper'] as const;
  return { coach, berth, berthType: types[h % types.length] };
}

/**
 * The journey phase at the session's demo clock — a lookup into the scenario
 * script, validated against the journey machine so a script cannot describe
 * an impossible progression.
 */
export function phaseAt(spec: ScenarioSpec, clockMin: number): JourneyPhase {
  const script = spec.journey.phaseAtMin;
  let current: JourneyPhase = script[0][1];
  for (const [minute, phase] of script) {
    if (clockMin >= minute) current = phase;
    else break;
  }
  return current;
}

/** Script sanity — called by tests for every scenario, not trusted by review. */
export function assertScriptIsWalkable(spec: ScenarioSpec): void {
  const script = spec.journey.phaseAtMin;
  for (let i = 1; i < script.length; i++) {
    const [prevMin] = script[i - 1];
    const [min] = script[i];
    if (min <= prevMin) {
      throw new Error(`${spec.id}: phase minutes must ascend (${prevMin} → ${min})`);
    }
  }
  // Every consecutive pair must be reachable in the journey machine.
  for (let i = 1; i < script.length; i++) {
    const from = script[i - 1][1];
    const to = script[i][1];
    if (!journeyMachine.reachableFrom(from).has(to)) {
      throw new Error(`${spec.id}: journey cannot go ${from} → ${to}`);
    }
  }

  if (!spec.chart) return;
  const onboardAt = script.find(([, phase]) => phase === 'ONBOARD')?.[0];
  let chartState = chartMachine.initial;
  let previousChartMinute = -1;
  for (const [minute, event] of spec.chart.events) {
    if (minute <= previousChartMinute) {
      throw new Error(`${spec.id}: chart event minutes must ascend (${previousChartMinute} → ${minute})`);
    }
    if (onboardAt !== undefined && minute >= onboardAt) {
      throw new Error(`${spec.id}: chart event at ${minute} must occur before ONBOARD at ${onboardAt}`);
    }
    chartState = chartMachine.next(chartState, event);
    previousChartMinute = minute;
  }
}

/** Reset, as a pure value: a fresh session IS the reset. Nothing else to clear. */
export function resetSession(session: DemoSession): DemoSession {
  return {
    scenarioId: session.scenarioId,
    clockMin: 0,
    bookingState: null,
    draftId: null,
    bookingId: null,
  };
}
