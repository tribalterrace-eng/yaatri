/**
 * Yaatri — rail domain: stations, trains, availability, fares.
 *
 * These types feed the comparison surface — the most-looked-at screen in the
 * product. Note what is NOT here: no display strings. "You can board. Your
 * final berth may change." is i18n copy keyed by `AvailabilityBand['kind']`,
 * never data stored on the entity.
 */

import type { DemoId, IsoInstant, Observed, Paise } from '../shared/primitives';

// ─────────────────────────────────────────────────────────────
// Stations
// ─────────────────────────────────────────────────────────────

/** Real railway station code — NDLS, BCT, PUNE. Uppercase, 2–5 letters. */
export type StationCode = string;

export interface Station {
  readonly id: DemoId<'station'>;
  readonly code: StationCode;
  readonly name: string;
  /** For Devanagari display and Hinglish autocomplete matching. */
  readonly nameHi: string;
  readonly city: string;
}

// ─────────────────────────────────────────────────────────────
// Trains
// ─────────────────────────────────────────────────────────────

export const TRAIN_CLASSES = ['SL', '3A', '2A', '1A', 'CC', 'EC'] as const;
export type TrainClass = (typeof TRAIN_CLASSES)[number];

export const QUOTAS = ['GN', 'TQ', 'LD', 'SS', 'FT'] as const;
/** General · Tatkal · Ladies · Senior citizen · Foreign Tourist */
export type Quota = (typeof QUOTAS)[number];

export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type RunDay = (typeof DAYS)[number];

export interface TrainStop {
  readonly stationCode: StationCode;
  /** Minutes after the origin departure — schedule shape, not wall-clock. */
  readonly arrivalOffsetMin: number | null; // null at origin
  readonly departureOffsetMin: number | null; // null at terminus
  readonly haltMin: number;
  readonly distanceKm: number;
  /** Can food be delivered at this halt? Cutoffs derive from this + halt length. */
  readonly foodDelivery: boolean;
}

export interface Train {
  readonly id: DemoId<'train'>;
  /** Real 5-digit number — 12951. Descriptive, not an endorsement claim. */
  readonly number: string;
  readonly name: string;
  readonly runsOn: readonly RunDay[];
  /** Origin departure time as "HH:mm" IST — combined with a date to get an instant. */
  readonly departsAt: string;
  readonly classes: readonly TrainClass[];
  readonly stops: readonly TrainStop[];
}

// ─────────────────────────────────────────────────────────────
// Search
// ─────────────────────────────────────────────────────────────

export type TripType = 'one-way' | 'return' | 'multi-city';

export interface SearchLeg {
  readonly from: StationCode;
  readonly to: StationCode;
  readonly date: string;
}

/**
 * The passenger's search, preserved across navigation, login, retry, payment
 * failure and inventory loss. AGENTS.md: correct data survives everything.
 */
export interface SearchSelection {
  readonly from: StationCode;
  readonly to: StationCode;
  /** Journey date as "YYYY-MM-DD" in IST. */
  readonly date: string;
  readonly trainClass: TrainClass;
  readonly quota: Quota;
  readonly passengers: number;
  readonly tripType?: TripType;
  readonly returnDate?: string | null;
  readonly legs?: readonly SearchLeg[];
}

// ─────────────────────────────────────────────────────────────
// Availability — the status grammar's data source
// ─────────────────────────────────────────────────────────────

/**
 * Code + count, never a sentence. The UI derives the sentence (StatusExplained)
 * and the shape+colour (03_DESIGN §1) from `kind`.
 */
export type AvailabilityBand =
  | { readonly kind: 'AVAILABLE'; readonly count: number }
  | { readonly kind: 'RAC'; readonly position: number }
  | { readonly kind: 'WL'; readonly position: number }
  | { readonly kind: 'GNWL'; readonly position: number }
  | { readonly kind: 'NOT_AVAILABLE' };

/**
 * Availability is time-sensitive, so it only ever travels wrapped in
 * `Observed` — freshness and (for waitlists) confidence ride along.
 * `Observed.confidence` cannot exist without `basis`; primitives.ts throws.
 */
export type Availability = Observed<AvailabilityBand>;

// ─────────────────────────────────────────────────────────────
// Fares
// ─────────────────────────────────────────────────────────────

export interface FareBreakdown {
  readonly baseFareP: Paise;
  readonly reservationFeeP: Paise;
  readonly superfastFeeP: Paise;
  readonly gstP: Paise;
  /** Tatkal premium — zero for GN quota. */
  readonly tatkalFeeP: Paise;
  readonly totalP: Paise;
}

export interface FareQuote {
  readonly id: DemoId<'quote'>;
  readonly selection: SearchSelection;
  readonly trainId: DemoId<'train'>;
  readonly perPassenger: FareBreakdown;
  readonly totalP: Paise;
  /** Quotes expire; an expired quote drops the booking back to DRAFT. */
  readonly expiresAt: IsoInstant;
}

/** One row on the comparison screen — everything a decision needs at 360px. */
export interface TrainSearchResult {
  readonly train: Train;
  readonly departure: IsoInstant;
  readonly arrival: IsoInstant;
  readonly durationMin: number;
  readonly availability: Availability;
  readonly farePerPassenger: Paise;
}
