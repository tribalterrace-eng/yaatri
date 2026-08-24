/**
 * Yaatri — bus domain types (C4).
 *
 * Models last-mile bus connections from railway stations.
 */

import type { StationCode } from '../rail/types';
import type { DemoId, IsoInstant, Paise } from '../shared/primitives';

export type BusType = 'seater' | 'sleeper' | 'ac_seater' | 'ac_sleeper' | 'volvo';

export interface BusConnection {
  readonly id: DemoId<'bus'>;
  readonly operatorName: string;
  readonly busType: BusType;
  readonly pickupStationCode: StationCode;
  readonly pickupPoint: string;
  readonly dropPoint: string;
  readonly destinationCity: string;
  readonly departsAt: IsoInstant;
  readonly arrivesAt: IsoInstant;
  readonly durationMin: number;
  readonly availableSeats: number;
  readonly fareP: Paise;
}
