/**
 * Yaatri — the twelve deterministic scenarios (02_SPEC §5).
 *
 * Frozen data, no logic. Each is the complete script for one judge-visible
 * story: what availability shows, what the first payment does, how the journey
 * unfolds on the demo clock, and what charting decides.
 */

import type { ScenarioId, ScenarioSpec } from './types';

const BASELINE_JOURNEY = {
  phaseAtMin: [
    [0, 'UPCOMING'],
    [30, 'PREPARING'],
    [60, 'AT_STATION'],
    [90, 'ONBOARD'],
    [150, 'ARRIVING'],
    [180, 'COMPLETED'],
  ],
  delayMin: 0,
  platformConfirmed: true,
  platform: '2',
} as const satisfies ScenarioSpec['journey'];

export const SCENARIOS: Readonly<Record<ScenarioId, ScenarioSpec>> = {
  happy_path_confirmed: {
    id: 'happy_path_confirmed',
    title: 'Happy path — book, pay, travel, arrive',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: false,
    forceOffline: false,
  },

  payment_unknown_reconciled_confirmed: {
    id: 'payment_unknown_reconciled_confirmed',
    title: 'Payment unknown → reconciled → ticket exists',
    payment: { outcome: 'unknown', resolvesTo: 'CONFIRMED', reconcileAfterMin: 2 },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: false,
    forceOffline: false,
  },

  payment_unknown_refund_pending: {
    id: 'payment_unknown_refund_pending',
    title: 'Payment unknown → reconciled → money comes back',
    payment: { outcome: 'unknown', resolvesTo: 'REFUND_PENDING', reconcileAfterMin: 2 },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: false,
    forceOffline: false,
  },

  payment_failed_retry_success: {
    id: 'payment_failed_retry_success',
    title: 'Payment fails once, retry succeeds — one charge, one ticket',
    payment: { outcome: 'failed_then_success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: false,
    forceOffline: false,
  },

  tatkal_inventory_lost: {
    id: 'tatkal_inventory_lost',
    title: 'Tatkal — inventory vanishes at payment, nothing typed is lost',
    payment: { outcome: 'inventory_lost' },
    availability: { kind: 'AVAILABLE', count: 2 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: false,
    forceOffline: false,
  },

  train_delayed_platform_unconfirmed: {
    id: 'train_delayed_platform_unconfirmed',
    title: 'Delayed 47 min, platform honestly unknown',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: {
      phaseAtMin: [
        [0, 'ONBOARD'],
        [150, 'ARRIVING'],
        [200, 'COMPLETED'],
      ],
      delayMin: 47,
      platformConfirmed: false,
    },
    forceAssistantFallback: false,
    forceOffline: false,
  },

  rac_to_confirmed: {
    id: 'rac_to_confirmed',
    title: 'RAC 8 at booking, confirmed at charting',
    payment: { outcome: 'success' },
    availability: {
      kind: 'RAC',
      position: 8,
      confidence: 'likely',
    },
    journey: BASELINE_JOURNEY,
    chart: { events: [[30, 'beginPreparation'], [60, 'confirm']] },
    forceAssistantFallback: false,
    forceOffline: false,
  },

  wl_likely_confirmed_at_chart: {
    id: 'wl_likely_confirmed_at_chart',
    title: 'WL 12, likely — and the chart agrees',
    payment: { outcome: 'success' },
    availability: { kind: 'WL', position: 12, confidence: 'likely' },
    journey: BASELINE_JOURNEY,
    chart: { events: [[30, 'beginPreparation'], [60, 'confirm']] },
    forceAssistantFallback: false,
    forceOffline: false,
  },

  wl_unlikely_plan_b: {
    id: 'wl_unlikely_plan_b',
    title: 'WL 45, unlikely — Plan B carries the evening',
    payment: { outcome: 'success' },
    availability: { kind: 'WL', position: 45, confidence: 'unlikely' },
    journey: BASELINE_JOURNEY,
    chart: { events: [[30, 'beginPreparation'], [60, 'remainWaitlisted']] },
    forceAssistantFallback: false,
    forceOffline: false,
  },

  partial_cancel_refund: {
    id: 'partial_cancel_refund',
    title: 'Cancel one passenger of two — modified ticket + refund timeline',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: false,
    forceOffline: false,
  },

  offline_ticket: {
    id: 'offline_ticket',
    title: 'Airplane mode — the ticket survives, live data says so honestly',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: {
      phaseAtMin: [
        [0, 'ONBOARD'],
        [150, 'ARRIVING'],
        [180, 'COMPLETED'],
      ],
      delayMin: 12,
      platformConfirmed: false,
    },
    forceAssistantFallback: false,
    forceOffline: true,
  },

  assistant_fallback: {
    id: 'assistant_fallback',
    title: 'AI key removed — prepared questions still answer',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: true,
    forceOffline: false,
  },

  wakeup_alert_firing: {
    id: 'wakeup_alert_firing',
    title: 'Wake-up alert — alarm fires 20 min before arrival',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: {
      phaseAtMin: [
        [0, 'ONBOARD'],
        [130, 'ARRIVING'],
        [180, 'COMPLETED'],
      ],
      delayMin: 0,
      platformConfirmed: true,
      platform: '2',
    },
    forceAssistantFallback: false,
    forceOffline: false,
  },

  pnr_lookup_not_found: {
    id: 'pnr_lookup_not_found',
    title: 'PNR lookup — honest not-found for unsimulated PNR',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: false,
    forceOffline: false,
  },

  wallet_pending_transaction: {
    id: 'wallet_pending_transaction',
    title: 'Wallet — top-up pending bank verification',
    payment: { outcome: 'unknown', resolvesTo: 'CONFIRMED', reconcileAfterMin: 3 },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: false,
    forceOffline: false,
  },

  grievance_in_flight: {
    id: 'grievance_in_flight',
    title: 'Rail Madad — grievance registered and assigned to train staff',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: {
      phaseAtMin: [
        [0, 'ONBOARD'],
        [150, 'ARRIVING'],
        [180, 'COMPLETED'],
      ],
      delayMin: 15,
      platformConfirmed: true,
      platform: '3',
    },
    forceAssistantFallback: false,
    forceOffline: false,
  },

  tdr_under_review: {
    id: 'tdr_under_review',
    title: 'TDR — Ticket Deposit Receipt under review (simulated)',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: BASELINE_JOURNEY,
    forceAssistantFallback: false,
    forceOffline: false,
  },

  // The one scenario the canonical two-leg Journey Case
  // (`src/mocks/fixtures/journey-case.ts`) is bound to — see
  // `src/domain/assistant/journey-case-selector.ts`. `delayMin` and
  // `platformConfirmed` are pinned to match the case fixture exactly (38
  // minutes late into New Delhi, platform not yet confirmed) so this
  // scenario's own scenario-derived surfaces never disagree with the case.
  mumbai_delhi_dehradun_transfer: {
    id: 'mumbai_delhi_dehradun_transfer',
    title: 'Mumbai → Delhi → Dehradun — tight transfer after a 38-minute delay',
    payment: { outcome: 'success' },
    availability: { kind: 'AVAILABLE', count: 7 },
    journey: {
      phaseAtMin: [
        [0, 'PREPARING'],
        [45, 'AT_STATION'],
        [90, 'ONBOARD'],
        [210, 'ARRIVING'],
        [260, 'COMPLETED'],
      ],
      delayMin: 38,
      platformConfirmed: false,
    },
    forceAssistantFallback: false,
    forceOffline: false,
  },
};
