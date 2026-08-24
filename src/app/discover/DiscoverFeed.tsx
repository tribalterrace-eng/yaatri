'use client';

import { useState } from 'react';
import Link from 'next/link';

import { AttractionCard } from '@/components/discover/AttractionCard';
import { Chip, EmptyState } from '@/components/ui';
import type { DestinationAttraction } from '@/domain/discover/types';
import { SEEDED_ATTRACTIONS } from '@/mocks/fixtures/discover';
import { useSessionStore } from '@/store/session';

type FilterCategory = 'all' | DestinationAttraction['category'];

const FILTERS: readonly { readonly id: FilterCategory; readonly label: string }[] = [
  { id: 'all', label: 'All Sights' },
  { id: 'heritage', label: 'Heritage & Forts' },
  { id: 'nature', label: 'Nature & Views' },
  { id: 'spiritual', label: 'Spiritual' },
];

export function DiscoverFeed() {
  const savedPlaces = useSessionStore((state) => state.savedPlaces);
  const toggleSavedPlace = useSessionStore((state) => state.toggleSavedPlace);

  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');

  const filteredAttractions = SEEDED_ATTRACTIONS.filter((attr) => {
    if (activeCategory === 'all') return true;
    return attr.category === activeCategory;
  });

  function handleToggleSave(attr: DestinationAttraction) {
    toggleSavedPlace({
      id: attr.id,
      kind: 'attraction',
      title: attr.name,
      subtitle: `${attr.distanceKm} km from ${attr.nearestStation}`,
      stationCode: attr.nearestStation,
      savedAt: '2026-08-24T14:30:00+05:30',
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
          Discover Destinations
        </h1>
        <p className="text-sm text-slate">
          Explore iconic heritage sites, local specialties, and tour circuits connected by rail.
        </p>
      </div>

      {/* Travel Services Navigation Bar */}
      <section aria-label="Explore categories" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          href="/discover/tourism"
          className="flex flex-col justify-between rounded-xl border border-divider bg-white p-4 transition-colors hover:border-action/40 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          <span className="text-sm font-semibold text-navy">Rail Tours</span>
          <span className="text-xs text-slate">Bharat Gaurav & scenic packages →</span>
        </Link>
        <Link
          href="/stay"
          className="flex flex-col justify-between rounded-xl border border-divider bg-white p-4 transition-colors hover:border-action/40 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          <span className="text-sm font-semibold text-navy">Station Stays</span>
          <span className="text-xs text-slate">Retiring rooms & lounges →</span>
        </Link>
        <Link
          href="/bus"
          className="flex flex-col justify-between rounded-xl border border-divider bg-white p-4 transition-colors hover:border-action/40 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          <span className="text-sm font-semibold text-navy">Bus Transit</span>
          <span className="text-xs text-slate">Last-mile hill connections →</span>
        </Link>
      </section>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Attraction categories">
        {FILTERS.map((filter) => (
          <Chip
            key={filter.id}
            selected={activeCategory === filter.id}
            onClick={() => setActiveCategory(filter.id)}
          >
            {filter.label}
          </Chip>
        ))}
      </div>

      {/* Attractions Grid */}
      {filteredAttractions.length > 0 ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-labelledby="attractions-heading">
          <h2 id="attractions-heading" className="sr-only">
            Destination Attractions
          </h2>
          {filteredAttractions.map((attr) => {
            const isSaved = savedPlaces.some((p) => p.id === attr.id);
            return (
              <AttractionCard
                key={attr.id}
                attraction={attr}
                isSaved={isSaved}
                onToggleSave={handleToggleSave}
              />
            );
          })}
        </section>
      ) : (
        <EmptyState
          title="No attractions in this category"
          body="Explore all sights to see recommended landmarks near your destination station."
        />
      )}
    </div>
  );
}
