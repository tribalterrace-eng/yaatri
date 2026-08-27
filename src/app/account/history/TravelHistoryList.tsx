'use client';

import { useMemo } from 'react';
import Link from 'next/link';

import { PastJourneyCard, type PastJourney } from '@/components/account/PastJourneyCard';
import { EmptyState } from '@/components/ui';
import { paise } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

const DETERMINISTIC_PAST_JOURNEYS: readonly PastJourney[] = [
  {
    id: 'past_journey_1',
    pnr: '8492019482',
    trainNumber: '12952',
    trainName: 'New Delhi Tejas Rajdhani',
    from: 'NDLS',
    to: 'BCT',
    journeyDate: '12 Aug 2026',
    trainClass: '3A',
    passengersCount: 1,
    distanceKm: 1384,
    farePaidP: paise(254500),
  },
  {
    id: 'past_journey_2',
    pnr: '7291048291',
    trainNumber: '12124',
    trainName: 'Deccan Queen Superfast',
    from: 'PUNE',
    to: 'CSMT',
    journeyDate: '28 Jul 2026',
    trainClass: 'CC',
    passengersCount: 2,
    distanceKm: 192,
    farePaidP: paise(89000),
  },
  {
    id: 'past_journey_3',
    pnr: '6102948271',
    trainNumber: '12002',
    trainName: 'Bhopal Shatabdi Express',
    from: 'NDLS',
    to: 'AGC',
    journeyDate: '15 Jun 2026',
    trainClass: 'CC',
    passengersCount: 1,
    distanceKm: 195,
    farePaidP: paise(75000),
  },
];

export function TravelHistoryList() {
  const session = useSessionStore((state) => state.session);
  const frontend = useMemo(() => getDemoFrontendState(session), [session]);
  const historyViewModel = useMemo(() => (frontend.kind === 'ready' ? frontend.travelHistory : null), [frontend]);

  const journeys = DETERMINISTIC_PAST_JOURNEYS;
  const totalKm = journeys.reduce((acc, j) => acc + j.distanceKm, 0);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold leading-10 tracking-tight text-navy">Travel History</h1>
          <p className="mt-1 text-sm text-slate">
            Deterministic travel records across completed simulated journeys.
          </p>
        </div>
        <Link
          href="/account"
          className="inline-flex min-h-11 items-center rounded-lg border border-divider bg-white px-4 text-xs font-semibold text-navy hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          Back to Account
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-divider bg-white p-6">
          <span className="text-xs font-medium text-slate">Completed journeys</span>
          <p className="mt-1 text-2xl font-bold text-navy">{journeys.length}</p>
        </div>
        <div className="rounded-xl border border-divider bg-white p-6">
          <span className="text-xs font-medium text-slate">Total distance</span>
          <p className="mt-1 text-2xl font-bold text-navy">{totalKm.toLocaleString()} km</p>
        </div>
        <div className="col-span-2 rounded-xl border border-divider bg-white p-6 sm:col-span-1">
          <span className="text-xs font-medium text-slate">Active session status</span>
          <p className="mt-1 text-sm font-medium text-ink">
            {historyViewModel?.meaning ?? 'Deterministic log'}
          </p>
        </div>
      </div>

      {journeys.length > 0 ? (
        <section className="flex flex-col gap-4" aria-labelledby="past-journeys-heading">
          <h2 id="past-journeys-heading" className="text-lg font-semibold text-navy">
            Past journeys
          </h2>
          {journeys.map((journey) => (
            <PastJourneyCard key={journey.id} journey={journey} />
          ))}
        </section>
      ) : (
        <EmptyState
          title="No past journeys yet"
          body="Your completed journeys will appear here deterministically after travel."
          action={{
            label: 'Plan a journey',
            href: '/plan',
          }}
        />
      )}

      <p className="text-xs leading-4 text-slate">
        Travel history records in Yaatri are simulated for prototype demonstrations and independent passenger experience testing.
      </p>
    </div>
  );
}
