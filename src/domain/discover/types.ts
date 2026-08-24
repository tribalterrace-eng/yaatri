/**
 * Yaatri — discover & tourism domain types (C1, C2).
 *
 * Models destinations, tourism packages, station highlights, and saved places.
 */

import type { StationCode } from '../rail/types';
import type { DemoId } from '../shared/primitives';

export type SavedPlaceKind = 'station' | 'attraction' | 'city' | 'package';

export interface SavedPlace {
  readonly id: string;
  readonly kind: SavedPlaceKind;
  readonly title: string;
  readonly subtitle?: string;
  readonly stationCode?: StationCode;
  readonly savedAt: string;
}

export interface DestinationAttraction {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly nearestStation: StationCode;
  readonly distanceKm: number;
  readonly category: 'heritage' | 'nature' | 'spiritual' | 'food' | 'market';
  readonly imageUrl?: string;
}

export interface TourismPackage {
  readonly id: DemoId<'package'>;
  readonly title: string;
  readonly durationDays: number;
  readonly originStation: StationCode;
  readonly destinationStation: StationCode;
  readonly includesHotel: boolean;
  readonly includesMeals: boolean;
  readonly startingFareP: number;
}
