/**
 * Yaatri — journey domain: the live snapshot behind Journey Space.
 *
 * The two honesty rules of the product are enforced by shape here:
 *
 *   platform is `Maybe<string>` — you cannot render a platform number
 *   without first handling "not confirmed yet".
 *
 *   everything live is `Observed` — freshness renders because the data
 *   cannot arrive without a timestamp.
 */

import type { StationCode } from '../rail/types';
import type { DemoId, IsoInstant, Maybe, Observed } from '../shared/primitives';
import type { JourneyPhase } from './machine';

export interface StopCall {
  readonly stationCode: StationCode;
  readonly stationName: string;
  readonly scheduled: IsoInstant;
  readonly expected: IsoInstant;
  readonly passed: boolean;
  readonly isNext: boolean;
}

export interface PlatformInfo {
  /** unknown carries the sentence we show: "Usually announced 30–45 minutes before arrival." */
  readonly platform: Maybe<string>;
  /** Only meaningful when known — "Usually correct for this train". */
  readonly note?: string;
}

export interface JourneySnapshot {
  readonly journeyId: DemoId<'journey'>;
  readonly bookingId: DemoId<'booking'>;
  readonly phase: JourneyPhase;
  readonly delayMin: Observed<number>;
  readonly nextStop: Observed<StopCall | null>;
  readonly nextPlatform: Observed<PlatformInfo>;
  readonly route: readonly StopCall[];
  /** Minutes left to order food to the next eligible stop; null when none. */
  readonly foodCutoffMin: number | null;
}
