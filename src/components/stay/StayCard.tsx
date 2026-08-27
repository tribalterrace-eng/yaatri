import { StationIcon } from '@/components/icons';
import { Pill } from '@/components/ui';
import type { StayOption } from '@/domain/stay/types';
import { formatINR } from '@/domain/shared/primitives';

export interface StayCardProps {
  readonly stay: StayOption;
  readonly onBook?: (stay: StayOption) => void;
}

const KIND_LABELS: Record<StayOption['kind'], string> = {
  retiring_room: 'Retiring Room',
  lounge: 'Executive Lounge',
  dormitory: 'Station Dormitory',
  hotel: 'Station Hotel',
};

export function StayCard({ stay, onBook }: StayCardProps) {
  return (
    <div
      className="flex flex-col justify-between rounded-xl border border-divider bg-white p-5 transition-colors hover:border-slate/40"
      aria-label={stay.name}
    >
      <div>
        <div className="flex items-center justify-between">
          <Pill tone="info" label={KIND_LABELS[stay.kind]} />
          <span className="text-xs font-semibold text-action">
            ★ {stay.rating.toFixed(1)} / 5.0
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-navy">{stay.name}</h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate">
          <StationIcon className="h-4 w-4 text-navy" />
          <span>At <strong>{stay.stationCode}</strong> · {stay.distanceMeters}m from platform</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {stay.amenities.map((am) => (
            <span
              key={am.id}
              className="rounded-md bg-canvas px-2.5 py-1 text-xs font-medium text-slate"
            >
              {am.name}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-baseline justify-between border-t border-divider pt-3">
        <div>
          <span className="text-xs text-slate">For {stay.slotDurationHours} hours slot</span>
          <p className="text-lg font-bold text-navy">{formatINR(stay.pricePerSlotP)}</p>
          <span className="text-xs font-semibold text-cnf">
            {stay.availableSlots} slots available
          </span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <button
            type="button"
            onClick={() => onBook?.(stay)}
            className="rounded-lg bg-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            Book slot
          </button>
          <span className="text-[10px] text-slate">Simulated inventory</span>
        </div>
      </div>
    </div>
  );
}
