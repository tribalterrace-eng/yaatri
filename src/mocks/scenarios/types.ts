/**
 * Yaatri — scenario engine types.
 *
 * A scenario is a named, frozen set of overrides applied on read. The demo
 * session (scenario id + demo clock + progress ids) lives in the BROWSER and
 * rides along on requests — the server stays a pure function (04_ENGINEERING §8).
 *
 * The demo clock is minutes-since-scenario-start. Nothing in here reads
 * wall-clock time; the judge's second run must equal their first.
 */

import type { BookingState } from '../../domain/booking/machine';
import type { JourneyPhase } from '../../domain/journey/machine';
import type { ChartEvent } from '../../domain/resolve/machine';
import type { Confidence } from '../../domain/shared/primitives';

export const SCENARIO_IDS = [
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
  'wakeup_alert_firing',
  'pnr_lookup_not_found',
  'wallet_pending_transaction',
  'grievance_in_flight',
  'tdr_under_review',
  'mumbai_delhi_dehradun_transfer',
] as const;

export type ScenarioId = (typeof SCENARIO_IDS)[number];

/** What the first payment attempt does in this scenario. */
export type PaymentScript =
  | { readonly outcome: 'success' }
  | { readonly outcome: 'failed_then_success' }
  | {
      readonly outcome: 'unknown';
      readonly resolvesTo: 'CONFIRMED' | 'REFUND_PENDING';
      /** Demo-clock minutes from payment until reconciliation resolves. */
      readonly reconcileAfterMin: number;
    }
  | { readonly outcome: 'inventory_lost' };

/** Availability the seeded train shows before booking. */
export type SeedAvailability =
  | { readonly kind: 'AVAILABLE'; readonly count: number }
  | { readonly kind: 'RAC'; readonly position: number; readonly confidence: Confidence }
  | { readonly kind: 'WL'; readonly position: number; readonly confidence: Confidence };

export interface JourneyScript {
  /** Demo-clock minute at which each phase begins. Must be ascending. */
  readonly phaseAtMin: ReadonlyArray<readonly [minute: number, phase: JourneyPhase]>;
  readonly delayMin: number;
  /** false = "Platform not confirmed yet" — the honesty moment. */
  readonly platformConfirmed: boolean;
  readonly platform?: string;
}

/** Chart transitions on the same deterministic demo clock as the journey. */
export interface ChartScript {
  /** Ordered chart-machine events. Every event must occur before ONBOARD. */
  readonly events: ReadonlyArray<readonly [minute: number, event: ChartEvent]>;
}

export interface ScenarioSpec {
  readonly id: ScenarioId;
  /** Shown in /__demo so a human can pick without reading code. */
  readonly title: string;
  readonly payment: PaymentScript;
  readonly availability: SeedAvailability;
  readonly journey: JourneyScript;
  /** Chart progression for RAC/WL scenarios; absent = chart is irrelevant. */
  readonly chart?: ChartScript;
  /** Force the deterministic assistant matcher even with a key present. */
  readonly forceAssistantFallback: boolean;
  /** Simulate no network for live data — the offline ticket moment. */
  readonly forceOffline: boolean;
}

/**
 * The whole demo session — the ONLY mutable state in the system, and it lives
 * client-side (persisted Zustand). `reset` replaces it with `freshSession()`.
 */
export interface DemoSession {
  readonly scenarioId: ScenarioId;
  /** Minutes since scenario start. Demo controls advance it; nothing else does. */
  readonly clockMin: number;
  /** Booking progress the judge has made, if any. */
  readonly bookingState: BookingState | null;
  readonly draftId: string | null;
  readonly bookingId: string | null;
}

export const freshSession = (scenarioId: ScenarioId = 'happy_path_confirmed'): DemoSession => ({
  scenarioId,
  clockMin: 0,
  bookingState: null,
  draftId: null,
  bookingId: null,
});
