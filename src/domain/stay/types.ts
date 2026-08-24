/**
 * Yaatri — stay domain types (C3).
 *
 * Models retiring rooms, executive lounges, and station-adjacent stays.
 */

import type { StationCode } from '../rail/types';
import type { DemoId, Paise } from '../shared/primitives';

export type StayKind = 'retiring_room' | 'dormitory' | 'lounge' | 'hotel';

export interface StayAmenity {
  readonly id: string;
  readonly name: string;
  readonly iconName: string;
}

export interface StayOption {
  readonly id: DemoId<'stay'>;
  readonly name: string;
  readonly kind: StayKind;
  readonly stationCode: StationCode;
  readonly distanceMeters: number;
  readonly rating: number;
  readonly pricePerSlotP: Paise;
  readonly slotDurationHours: number;
  readonly availableSlots: number;
  readonly amenities: readonly StayAmenity[];
}

export interface StayBooking {
  readonly id: DemoId<'stay_booking'>;
  readonly stayId: DemoId<'stay'>;
  readonly pnr: string;
  readonly checkIn: string;
  readonly slotHours: number;
  readonly totalPaidP: Paise;
  readonly state: 'CONFIRMED' | 'CHECKED_IN' | 'COMPLETED' | 'CANCELLED';
}
