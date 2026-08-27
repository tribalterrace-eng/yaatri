'use client';

import { useState } from 'react';
import Link from 'next/link';

import { PackageCard } from '@/components/discover/PackageCard';
import { Chip, EmptyState } from '@/components/ui';
import { SEEDED_PACKAGES } from '@/mocks/fixtures/discover';

type DurationFilter = 'all' | 'short' | 'long';

const DURATION_FILTERS: readonly { readonly id: DurationFilter; readonly label: string }[] = [
  { id: 'all', label: 'All Durations' },
  { id: 'short', label: 'Up to 5 Days' },
  { id: 'long', label: '6+ Days' },
];

export function TourismList() {
  const [filter, setFilter] = useState<DurationFilter>('all');

  const filteredPackages = SEEDED_PACKAGES.filter((pkg) => {
    if (filter === 'short') return pkg.durationDays <= 5;
    if (filter === 'long') return pkg.durationDays >= 6;
    return true;
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
            Bharat Gaurav Rail Tours
          </h1>
          <p className="mt-1 text-sm text-slate">
            All-inclusive thematic rail tour packages with confirmed train berths, hotels, and guided sightseeing.
          </p>
        </div>
        <Link
          href="/discover"
          className="inline-flex min-h-11 items-center rounded-lg border border-divider bg-white px-3.5 text-xs font-semibold text-navy hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          Back to Discover
        </Link>
      </div>

      {/* Duration Filter Chips */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Duration filters">
        {DURATION_FILTERS.map((f) => (
          <Chip
            key={f.id}
            selected={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </Chip>
        ))}
      </div>

      {/* Package Catalogue */}
      {filteredPackages.length > 0 ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-labelledby="packages-heading">
          <h2 id="packages-heading" className="sr-only">
            Available Rail Tour Packages
          </h2>
          {filteredPackages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </section>
      ) : (
        <EmptyState
          title="No packages matching duration"
          body="Switch duration filter to view complete list of Bharat Gaurav tourist circuits."
        />
      )}
    </div>
  );
}
