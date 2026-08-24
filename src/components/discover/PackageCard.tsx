import { FoodIcon, StationIcon } from '@/components/icons';
import { Pill } from '@/components/ui';
import type { TourismPackage } from '@/domain/discover/types';
import { formatINR, type Paise } from '@/domain/shared/primitives';

export interface PackageCardProps {
  readonly pkg: TourismPackage;
}

export function PackageCard({ pkg }: PackageCardProps) {
  return (
    <div
      className="flex flex-col justify-between rounded-xl border border-divider bg-white p-5 transition-colors hover:border-slate/40"
      aria-label={pkg.title}
    >
      <div>
        <div className="flex items-center justify-between">
          <Pill tone="info" label={`${pkg.durationDays} Days / ${pkg.durationDays - 1} Nights`} />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate">
            Tour Package
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-navy">{pkg.title}</h3>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate">
          <StationIcon className="h-4 w-4 text-navy" />
          <span>Route: <strong>{pkg.originStation}</strong> ↔ <strong>{pkg.destinationStation}</strong></span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {pkg.includesHotel ? (
            <span className="rounded-md bg-canvas px-2.5 py-1 font-medium text-slate">
              ✓ Hotel stay included
            </span>
          ) : null}
          {pkg.includesMeals ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-canvas px-2.5 py-1 font-medium text-slate">
              <FoodIcon className="h-3.5 w-3.5" /> All meals
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex items-baseline justify-between border-t border-divider pt-3">
        <div>
          <span className="text-xs text-slate">Starting from</span>
          <p className="text-lg font-bold text-navy">{formatINR(pkg.startingFareP as Paise)}</p>
        </div>
        <button
          type="button"
          className="rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          View itinerary
        </button>
      </div>
    </div>
  );
}
