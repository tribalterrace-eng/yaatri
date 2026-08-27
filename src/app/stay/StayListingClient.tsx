'use client';

import { useState } from 'react';
import Link from 'next/link';

import { StayCard } from '@/components/stay/StayCard';
import { Button, Chip, EmptyState } from '@/components/ui';
import type { StayKind, StayOption } from '@/domain/stay/types';
import { formatINR } from '@/domain/shared/primitives';
import { SEEDED_STAYS } from '@/mocks/fixtures/stay';

type FilterKind = 'all' | StayKind;

const KIND_FILTERS: readonly { readonly id: FilterKind; readonly label: string }[] = [
  { id: 'all', label: 'All Stays' },
  { id: 'retiring_room', label: 'Retiring Rooms' },
  { id: 'lounge', label: 'Executive Lounges' },
  { id: 'dormitory', label: 'Dormitories' },
];

export function StayListingClient() {
  const [kindFilter, setKindFilter] = useState<FilterKind>('all');
  const [bookingConfirmedStay, setBookingConfirmedStay] = useState<StayOption | null>(null);

  const filteredStays = SEEDED_STAYS.filter((stay) => {
    if (kindFilter === 'all') return true;
    return stay.kind === kindFilter;
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
            Station Stays & Retiring Rooms
          </h1>
          <p className="mt-1 text-sm text-slate">
            Hourly accommodation, resting pods, and AC lounges directly inside railway station premises.
          </p>
        </div>
        <Link
          href="/discover"
          className="inline-flex min-h-11 items-center rounded-lg border border-divider bg-white px-3.5 text-xs font-semibold text-navy hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          Back to Discover
        </Link>
      </div>

      {bookingConfirmedStay ? (
        <div className="rounded-xl border border-cnf/30 bg-cnf/10 p-5 text-navy">
          <h2 className="text-base font-bold text-navy">Slot Reserved Successfully!</h2>
          <p className="mt-1 text-sm text-slate">
            Your {bookingConfirmedStay.slotDurationHours}-hour stay at <strong>{bookingConfirmedStay.name}</strong> ({bookingConfirmedStay.stationCode}) has been confirmed.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-xs font-semibold">Amount: {formatINR(bookingConfirmedStay.pricePerSlotP)}</span>
            <Button
              variant="secondary"
              onClick={() => setBookingConfirmedStay(null)}
            >
              Done
            </Button>
          </div>
        </div>
      ) : null}

      {/* Kind Filters */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Stay filters">
        {KIND_FILTERS.map((f) => (
          <Chip
            key={f.id}
            selected={kindFilter === f.id}
            onClick={() => setKindFilter(f.id)}
          >
            {f.label}
          </Chip>
        ))}
      </div>

      {/* Stays List */}
      {filteredStays.length > 0 ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-labelledby="stays-heading">
          <h2 id="stays-heading" className="sr-only">
            Available Station Stays
          </h2>
          {filteredStays.map((stay) => (
            <StayCard
              key={stay.id}
              stay={stay}
              onBook={(s) => setBookingConfirmedStay(s)}
            />
          ))}
        </section>
      ) : (
        <EmptyState
          title="No station stays found"
          body="Change filter to view available retiring rooms and lounges."
        />
      )}
    </div>
  );
}
