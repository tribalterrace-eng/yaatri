import { StationIcon } from '@/components/icons';
import { Pill } from '@/components/ui';
import type { DestinationAttraction } from '@/domain/discover/types';

export interface AttractionCardProps {
  readonly attraction: DestinationAttraction;
  readonly isSaved?: boolean;
  readonly onToggleSave: (attraction: DestinationAttraction) => void;
}

const CATEGORY_LABELS: Record<DestinationAttraction['category'], string> = {
  heritage: 'Historical Heritage',
  nature: 'Nature & Scenery',
  spiritual: 'Spiritual & Pilgrimage',
  food: 'Culinary & Street Food',
  market: 'Bazaars & Crafts',
};

export function AttractionCard({
  attraction,
  isSaved = false,
  onToggleSave,
}: AttractionCardProps) {
  return (
    <div
      className="flex flex-col justify-between rounded-xl border border-divider bg-white p-5 transition-colors hover:border-slate/40"
      aria-label={attraction.name}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <Pill tone="info" label={CATEGORY_LABELS[attraction.category]} />
          <button
            type="button"
            onClick={() => onToggleSave(attraction)}
            aria-pressed={isSaved}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
              isSaved
                ? 'bg-action text-white hover:bg-action/90'
                : 'bg-canvas text-slate hover:bg-divider'
            }`}
          >
            {isSaved ? '★ Saved' : '☆ Save place'}
          </button>
        </div>

        <h3 className="mt-3 text-base font-bold text-navy">{attraction.name}</h3>
        <p className="mt-1 text-sm leading-5 text-slate">{attraction.description}</p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-divider pt-3 text-xs text-slate">
        <div className="flex items-center gap-1.5">
          <StationIcon className="h-4 w-4 text-navy" />
          <span>Near <strong>{attraction.nearestStation}</strong> station</span>
        </div>
        <span className="font-semibold text-ink">{attraction.distanceKm} km away</span>
      </div>
    </div>
  );
}
