/**
 * Yaatri — the Journey Case.
 *
 * One passenger-owned, evidence-bearing object that carries a trip's legs,
 * transfers, known and unknown facts, proposals and decisions across planning,
 * station, onboard, disruption and return moments.
 *
 * The boundary is in the types:
 *   - every consequential fact is an `Evidenced<T>`, so source, freshness,
 *     confidence and limitation travel with it and cannot be dropped in
 *     presentation;
 *   - `Confidence` includes UNKNOWN as a first-class value, so "we do not know"
 *     is representable and never has to be rendered as a guess;
 *   - an `ActionProposal` has a CLOSED target — a native route kind or a
 *     read-only panel. There is no URL field and no tool-name field, so
 *     assistant prose cannot navigate anywhere the UI does not already own.
 */

import type { IntentKind } from './types';
import type { IsoInstant } from '../shared/primitives';

/** Where a value came from. The prototype may only ever emit SIMULATED or USER. */
export type EvidenceSource = 'SIMULATED' | 'PROVIDER' | 'USER';

/** How much the case actually knows. UNKNOWN is a valid, final answer. */
export type Confidence = 'KNOWN' | 'UNCERTAIN' | 'UNKNOWN' | 'SIMULATED';

/**
 * A fact plus the reasons to trust it or not. Nothing consequential is
 * rendered from a bare value.
 */
export interface Evidenced<T> {
  readonly value: T;
  readonly source: EvidenceSource;
  readonly updatedAt: IsoInstant;
  readonly confidence: Confidence;
  /** What this fact cannot tell you. Rendered verbatim; never summarised away. */
  readonly limitations: readonly string[];
}

export function evidenced<T>(
  value: T,
  confidence: Confidence,
  updatedAt: IsoInstant,
  limitations: readonly string[] = [],
  source: EvidenceSource = 'SIMULATED'
): Evidenced<T> {
  return { value, source, updatedAt, confidence, limitations };
}

/** A value the case does not have. Distinct from a value that is merely stale. */
export const UNKNOWN_TEXT = 'Unknown';

export type LegState = 'ON_TIME' | 'DELAYED' | 'AFFECTED' | 'UNKNOWN';

export interface JourneyLeg {
  readonly id: string;
  readonly trainNumber: string;
  readonly trainName: string;
  readonly fromStation: string;
  readonly toStation: string;
  readonly plannedDeparture: string;
  readonly plannedArrival: string;
  /** Observed only where the scenario supplies one. */
  readonly observedArrival: Evidenced<string | null>;
  readonly delayMin: Evidenced<number | null>;
  readonly state: LegState;
  /** Platform is famously unknown until late. It stays unknown here. */
  readonly platform: Evidenced<string | null>;
  readonly coach: Evidenced<string | null>;
  readonly berth: Evidenced<number | null>;
}

export type TransferKind = 'SELF_TRANSFER' | 'PROTECTED' | 'UNKNOWN';

export interface TransferNode {
  readonly id: string;
  readonly station: string;
  readonly kind: TransferKind;
  /** Buffer as planned, before any observed change. */
  readonly plannedWindowMin: number;
  /** Buffer after the observed change. */
  readonly revisedWindowMin: Evidenced<number | null>;
  /** Walking duration, lift/step-free route, connection protection. */
  readonly walkingMin: Evidenced<number | null>;
  readonly stepFreeRoute: Evidenced<boolean | null>;
}

export type AttentionState =
  | 'NORMAL'
  | 'NEEDS_ATTENTION'
  | 'DISRUPTED'
  | 'STATION_HANDOFF'
  | 'ONBOARD'
  | 'RECOVERY_PENDING'
  | 'COMPLETED';

/** Return legs are never silently changed. "Not assessed yet" is the default. */
export type ReturnImpact = 'NOT_ASSESSED' | 'NEEDS_REVIEW' | 'NO_KNOWN_IMPACT';

export interface LinkedReturn {
  readonly id: string;
  readonly fromStation: string;
  readonly toStation: string;
  readonly impact: ReturnImpact;
  readonly note: string;
}

/**
 * The authority tier of an action. Tier 3 can never be completed by the
 * assistant — the type carries the rule so a reviewer can check it statically.
 */
export type ActionTier = 0 | 1 | 2 | 3;

/**
 * A closed action target. There is deliberately no `url` and no `toolName`:
 * the assistant selects a KIND, and the client maps kind → route. Assistant
 * text can never reach a destination the UI does not already own.
 */
export type ActionTarget =
  | { readonly kind: 'NATIVE_ROUTE'; readonly intent: IntentKind }
  | { readonly kind: 'READ_ONLY_PANEL'; readonly panel: 'evidence' | 'original-plan' | 'decisions' };

export interface ActionProposal {
  readonly id: string;
  readonly label: string;
  readonly tier: ActionTier;
  readonly target: ActionTarget;
  /** Tier 2 and above must be confirmed in native UI, never in prose. */
  readonly requiresConfirmation: boolean;
  /** Why this helps, in one plain sentence. */
  readonly rationale: string;
}

/** A reversible alternative. Accepting it never mutates the original plan. */
export interface PlanB {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  /** What the passenger gives up. Stated before they choose, never after. */
  readonly tradeOffs: readonly string[];
  /** Conditions the prototype genuinely cannot resolve. */
  readonly unresolved: readonly string[];
  readonly evidence: Evidenced<string>;
  readonly proposal: ActionProposal;
}

export type DecisionOutcome = 'SHOWN' | 'ACCEPTED' | 'DECLINED';

export interface DecisionRecord {
  readonly id: string;
  readonly at: IsoInstant;
  readonly what: string;
  readonly outcome: DecisionOutcome;
}

export interface DisruptionSummary {
  /** What changed, in the passenger's terms — impact first, cause second. */
  readonly impact: string;
  readonly observedChange: Evidenced<string>;
  readonly affectedLegId: string;
  readonly affectedTransferId: string | null;
}

export interface JourneyCase {
  readonly id: string;
  readonly label: string;
  /** Always true in this prototype. Rendered on every consequential card. */
  readonly simulated: boolean;
  readonly passengerRef: string;
  readonly pnr: Evidenced<string | null>;
  readonly attention: AttentionState;
  readonly legs: readonly JourneyLeg[];
  readonly transfers: readonly TransferNode[];
  readonly linkedReturn: LinkedReturn | null;
  readonly disruption: DisruptionSummary | null;
  readonly planB: PlanB | null;
  /** The itinerary as originally planned. Always retained and inspectable. */
  readonly originalPlanSummary: string;
  readonly declaredPreferences: readonly string[];
  readonly updatedAt: IsoInstant;
}

/** The five governed capabilities. Boundaries, not personas. */
export const CAPABILITY_IDS = ['planner', 'keeper', 'guardian', 'guide', 'concierge'] as const;
export type CapabilityId = (typeof CAPABILITY_IDS)[number];

export interface GovernedCapability {
  readonly id: CapabilityId;
  readonly label: string;
  /** The bounded job. One sentence. */
  readonly may: string;
  /** The boundary. This is the half that makes it a capability, not a persona. */
  readonly mustNot: string;
  /** The highest tier this capability may ever reach. */
  readonly maxTier: ActionTier;
}

export const GOVERNED_CAPABILITIES: readonly GovernedCapability[] = [
  {
    id: 'planner',
    label: 'Journey Planner',
    may: 'Explains itinerary choices and prepares a native comparison.',
    mustNot: 'Cannot invent inventory, fares, or connection protection.',
    maxTier: 1,
  },
  {
    id: 'keeper',
    label: 'Context Keeper',
    may: 'Summarises ticket evidence, prior choices and case limitations.',
    mustNot: 'Cannot assert verified identity or a live booking change.',
    maxTier: 0,
  },
  {
    id: 'guardian',
    label: 'Disruption Guardian',
    may: 'Explains the affected leg and offers a reversible Plan B.',
    mustNot: 'Cannot rebook, cancel, refund, or suppress uncertainty.',
    maxTier: 1,
  },
  {
    id: 'guide',
    label: 'Station & Accessibility Guide',
    may: 'Prepares known platform, coach, berth and transfer context.',
    mustNot: 'Cannot claim a route or station is accessible without evidence.',
    maxTier: 1,
  },
  {
    id: 'concierge',
    label: 'Onboard & Resolution Concierge',
    may: 'Opens the correct request or recovery surface with context prefilled.',
    mustNot: 'Cannot submit a protected request or promise fulfilment.',
    maxTier: 2,
  },
];

/**
 * Map a closed intent kind to a route. The ONLY way the assistant reaches a
 * destination. An unmappable intent yields null and the button is not rendered.
 */
export function routeForIntent(
  intent: IntentKind,
  ids: { readonly journeyId?: string | null; readonly draftId?: string | null }
): string | null {
  switch (intent) {
    case 'food':
      return ids.journeyId ? `/journey/${ids.journeyId}/food` : null;
    case 'live':
    case 'ticket':
      return ids.journeyId ? `/journey/${ids.journeyId}` : null;
    case 'service':
      return ids.journeyId ? `/journey/${ids.journeyId}/services` : null;
    case 'refund':
      return ids.journeyId ? `/journey/${ids.journeyId}/refund` : null;
    case 'recovery':
      return ids.draftId ? `/book/${ids.draftId}/recovery` : null;
    case 'compare':
      return '/plan/results';
    default:
      return null;
  }
}

/** Presentation label for a confidence level. Never colour alone. */
export const CONFIDENCE_LABEL: Readonly<Record<Confidence, string>> = {
  KNOWN: 'Known',
  UNCERTAIN: 'Uncertain',
  UNKNOWN: 'Unknown',
  SIMULATED: 'Simulated',
};
