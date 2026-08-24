/**
 * Yaatri — food domain.
 *
 * Food is the one station-bound service: delivered at an upcoming halt, with a
 * real cutoff. Item images map to the 12 WebP assets already in /assets —
 * prices live here in paise, never baked into an image.
 */

import type { StationCode } from '../rail/types';
import type { DemoId, IsoInstant, Paise } from '../shared/primitives';
import type { ServiceState } from '../services/machine';

export const FOOD_CATEGORIES = ['main', 'breakfast', 'snacks', 'beverages', 'desserts'] as const;
export type FoodCategory = (typeof FOOD_CATEGORIES)[number];

export interface FoodItem {
  readonly id: DemoId<'food'>;
  readonly name: string;
  readonly category: FoodCategory;
  readonly veg: boolean;
  readonly priceP: Paise;
  /** Filename in the food asset pack — "veg-thali.webp". */
  readonly image: string;
}

export interface FoodOutlet {
  readonly id: DemoId<'outlet'>;
  readonly name: string;
  readonly stationCode: StationCode;
  readonly items: readonly DemoId<'food'>[];
  readonly rating: number;
}

/** A stop where delivery is still possible, with its live countdown. */
export interface EligibleStop {
  readonly stationCode: StationCode;
  readonly stationName: string;
  readonly eta: IsoInstant;
  readonly cutoffMin: number;
  readonly outlets: readonly FoodOutlet[];
}

export interface FoodOrderLine {
  readonly itemId: DemoId<'food'>;
  readonly quantity: number;
  readonly unitPriceP: Paise;
}

export interface FoodOrder {
  readonly id: DemoId<'order'>;
  readonly idempotencyKey: string;
  readonly journeyId: DemoId<'journey'>;
  readonly deliveryStation: StationCode;
  readonly outletId: DemoId<'outlet'>;
  readonly lines: readonly FoodOrderLine[];
  readonly totalP: Paise;
  /** Rides the shared service machine: REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED. */
  readonly state: ServiceState;
  readonly placedAt: IsoInstant;
}
