/**
 * Yaatri — the single source of truth for "which Journey Case is on screen".
 *
 * Home, Journey Control, Journey Space and Services must never disagree about
 * the passenger's route, PNR, seat, delay or transfer. Before this selector
 * existed each surface reached for its own source: Home rendered the seeded
 * scenario train while Journey Control rendered the canonical two-leg ledger,
 * so one product showed a single-leg Rajdhani and the next showed Mumbai →
 * Delhi → Dehradun.
 *
 * The rule enforced here: a Journey Case is returned ONLY for the scenario it
 * actually belongs to. Any other active journey resolves to UNAVAILABLE, which
 * surfaces render as an honest empty state. A case is never borrowed to
 * decorate an unrelated journey.
 */

import type { JourneyCase } from './journey-case';
import { DEMO_JOURNEY_CASE } from '@/mocks/fixtures/journey-case';
import type { ScenarioId } from '@/mocks/scenarios/types';

/**
 * The one scenario the canonical two-leg ledger describes. The scenario engine
 * models a single seeded train, so the multi-leg case is bound to its own
 * deterministic scenario rather than overlaid onto an unrelated one.
 */
export const CANONICAL_JOURNEY_CASE_SCENARIO = 'mumbai_delhi_dehradun_transfer';

export type JourneyCaseResolution =
  /** No active journey at all. */
  | { readonly kind: 'NONE' }
  /** This scenario owns this case. */
  | { readonly kind: 'CASE'; readonly case: JourneyCase }
  /** A journey is active, but no Journey Case describes it. */
  | { readonly kind: 'UNAVAILABLE'; readonly scenarioId: ScenarioId; readonly reason: string };

/**
 * Resolve the Journey Case for the current session. This is the only sanctioned
 * way any surface obtains a case; importing `DEMO_JOURNEY_CASE` directly in a
 * component reintroduces the defect this module exists to prevent.
 */
export function resolveJourneyCase(input: {
  readonly scenarioId: ScenarioId;
  readonly journeyActive: boolean;
}): JourneyCaseResolution {
  if (!input.journeyActive) {
    return { kind: 'NONE' };
  }

  if (input.scenarioId === CANONICAL_JOURNEY_CASE_SCENARIO) {
    return { kind: 'CASE', case: DEMO_JOURNEY_CASE };
  }

  return {
    kind: 'UNAVAILABLE',
    scenarioId: input.scenarioId,
    reason: 'Journey Control case unavailable for this scenario.',
  };
}

/**
 * Display-ready facts shared by every case-bearing surface, so no component
 * re-derives them from the fixture and drifts. A field is `null` when the case
 * genuinely does not know it; callers render an explicit unknown, never a guess.
 */
export interface JourneyCaseView {
  readonly caseId: string;
  readonly routeLabel: string;
  readonly simulated: boolean;
  /** Null when the case carries no PNR. */
  readonly pnr: string | null;
  /** Coach/berth from the first leg that declares them. Null when unknown. */
  readonly coach: string | null;
  readonly berth: number | null;
  /** Combined "CNF · coach D2 · berth 31" style label, or null when unknown. */
  readonly seatLabel: string | null;
  readonly firstLegDelayMin: number | null;
  readonly revisedTransferWindowMin: number | null;
  readonly transferStation: string | null;
  readonly transferConfidenceLabel: string;
  readonly attention: JourneyCase['attention'];
  readonly updatedAt: string;
  readonly source: string;
  readonly originalPlanSummary: string;
  readonly impact: string | null;
}

/**
 * Project a case into the facts surfaces display. Unknown stays null here so a
 * caller cannot accidentally render a placeholder as a fact.
 */
export function journeyCaseView(journeyCase: JourneyCase): JourneyCaseView {
  const firstLeg = journeyCase.legs[0] ?? null;
  const transfer = journeyCase.transfers[0] ?? null;

  const coach = firstLeg?.coach.value ?? null;
  const berth = firstLeg?.berth.value ?? null;
  const seatLabel = coach !== null && berth !== null ? `CNF · coach ${coach} · berth ${berth}` : null;

  return {
    caseId: journeyCase.id,
    routeLabel: journeyCase.label,
    simulated: journeyCase.simulated,
    pnr: journeyCase.pnr.value,
    coach,
    berth,
    seatLabel,
    firstLegDelayMin: firstLeg?.delayMin.value ?? null,
    revisedTransferWindowMin: transfer?.revisedWindowMin.value ?? null,
    transferStation: transfer?.station ?? null,
    transferConfidenceLabel: transfer?.revisedWindowMin.confidence ?? 'UNKNOWN',
    attention: journeyCase.attention,
    updatedAt: journeyCase.updatedAt,
    source: journeyCase.pnr.source,
    originalPlanSummary: journeyCase.originalPlanSummary,
    impact: journeyCase.disruption?.impact ?? null,
  };
}
