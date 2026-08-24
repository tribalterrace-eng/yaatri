import { TrainRow } from '@/components/rail/TrainRow';
import type { TrainSearchResult } from '@/domain/rail/types';
import type { IsoInstant } from '@/domain/shared/primitives';
import { availabilityMeaning } from '@/lib/rail-display';

export interface ReturnJourneyViewProps {
  readonly origin: string;
  readonly destination: string;
  readonly returnDate: string;
  readonly returnTrains: readonly TrainSearchResult[];
  readonly now: IsoInstant;
}

export function ReturnJourneyView({
  origin,
  destination,
  returnDate,
  returnTrains,
  now,
}: ReturnJourneyViewProps) {
  return (
    <section className="flex flex-col gap-4 border-t border-divider pt-6" aria-labelledby="return-trains-heading">
      <div className="flex items-center justify-between">
        <div>
          <h2 id="return-trains-heading" className="text-lg font-semibold text-navy">
            Return Trains: {destination} → {origin}
          </h2>
          <p className="text-xs text-slate">Returning on {returnDate}</p>
        </div>
        <span className="rounded-full bg-navy/10 px-2.5 py-1 text-xs font-semibold text-navy">
          {returnTrains.length} options
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {returnTrains.map((result) => (
          <TrainRow
            key={result.train.id}
            result={result}
            quota="GN"
            meaning={availabilityMeaning(result.availability.value)}
            now={now}
          />
        ))}
      </div>
    </section>
  );
}
