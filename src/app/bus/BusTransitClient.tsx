'use client';

import { useState } from 'react';
import Link from 'next/link';

import { BusConnectionCard } from '@/components/bus/BusConnectionCard';
import { Button, Chip, EmptyState } from '@/components/ui';
import type { BusConnection } from '@/domain/bus/types';
import { formatINR } from '@/domain/shared/primitives';
import { SEEDED_BUSES } from '@/mocks/fixtures/bus';

type StationFilter = 'all' | 'NDLS' | 'BCT' | 'ADI';

const STATION_FILTERS: readonly { readonly id: StationFilter; readonly label: string }[] = [
  { id: 'all', label: 'All Stations' },
  { id: 'NDLS', label: 'New Delhi (NDLS)' },
  { id: 'BCT', label: 'Mumbai Central (BCT)' },
  { id: 'ADI', label: 'Ahmedabad (ADI)' },
];

export function BusTransitClient() {
  const [stationFilter, setStationFilter] = useState<StationFilter>('all');
  const [bookedBus, setBookedBus] = useState<BusConnection | null>(null);

  const filteredBuses = SEEDED_BUSES.filter((b) => {
    if (stationFilter === 'all') return true;
    return b.pickupStationCode === stationFilter;
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
            Connecting Bus Transit
          </h1>
          <p className="mt-1 text-sm text-slate">
            Direct onward bus connections from railheads to hill stations, pilgrimage centers, and nearby cities.
          </p>
        </div>
        <Link
          href="/discover"
          className="inline-flex min-h-11 items-center rounded-lg border border-divider bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-canvas"
        >
          Back to Discover
        </Link>
      </div>

      {bookedBus ? (
        <div className="rounded-xl border border-cnf/30 bg-cnf/10 p-5 text-navy">
          <h2 className="text-base font-bold text-navy">Bus Connection Selected!</h2>
          <p className="mt-1 text-sm text-slate">
            Your seat on <strong>{bookedBus.operatorName}</strong> ({bookedBus.pickupStationCode} → {bookedBus.destinationCity}) is held for checkout.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-xs font-semibold">Fare: {formatINR(bookedBus.fareP)}</span>
            <Button
              variant="secondary"
              onClick={() => setBookedBus(null)}
            >
              Close
            </Button>
          </div>
        </div>
      ) : null}

      {/* Station Filter Chips */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Station filters">
        {STATION_FILTERS.map((f) => (
          <Chip
            key={f.id}
            selected={stationFilter === f.id}
            onClick={() => setStationFilter(f.id)}
          >
            {f.label}
          </Chip>
        ))}
      </div>

      {/* Buses List */}
      {filteredBuses.length > 0 ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-labelledby="buses-heading">
          <h2 id="buses-heading" className="sr-only">
            Available Bus Connections
          </h2>
          {filteredBuses.map((bus) => (
            <BusConnectionCard
              key={bus.id}
              bus={bus}
              onSelect={(b) => setBookedBus(b)}
            />
          ))}
        </section>
      ) : (
        <EmptyState
          title="No bus connections from this station"
          body="Select another station to view available last-mile bus schedules."
        />
      )}
    </div>
  );
}
