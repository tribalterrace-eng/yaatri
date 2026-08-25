import { describe, expect, it } from 'vitest';

import { resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import { resolveFoodEligibility } from '@/lib/food-eligibility';
import { resolveServiceEligibility } from '@/lib/service-eligibility';
import { capabilityFor } from '@/mocks/fixtures/service-capabilities';
import { freshSession } from '@/mocks/scenarios/types';
import { getDemoFrontendState } from '@/lib/demo-view-models';

function onboardFoodInput() {
  const frontend = getDemoFrontendState({ ...freshSession('happy_path_confirmed'), clockMin: 90 });
  if (frontend.kind !== 'ready') throw new Error('expected ready scenario');
  const seat = frontend.ticket.kind === 'available' ? frontend.ticket.value.passengers[0]?.status : null;
  return {
    hasJourneyCase: false,
    hasConfirmedTicket: frontend.ticket.kind === 'available',
    hasConfirmedSeat: Boolean(seat && (seat.kind === 'CNF' || seat.kind === 'RAC')),
    offline: frontend.activeJourney.offline,
    phase: frontend.activeJourney.snapshot.phase,
    nextStop: frontend.activeJourney.snapshot.nextStop.value,
    cutoffMin: frontend.activeJourney.snapshot.foodCutoffMin,
  } as const;
}

describe('shared eligibility resolvers', () => {
  it('does not permit food when any evidence-bearing eligibility fact is absent', () => {
    expect(resolveFoodEligibility({ ...onboardFoodInput(), hasJourneyCase: true })).toMatchObject({
      eligible: false,
      code: 'CASE_CAPABILITY_UNKNOWN',
    });
    expect(resolveFoodEligibility({ ...onboardFoodInput(), offline: true })).toMatchObject({
      eligible: false,
      code: 'OFFLINE',
    });
    expect(resolveFoodEligibility({ ...onboardFoodInput(), cutoffMin: null })).toMatchObject({
      eligible: false,
      code: 'CUTOFF_UNKNOWN',
    });
  });

  it('only permits the explicit canonical PREPARING porter exception for an unknown capability', () => {
    const porter = capabilityFor('porter');
    if (!porter) throw new Error('missing porter capability');
    const resolution = resolveJourneyCase({ scenarioId: 'mumbai_delhi_dehradun_transfer', journeyActive: true });
    const journeyCase = resolution.kind === 'CASE' ? resolution.case : null;

    expect(resolveServiceEligibility({ capability: porter, phase: 'PREPARING', journeyCase })).toEqual({
      eligible: true,
      code: 'CANONICAL_PORTER_SUPPORTED',
    });
    expect(resolveServiceEligibility({ capability: porter, phase: 'PREPARING', journeyCase: null })).toEqual({
      eligible: false,
      code: 'CAPABILITY_UNKNOWN',
    });
  });
});
