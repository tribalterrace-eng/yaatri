/**
 * Yaatri — shared domain primitives.
 *
 * Every other domain module builds on these four ideas:
 *   Paise      money is an integer, always
 *   IsoInstant time is a string, always, and displays in IST
 *   Maybe      unknown is a value you must handle, not a null you can forget
 *   Observed   anything time-sensitive carries its own freshness
 *
 * Nothing here imports React, Next, or a fixture.
 */

// ─────────────────────────────────────────────────────────────
// Money
// ─────────────────────────────────────────────────────────────

declare const PaiseBrand: unique symbol;

/** Integer paise. Never a float, never rupees. `254500` is ₹2,545.00 */
export type Paise = number & { readonly [PaiseBrand]: true };

export function paise(value: number): Paise {
  if (!Number.isInteger(value)) {
    throw new TypeError(`Money must be integer paise, received ${value}`);
  }
  if (value < 0) {
    throw new TypeError(`Money cannot be negative, received ${value}`);
  }
  return value as Paise;
}

export const rupees = (r: number): Paise => paise(Math.round(r * 100));

export const addPaise = (...values: Paise[]): Paise =>
  paise(values.reduce<number>((sum, v) => sum + v, 0));

export const subtractPaise = (a: Paise, b: Paise): Paise => paise(a - b);

/**
 * Display only. Domain logic never sees this string.
 * Uses the Indian grouping system — ₹2,54,500 not ₹254,500.
 */
export function formatINR(value: Paise, options?: { withPaise?: boolean }): string {
  const withPaise = options?.withPaise ?? false;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: withPaise ? 2 : 0,
    maximumFractionDigits: withPaise ? 2 : 0,
  }).format(value / 100);
}

// ─────────────────────────────────────────────────────────────
// Time
// ─────────────────────────────────────────────────────────────

declare const IsoBrand: unique symbol;

/** ISO 8601 instant, e.g. `2026-08-25T16:55:00+05:30` */
export type IsoInstant = string & { readonly [IsoBrand]: true };

const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

export function iso(value: string): IsoInstant {
  if (!ISO_RE.test(value)) {
    throw new TypeError(`Expected an ISO 8601 instant with offset, received "${value}"`);
  }
  return value as IsoInstant;
}

/** The display timezone. Always this one — never the browser's. */
export const DISPLAY_TIMEZONE = 'Asia/Kolkata' as const;

const timeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: DISPLAY_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: DISPLAY_TIMEZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

/** `16:55` — pair with tabular numerals at the call site. */
export const formatTimeIST = (at: IsoInstant): string => timeFormatter.format(new Date(at));

/** `Tue 25 Aug` */
export const formatDateIST = (at: IsoInstant): string => dateFormatter.format(new Date(at));

/** Whole minutes between two instants. Negative when `to` precedes `from`. */
export const minutesBetween = (from: IsoInstant, to: IsoInstant): number =>
  Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60_000);

/** `15h 35m` — durations are shown, never raw minutes. */
export function formatDuration(totalMinutes: number): string {
  const sign = totalMinutes < 0 ? '-' : '';
  const abs = Math.abs(totalMinutes);
  const hours = Math.floor(abs / 60);
  const minutes = abs % 60;
  return hours === 0 ? `${sign}${minutes}m` : `${sign}${hours}h ${String(minutes).padStart(2, '0')}m`;
}

/**
 * Calendar days crossed between departure and arrival, in IST.
 * This is the `+1` on an overnight train — it is a date difference,
 * not a duration, so a 4-hour journey over midnight still counts as 1.
 */
export function dayOffsetIST(departure: IsoInstant, arrival: IsoInstant): number {
  const key = (at: IsoInstant) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: DISPLAY_TIMEZONE }).format(new Date(at));
  const from = new Date(`${key(departure)}T00:00:00Z`).getTime();
  const to = new Date(`${key(arrival)}T00:00:00Z`).getTime();
  return Math.round((to - from) / 86_400_000);
}

// ─────────────────────────────────────────────────────────────
// Identifiers
// ─────────────────────────────────────────────────────────────

/**
 * Every id in this build is `demo_`-prefixed, so it is obvious in the UI,
 * in logs and in a screenshot that nothing here is a real record.
 *
 * Ids are DERIVED, never random — the scenario engine must replay
 * byte-identically, and `Math.random()` would break that. Pass a stable
 * discriminator (a fixture key, an index, a composite of both).
 */
export type DemoId<Kind extends string = string> = `demo_${Kind}_${string}`;

export function demoId<Kind extends string>(kind: Kind, discriminator: string | number): DemoId<Kind> {
  const slug = String(discriminator)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) {
    throw new TypeError(`demoId(${kind}) needs a non-empty discriminator`);
  }
  return `demo_${kind}_${slug}`;
}

export const isDemoId = (value: string): value is DemoId => value.startsWith('demo_');

// ─────────────────────────────────────────────────────────────
// Maybe — unknown stays unknown
// ─────────────────────────────────────────────────────────────

/**
 * The type that makes AGENTS.md's "never invent a platform number" rule
 * structural rather than aspirational.
 *
 * A platform is `Maybe<string>`. You cannot read `.value` without first
 * narrowing on `.known`, and the unknown branch carries the sentence we
 * show the passenger. There is no way to render a fabricated platform
 * without deliberately writing one.
 */
export type Known<T> = { readonly known: true; readonly value: T };
export type UnknownValue = { readonly known: false; readonly reason: string };
export type Maybe<T> = Known<T> | UnknownValue;

export const known = <T>(value: T): Known<T> => ({ known: true, value });

export const notKnown = (reason: string): UnknownValue => ({ known: false, reason });

export const orElse = <T>(maybe: Maybe<T>, fallback: T): T => (maybe.known ? maybe.value : fallback);

export function mapMaybe<T, U>(maybe: Maybe<T>, fn: (value: T) => U): Maybe<U> {
  return maybe.known ? known(fn(maybe.value)) : maybe;
}

// ─────────────────────────────────────────────────────────────
// Observed — freshness and confidence
// ─────────────────────────────────────────────────────────────

/**
 * Three levels, never a percentage. A number like "78% likely to confirm"
 * reads as a promise; "Likely" with a stated basis reads as a judgement.
 */
export type Confidence = 'likely' | 'uncertain' | 'unlikely';

/** Nothing in this build comes from a real system. The field exists so the UI can say so. */
export type DataSource = 'simulated';

/**
 * Every time-sensitive value in the product. Availability, live position,
 * delay, platform, refund state, waitlist confidence.
 *
 * Carrying freshness in the TYPE is what lets `<Freshness>` and
 * `<Confidence>` appear everywhere without each screen remembering to.
 */
export interface Observed<T> {
  readonly value: T;
  readonly source: DataSource;
  readonly updatedAt: IsoInstant;
  readonly confidence?: Confidence;
  /** Why we believe it — shown verbatim. A confidence without a basis is not shippable. */
  readonly basis?: string;
}

export function observed<T>(
  value: T,
  updatedAt: IsoInstant,
  extras?: { confidence?: Confidence; basis?: string },
): Observed<T> {
  if (extras?.confidence && !extras.basis) {
    throw new TypeError(
      'A confidence level must ship with its basis — see AGENTS.md, "Truthfulness".',
    );
  }
  return {
    value,
    source: 'simulated',
    updatedAt,
    ...(extras?.confidence ? { confidence: extras.confidence } : {}),
    ...(extras?.basis ? { basis: extras.basis } : {}),
  };
}

/** Age in minutes, for the "Updated 6 minutes ago" / stale-state decision. */
export const stalenessMinutes = <T>(o: Observed<T>, now: IsoInstant): number =>
  minutesBetween(o.updatedAt, now);
