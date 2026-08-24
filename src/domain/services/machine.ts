/**
 * Yaatri — service requests.
 *
 * One machine and one card for ten services: food, berth cleaning, drinking
 * water, linen, temperature, porter, wheelchair, elderly assistance, medical, security.
 *
 * This is the cheapest high-value decision in the build. Adding a service is a
 * fixture entry, not a new component and not a new state machine — which is
 * also the product argument: the passenger never picks a department, because
 * the journey already knows their train, coach, berth and phase.
 */

import { defineMachine } from '../shared/machine';

export type ServiceKind =
  | 'food'
  | 'cleaning'
  | 'water'
  | 'linen'
  | 'blanket'
  | 'pillow'
  | 'toilet'
  | 'temperature'
  | 'porter'
  | 'wheelchair'
  | 'elderly-assistance'
  | 'medical'
  | 'security'
  | 'women-safety';

export type ServiceState = 'REQUESTED' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type ServiceEvent = 'assign' | 'begin' | 'complete' | 'cancel';

export const serviceMachine = defineMachine<ServiceState, ServiceEvent>('service', 'REQUESTED', {
  REQUESTED: {
    assign: 'ASSIGNED',
    cancel: 'CANCELLED',
  },
  ASSIGNED: {
    begin: 'IN_PROGRESS',
    cancel: 'CANCELLED',
  },
  IN_PROGRESS: {
    complete: 'COMPLETED',
    // Once staff are working, the passenger can no longer cancel —
    // a cancel affordance here would be a lie.
  },
  COMPLETED: {},
  CANCELLED: {},
});

/**
 * Services that must never be quietly dropped or auto-cancelled, and that
 * bypass any ordering cutoff. A medical, security, or women's safety request
 * is not a convenience feature.
 */
export const URGENT_SERVICES: readonly ServiceKind[] = ['medical', 'security', 'women-safety'];

export const isUrgent = (kind: ServiceKind): boolean => URGENT_SERVICES.includes(kind);

/**
 * Food is the only service bound to a station and a cutoff — it is delivered
 * at an upcoming halt, so it stops being orderable before arrival. Every other
 * service happens where the passenger already is.
 */
export const isStationBound = (kind: ServiceKind): boolean => kind === 'food';

export const isServiceOpen = (state: ServiceState): boolean =>
  state !== 'COMPLETED' && state !== 'CANCELLED';
