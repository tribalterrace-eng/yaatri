import type { ReactElement } from 'react';

import { RailProgress, type RailStep, type RailStepState } from '@/components/rail';
import { getTrainByNumber, stationByCode } from '@/domain/rail/service';
import type { StationCode, TrainStop } from '@/domain/rail/types';
import { formatTimeIST, iso, type IsoInstant } from '@/domain/shared/primitives';

/**
 * StationTimeline — the full station-by-station schedule for a journey.
 *
 * Built entirely on RailProgress (see its header comment): one dot per
 * stop, station name as `label`, a derived clock time as `sublabel`. No
 * fork, no new visual grammar.
 *
 * Why this reads the train fixture directly instead of trusting
 * `activeJourney.snapshot.route`: that route is `[nextStop]` — a single
 * entry — whenever the journey has no booking draft in the store (the
 * common way to land on `/journey/[id]`, e.g. from `/__demo`). The full
 * stop list this screen needs to show only exists on the frozen `Train`
 * fixture (`src/mocks/fixtures/trains.ts`), read through the frozen
 * `getTrainByNumber` accessor (`src/domain/rail/service.ts`). Neither of
 * those files is edited here.
 *
 * Time derivation: each stop's arrival/departure OFFSET (minutes since
 * the train's own origin departure) is combined with the journey's
 * calendar date and the scenario's delay using `new Date(literal).getTime()`
 * arithmetic in IST — the same deterministic technique
 * `src/domain/rail/service.ts` (`clockInstant`/`formatIst`) and
 * `src/lib/demo-view-models.ts` (`scheduleInstant`) already use. Nothing
 * here reads the wall clock or calls `Math.random()`.
 *
 * done/current/todo comes from `nextStationCode` — the same "next stop"
 * value already shown in prose above this component (JourneySpace's
 * "Next station: …" line), so the sentence and the rail can never
 * disagree. `null` means "no further stop is tracked", which the rest of
 * the screen already reads as the journey being complete, so every stop
 * renders `done`.
 */
export interface StationTimelineProps {
  readonly trainNumber: string;
  readonly from: StationCode;
  readonly to: StationCode;
  /** "YYYY-MM-DD", IST. Anchors the offset arithmetic to a real calendar day; the displayed HH:mm does not change with which valid date is passed. */
  readonly journeyDate: string;
  readonly delayMin: number;
  readonly nextStationCode: StationCode | null;
  readonly className?: string;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Shown instead of a fabricated time when a stop genuinely has neither offset. Never a substituted default. */
const TIME_UNKNOWN = 'Time not available';

/** No station-by-station schedule exists for this journey leg — say so, don't render nothing. */
const UNAVAILABLE_MESSAGE = "This train's station-by-station schedule isn't available.";

function stopInstant(journeyDate: string, departsAt: string, offsetMin: number): IsoInstant {
  const originMs = new Date(`${journeyDate}T${departsAt}:00+05:30`).getTime();
  const localIso = new Date(originMs + offsetMin * 60_000 + IST_OFFSET_MS).toISOString().replace('Z', '+05:30');
  return iso(localIso);
}

/** Arrival time where known (every stop but the origin), else departure — never a padded 0. */
function stopTimeLabel(stop: TrainStop, journeyDate: string, departsAt: string, delayMin: number): string {
  const offset = stop.arrivalOffsetMin ?? stop.departureOffsetMin;
  return offset === null ? TIME_UNKNOWN : formatTimeIST(stopInstant(journeyDate, departsAt, offset + delayMin));
}

function stopState(index: number, anchorIndex: number, nextStationCode: StationCode | null): RailStepState {
  if (nextStationCode === null) return 'done'; // no further stop tracked - journey already read as complete elsewhere on this screen
  if (anchorIndex < 0) return 'todo'; // the tracked next stop isn't on this leg - stay honestly uncommitted rather than guess a position
  if (index < anchorIndex) return 'done';
  if (index === anchorIndex) return 'current';
  return 'todo';
}

export function StationTimeline({
  trainNumber,
  from,
  to,
  journeyDate,
  delayMin,
  nextStationCode,
  className,
}: StationTimelineProps): ReactElement {
  const train = getTrainByNumber(trainNumber);
  const fromIndex = train?.stops.findIndex((stop) => stop.stationCode === from) ?? -1;
  const toIndex = train?.stops.findIndex((stop) => stop.stationCode === to) ?? -1;
  const stops = train && fromIndex >= 0 && toIndex >= fromIndex ? train.stops.slice(fromIndex, toIndex + 1) : [];

  if (!train || stops.length === 0) {
    return <p className="text-sm leading-5 text-slate">{UNAVAILABLE_MESSAGE}</p>;
  }

  const anchorIndex = nextStationCode === null ? -1 : stops.findIndex((stop) => stop.stationCode === nextStationCode);

  const steps: RailStep[] = stops.map((stop, index) => ({
    key: stop.stationCode,
    label: stationByCode(stop.stationCode)?.name ?? stop.stationCode,
    sublabel: stopTimeLabel(stop, journeyDate, train.departsAt, delayMin),
    state: stopState(index, anchorIndex, nextStationCode),
  }));

  return <RailProgress orientation="vertical" steps={steps} className={className} />;
}
