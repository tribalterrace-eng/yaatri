import type { JourneyCase } from '@/domain/assistant/journey-case';
import type { JourneyPhase } from '@/domain/journey/machine';
import type { ServiceCapabilityRecord } from '@/mocks/fixtures/service-capabilities';

export type ServiceEligibilityCode =
  | 'PHASE_UNAVAILABLE'
  | 'CAPABILITY_UNAVAILABLE'
  | 'CAPABILITY_UNKNOWN'
  | 'CANONICAL_PORTER_SUPPORTED'
  | 'ELIGIBLE';

export interface ServiceEligibility {
  readonly eligible: boolean;
  readonly code: ServiceEligibilityCode;
}

/**
 * A capability marked unknown is deliberately not requestable. The one
 * exception is the explicit porter fixture in the canonical Journey Case:
 * its case brief authorizes a locally recorded PREPARING-phase porter request
 * while keeping price, meeting point, ETA and provider unknown.
 */
export function resolveServiceEligibility(input: {
  readonly capability: ServiceCapabilityRecord;
  readonly phase: JourneyPhase;
  readonly journeyCase: JourneyCase | null;
}): ServiceEligibility {
  const { capability, phase, journeyCase } = input;

  if (!capability.phases.includes(phase)) return { eligible: false, code: 'PHASE_UNAVAILABLE' };

  if (
    capability.kind === 'porter' &&
    journeyCase?.id === 'demo_case_mumbai_delhi_dehradun_01' &&
    phase === 'PREPARING'
  ) {
    return { eligible: true, code: 'CANONICAL_PORTER_SUPPORTED' };
  }

  if (capability.availability.kind === 'available') return { eligible: true, code: 'ELIGIBLE' };
  if (capability.availability.kind === 'unavailable') return { eligible: false, code: 'CAPABILITY_UNAVAILABLE' };
  return { eligible: false, code: 'CAPABILITY_UNKNOWN' };
}
