/**
 * Yaatri — service requests: one shape for nine services.
 *
 * The product argument in a type: the request already knows the train, coach,
 * berth and phase, because the journey is the context. The passenger picks a
 * need, never a department.
 */

import type { DemoId, IsoInstant } from '../shared/primitives';
import type { ServiceKind, ServiceState } from './machine';

export interface ServiceRequest {
  readonly id: DemoId<'service'>;
  readonly idempotencyKey: string;
  readonly kind: ServiceKind;
  readonly state: ServiceState;
  /** Context attached automatically — never asked of the passenger. */
  readonly journeyId: DemoId<'journey'>;
  readonly pnr: string;
  readonly coach: string;
  readonly berth: number;
  readonly requestedAt: IsoInstant;
  /** "Staff arriving in about 8 minutes" — advisory, always approximate. */
  readonly etaMin: number | null;
}
