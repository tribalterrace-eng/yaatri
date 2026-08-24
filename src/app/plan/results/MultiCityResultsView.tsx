import { TrainIcon } from '@/components/icons';
import { TrainRow } from '@/components/rail/TrainRow';
import type { SearchLeg, TrainSearchResult } from '@/domain/rail/types';
import type { IsoInstant } from '@/domain/shared/primitives';
import { availabilityMeaning } from '@/lib/rail-display';

export interface MultiCityResultsViewProps {
  readonly legs: readonly SearchLeg[];
  readonly legResults: readonly (readonly TrainSearchResult[])[];
  readonly now: IsoInstant;
}

export function MultiCityResultsView({
  legs,
  legResults,
  now,
}: MultiCityResultsViewProps) {
  return (
    <div className="flex flex-col gap-6" aria-label="Multi-city itinerary results">
      {legs.map((leg, index) => {
        const results = legResults[index] ?? [];
        return (
          <section
            key={index}
            className="rounded-xl border border-divider bg-white p-5"
            aria-label={`Leg ${index + 1}: ${leg.from} to ${leg.to}`}
          >
            <div className="flex items-center justify-between border-b border-divider pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                  {index + 1}
                </span>
                <h2 className="text-base font-bold text-navy">
                  Leg {index + 1}: {leg.from} → {leg.to}
                </h2>
              </div>
              <span className="text-xs font-medium text-slate">
                {leg.date}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {results.length > 0 ? (
                results.map((result) => (
                  <TrainRow
                    key={result.train.id}
                    result={result}
                    quota="GN"
                    meaning={availabilityMeaning(result.availability.value)}
                    now={now}
                  />
                ))
              ) : (
                <div className="flex items-center gap-2 rounded-lg bg-canvas p-4 text-xs text-slate">
                  <TrainIcon className="h-4 w-4" aria-hidden="true" />
                  <span>Connecting trains for this leg will be loaded upon selection.</span>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
