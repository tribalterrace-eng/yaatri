/**
 * Yaatri — journey phase machine.
 *
 * The ticket is not the end of the experience; it becomes the Journey Space,
 * and the Journey Space changes shape as the journey moves. This machine is
 * what "changes shape" means — Home, the ticket and the services surface all
 * read the phase to decide what to show.
 *
 * Phase advances from the scenario clock, never from wall-clock time, so a
 * judge's second run matches their first.
 */

import { defineMachine } from '../shared/machine';

export type JourneyPhase =
  | 'UPCOMING'
  | 'PREPARING'
  | 'AT_STATION'
  | 'ONBOARD'
  | 'ARRIVING'
  | 'COMPLETED'
  | 'CANCELLED';

export type JourneyEvent = 'prepare' | 'reachStation' | 'board' | 'approach' | 'complete' | 'cancel';

export const journeyMachine = defineMachine<JourneyPhase, JourneyEvent>('journey', 'UPCOMING', {
  UPCOMING: {
    prepare: 'PREPARING',
    cancel: 'CANCELLED',
  },
  PREPARING: {
    reachStation: 'AT_STATION',
    cancel: 'CANCELLED',
  },
  AT_STATION: {
    board: 'ONBOARD',
    // Cancellation is still possible right up to departure, and the refund
    // rules differ sharply at this point — the resolve domain handles that.
    cancel: 'CANCELLED',
  },
  ONBOARD: {
    approach: 'ARRIVING',
  },
  ARRIVING: {
    complete: 'COMPLETED',
  },
  COMPLETED: {},
  CANCELLED: {},
});

/** Phases where onboard services (food, cleaning, water, assistance) apply. */
export const SERVICEABLE_PHASES: readonly JourneyPhase[] = ['AT_STATION', 'ONBOARD'];

export const isServiceable = (phase: JourneyPhase): boolean =>
  SERVICEABLE_PHASES.includes(phase);

/** Phases where live position, delay and platform are meaningful to show. */
export const isLive = (phase: JourneyPhase): boolean =>
  phase === 'PREPARING' || phase === 'AT_STATION' || phase === 'ONBOARD' || phase === 'ARRIVING';

/** The journey is over, one way or another. Home stops leading with it. */
export const isFinished = (phase: JourneyPhase): boolean =>
  phase === 'COMPLETED' || phase === 'CANCELLED';
