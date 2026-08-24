/**
 * Deterministic rail read service. This is the only non-mock module permitted
 * to read the frozen rail fixtures; routes and screens consume its domain data.
 */

import { STATIONS } from '../../mocks/fixtures/stations';
import { TRAINS } from '../../mocks/fixtures/trains';
import { fnv1a } from '../../mocks/scenarios/derive';
import { SCENARIOS } from '../../mocks/scenarios/scenarios';
import type { DemoSession } from '../../mocks/scenarios/types';
import type { QuoteRequest, SearchRequest } from '../shared/requests';
import { demoId, observed, paise, type IsoInstant } from '../shared/primitives';
import type {
  Availability,
  AvailabilityBand,
  FareBreakdown,
  FareQuote,
  Station,
  Train,
  TrainSearchResult,
} from './types';

const SCENARIO_EPOCH = '2026-08-24T14:30:00+05:30';
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const WAITLIST_BASIS = "Based on this train's last 30 days at this quota. Simulated.";

const RATE_PER_KM_P = {
  SL: 65,
  '3A': 220,
  '2A': 320,
  '1A': 500,
  CC: 150,
  EC: 260,
} as const;

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

export function clockInstant(session: Pick<DemoSession, 'clockMin'>, additionalMinutes = 0): IsoInstant {
  const milliseconds = new Date(SCENARIO_EPOCH).getTime() + (session.clockMin + additionalMinutes) * MINUTE_MS;
  return formatIst(milliseconds);
}

function formatIst(milliseconds: number): IsoInstant {
  const local = new Date(milliseconds + IST_OFFSET_MS).toISOString().replace('Z', '+05:30');
  return local as IsoInstant;
}

/** Gregorian weekday, derived from the requested YYYY-MM-DD date without a wall clock. */
function weekdayFor(date: string): (typeof WEEKDAYS)[number] {
  const [year, month, day] = date.split('-').map(Number);
  const shiftedYear = month < 3 ? year - 1 : year;
  const shiftedMonth = month < 3 ? month + 12 : month;
  const weekday =
    (day + Math.floor((13 * (shiftedMonth + 1)) / 5) + shiftedYear + Math.floor(shiftedYear / 4) -
      Math.floor(shiftedYear / 100) +
      Math.floor(shiftedYear / 400)) %
    7;
  // Zeller's congruence: 0 Saturday, 1 Sunday ... 6 Friday.
  return WEEKDAYS[(weekday + 6) % 7];
}

function instantOnJourneyDate(date: string, departsAt: string, offsetMin: number): IsoInstant {
  const base = new Date(`${date}T${departsAt}:00+05:30`).getTime();
  return formatIst(base + offsetMin * MINUTE_MS);
}

function findStops(train: Train, from: string, to: string) {
  const fromIndex = train.stops.findIndex((stop) => stop.stationCode === from);
  const toIndex = train.stops.findIndex((stop) => stop.stationCode === to);
  if (fromIndex < 0 || toIndex <= fromIndex) return undefined;
  const fromStop = train.stops[fromIndex];
  const toStop = train.stops[toIndex];
  if (fromStop.departureOffsetMin === null || toStop.arrivalOffsetMin === null) return undefined;
  return { fromStop, toStop };
}

function confidenceFor(hash: number): 'likely' | 'uncertain' | 'unlikely' {
  return (['likely', 'uncertain', 'unlikely'] as const)[hash % 3];
}

function availabilityForFirst(session: DemoSession): Availability {
  const seeded = SCENARIOS[session.scenarioId].availability;
  const updatedAt = clockInstant(session);
  if (seeded.kind === 'AVAILABLE') return observed({ kind: 'AVAILABLE', count: seeded.count }, updatedAt);
  return observed(
    seeded.kind === 'RAC'
      ? { kind: 'RAC', position: seeded.position }
      : { kind: 'WL', position: seeded.position },
    updatedAt,
    { confidence: seeded.confidence, basis: WAITLIST_BASIS },
  );
}

function availabilityForOther(train: Train, req: SearchRequest, session: DemoSession): Availability {
  const hash = fnv1a(`${train.number}${req.date}${req.trainClass}`);
  const updatedAt = clockInstant(session);
  const variant = hash % 3;
  if (variant === 0) return observed({ kind: 'AVAILABLE', count: 3 + (hash % 12) }, updatedAt);

  const band: AvailabilityBand =
    variant === 1 ? { kind: 'RAC', position: 1 + (hash % 20) } : { kind: 'WL', position: 1 + (hash % 60) };
  return observed(band, updatedAt, { confidence: confidenceFor(hash), basis: WAITLIST_BASIS });
}

export function getTrain(id: string): Train | undefined {
  return TRAINS.find((train) => train.id === id);
}

export function getTrainByNumber(number: string): Train | undefined {
  return TRAINS.find((train) => train.number === number);
}

export function stationByCode(code: string): Station | undefined {
  return STATIONS.find((station) => station.code === code.trim().toUpperCase());
}

export function searchStations(query: string): Station[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return [];
  return STATIONS.filter((station) =>
    [station.name, station.code, station.nameHi].some((value) => value.toLocaleLowerCase().includes(needle)),
  );
}

export function searchJourneys(req: SearchRequest, session: DemoSession): TrainSearchResult[] {
  const weekday = weekdayFor(req.date);
  const matches = TRAINS.filter((train) =>
    train.runsOn.includes(weekday) && train.classes.includes(req.trainClass) && findStops(train, req.from, req.to),
  );

  return matches.map((train, index) => {
    const stops = findStops(train, req.from, req.to);
    if (!stops) throw new Error('Matched train must include ordered journey stops');
    const departure = instantOnJourneyDate(req.date, train.departsAt, stops.fromStop.departureOffsetMin as number);
    const arrival = instantOnJourneyDate(req.date, train.departsAt, stops.toStop.arrivalOffsetMin as number);
    const durationMin = (stops.toStop.arrivalOffsetMin as number) - (stops.fromStop.departureOffsetMin as number);
    return {
      train,
      departure,
      arrival,
      durationMin,
      availability: index === 0 ? availabilityForFirst(session) : availabilityForOther(train, req, session),
      farePerPassenger: fareBreakdown(train, req).totalP,
    };
  });
}

function fareBreakdown(train: Train, req: SearchRequest): FareBreakdown {
  const stops = findStops(train, req.from, req.to);
  if (!stops) throw new RangeError('The selected train does not serve this journey direction');
  const distanceKm = stops.toStop.distanceKm - stops.fromStop.distanceKm;
  const baseFareP = paise(distanceKm * RATE_PER_KM_P[req.trainClass]);
  const reservationFeeP = paise(4_000);
  const superfastFeeP = paise(4_500);
  const tatkalFeeP = req.quota === 'TQ' ? paise(Math.round((baseFareP as number) * 0.3)) : paise(0);
  const gstP = paise(Math.round(((reservationFeeP as number) + (superfastFeeP as number) + (tatkalFeeP as number)) * 0.05));
  return {
    baseFareP,
    reservationFeeP,
    superfastFeeP,
    gstP,
    tatkalFeeP,
    totalP: paise(
      (baseFareP as number) +
        (reservationFeeP as number) +
        (superfastFeeP as number) +
        (gstP as number) +
        (tatkalFeeP as number),
    ),
  };
}

export function quoteFor(req: QuoteRequest, session: DemoSession): FareQuote {
  const train = getTrain(req.trainId);
  if (!train) throw new RangeError('The selected train is not available');
  if (!train.classes.includes(req.selection.trainClass)) {
    throw new RangeError('The selected class is not available on this train');
  }
  const perPassenger = fareBreakdown(train, req.selection);
  return {
    id: demoId(
      'quote',
      `${train.number}-${req.selection.date}-${req.selection.from}-${req.selection.to}-${req.selection.trainClass}-${req.selection.quota}-${req.selection.passengers}`,
    ),
    selection: req.selection,
    trainId: train.id,
    perPassenger,
    totalP: paise((perPassenger.totalP as number) * req.selection.passengers),
    expiresAt: clockInstant(session, 15),
  };
}
