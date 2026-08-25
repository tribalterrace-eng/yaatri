/**
 * The single food-ordering gate for Journey Space, Food and the assistant.
 * A named outlet, cutoff or cart may only be exposed after this resolver says
 * the journey has every required fact. Unknown is an answer, never a fallback
 * provider or a partially enabled order flow.
 */

import type { JourneyPhase } from '@/domain/journey/machine';
import type { FoodOutlet } from '@/domain/food/types';
import type { StopCall } from '@/domain/journey/types';
import { FOOD_OUTLETS } from '@/mocks/fixtures/food';

export type FoodEligibilityCode =
  | 'CASE_CAPABILITY_UNKNOWN'
  | 'TICKET_REQUIRED'
  | 'SEAT_REQUIRED'
  | 'OFFLINE'
  | 'PHASE_UNAVAILABLE'
  | 'STOP_UNKNOWN'
  | 'CUTOFF_UNKNOWN'
  | 'CUTOFF_PASSED'
  | 'OUTLET_UNAVAILABLE'
  | 'ELIGIBLE';

export interface FoodEligibilityInput {
  readonly hasJourneyCase: boolean;
  readonly hasConfirmedTicket: boolean;
  readonly hasConfirmedSeat: boolean;
  readonly offline: boolean;
  readonly phase: JourneyPhase;
  readonly nextStop: StopCall | null;
  readonly cutoffMin: number | null;
}

export interface FoodEligibility {
  readonly code: FoodEligibilityCode;
  readonly eligible: boolean;
  readonly nextStop: StopCall | null;
  readonly cutoffMin: number | null;
  readonly outlet: FoodOutlet | null;
}

export function resolveFoodEligibility(input: FoodEligibilityInput): FoodEligibility {
  const base = {
    nextStop: input.nextStop,
    cutoffMin: input.cutoffMin,
    outlet: null,
  } as const;

  // The case ledger is deliberately more restrictive than the generic demo
  // snapshot. It has no food capability record, so its generic next-stop
  // fixture must never be used to manufacture a menu or outlet.
  if (input.hasJourneyCase) return { ...base, code: 'CASE_CAPABILITY_UNKNOWN', eligible: false };
  if (!input.hasConfirmedTicket) return { ...base, code: 'TICKET_REQUIRED', eligible: false };
  if (!input.hasConfirmedSeat) return { ...base, code: 'SEAT_REQUIRED', eligible: false };
  if (input.offline) return { ...base, code: 'OFFLINE', eligible: false };
  if (input.phase !== 'ONBOARD') return { ...base, code: 'PHASE_UNAVAILABLE', eligible: false };
  if (!input.nextStop) return { ...base, code: 'STOP_UNKNOWN', eligible: false };
  if (input.cutoffMin === null) return { ...base, code: 'CUTOFF_UNKNOWN', eligible: false };
  if (input.cutoffMin <= 0) return { ...base, code: 'CUTOFF_PASSED', eligible: false };

  const outlet = FOOD_OUTLETS.find((candidate) => candidate.stationCode === input.nextStop?.stationCode) ?? null;
  if (!outlet) return { ...base, code: 'OUTLET_UNAVAILABLE', eligible: false };

  return { code: 'ELIGIBLE', eligible: true, nextStop: input.nextStop, cutoffMin: input.cutoffMin, outlet };
}
