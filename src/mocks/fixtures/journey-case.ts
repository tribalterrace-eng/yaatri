/**
 * Yaatri — the canonical synthetic Journey Case.
 *
 * This is the ledger described in `BUILD/demo-case.md`, expressed as typed
 * data. Every identifier, time, state and outcome here is deterministic
 * prototype data. It is not a PNR record, timetable, booking, station map,
 * provider response or operator integration.
 *
 * Where the ledger says a field is UNKNOWN, the value here is genuinely
 * `null` with `confidence: 'UNKNOWN'` — not a placeholder that some component
 * can quietly render as fact.
 */

import {
  evidenced,
  type JourneyCase,
  type JourneyLeg,
  type PlanB,
  type TransferNode,
} from '@/domain/assistant/journey-case';
import { iso } from '@/domain/shared/primitives';

const AT = iso('2026-08-25T09:32:00+05:30');

const LEG_1: JourneyLeg = {
  id: 'demo_train_mum_del_101',
  trainNumber: '10101',
  trainName: 'Mumbai — New Delhi Express',
  fromStation: 'Mumbai Central',
  toStation: 'New Delhi',
  plannedDeparture: '16:35',
  plannedArrival: '10:10',
  observedArrival: evidenced('10:48', 'UNCERTAIN', AT, [
    'Observed time is scenario-derived, not a live feed.',
  ]),
  delayMin: evidenced(38, 'UNCERTAIN', AT, ['Delay may change before arrival.']),
  state: 'DELAYED',
  platform: evidenced(null, 'UNKNOWN', AT, ['Platform is not published in this prototype.']),
  coach: evidenced('D2', 'SIMULATED', AT, []),
  berth: evidenced(31, 'SIMULATED', AT, []),
};

const LEG_2: JourneyLeg = {
  id: 'demo_train_del_ddn_204',
  trainNumber: '20204',
  trainName: 'New Delhi — Dehradun Express',
  fromStation: 'New Delhi',
  toStation: 'Dehradun',
  plannedDeparture: '11:00',
  plannedArrival: '17:20',
  observedArrival: evidenced(null, 'UNKNOWN', AT, ['No observed time for this leg yet.']),
  delayMin: evidenced(null, 'UNKNOWN', AT, []),
  state: 'AFFECTED',
  platform: evidenced(null, 'UNKNOWN', AT, ['Platform is not published in this prototype.']),
  coach: evidenced(null, 'UNKNOWN', AT, [
    'Seat continuation is unknown until a native comparison record says otherwise.',
  ]),
  berth: evidenced(null, 'UNKNOWN', AT, []),
};

const TRANSFER: TransferNode = {
  id: 'demo_transfer_ndls_01',
  station: 'New Delhi',
  kind: 'SELF_TRANSFER',
  plannedWindowMin: 50,
  revisedWindowMin: evidenced(12, 'UNCERTAIN', AT, [
    'Derived from the simulated delay, not from a live arrival.',
  ]),
  walkingMin: evidenced(null, 'UNKNOWN', AT, [
    'Walking duration between platforms is not known in this prototype.',
  ]),
  stepFreeRoute: evidenced(null, 'UNKNOWN', AT, [
    'No lift or step-free route information is available for this transfer.',
  ]),
};

const PLAN_B: PlanB = {
  id: 'demo_plan_b_transfer_01',
  title: 'Compare a later Dehradun connection',
  summary:
    'Opens a native comparison of later second-leg options, so a tight 12-minute transfer is not the only choice. Nothing about your current plan changes until you confirm in that screen.',
  tradeOffs: [
    'A later connection means a later arrival in Dehradun.',
    'Your current second-leg seat is not held while you compare.',
  ],
  unresolved: [
    'Availability and fare are Unknown — no inventory is connected.',
    'Whether a ticket change is permitted is Unknown.',
    'Consequence for the linked return journey is Not assessed yet.',
  ],
  evidence: evidenced(
    'Prepared from the simulated first-leg delay of 38 minutes and the planned 50-minute transfer window.',
    'SIMULATED',
    AT,
    ['This proposal cannot check real availability, fare, or ticket-change eligibility.']
  ),
  proposal: {
    id: 'demo_action_compare_01',
    label: 'Compare safe options',
    tier: 1,
    target: { kind: 'NATIVE_ROUTE', intent: 'compare' },
    requiresConfirmation: false,
    rationale: 'Opens native comparison. It does not change either leg.',
  },
};

export const DEMO_JOURNEY_CASE: JourneyCase = {
  id: 'demo_case_mumbai_delhi_dehradun_01',
  label: 'Mumbai → Delhi → Dehradun',
  simulated: true,
  passengerRef: 'demo_passenger_meera_01',
  pnr: evidenced('demo_pnr_MDD_48271', 'SIMULATED', AT, [
    'A demo-only reference. It is not a lookup key and resolves to nothing.',
  ]),
  attention: 'DISRUPTED',
  legs: [LEG_1, LEG_2],
  transfers: [TRANSFER],
  linkedReturn: {
    id: 'demo_return_ddn_mum_01',
    fromStation: 'Dehradun',
    toStation: 'Mumbai',
    // No outbound change has been selected, so impact is genuinely unassessed.
    impact: 'NOT_ASSESSED',
    note: 'No outbound change has been selected, so the effect on your return has not been assessed. It is not being changed.',
  },
  disruption: {
    impact: 'Your Delhi transfer may be tight. The remaining transfer window is 12 minutes in this simulated case.',
    observedChange: evidenced(
      'First leg running about 38 minutes late into New Delhi.',
      'UNCERTAIN',
      AT,
      ['Scenario-derived. Not a live running-status observation.']
    ),
    affectedLegId: LEG_1.id,
    affectedTransferId: TRANSFER.id,
  },
  planB: PLAN_B,
  originalPlanSummary:
    'Mumbai Central 16:35 → New Delhi 10:10, then New Delhi 11:00 → Dehradun 17:20, with a planned 50-minute self-transfer at New Delhi.',
  declaredPreferences: [
    'Reduced walking and a step-free transfer where possible.',
    'Luggage help before boarding and at final arrival.',
    'Hindi or Hinglish is welcome.',
  ],
  updatedAt: AT,
};
