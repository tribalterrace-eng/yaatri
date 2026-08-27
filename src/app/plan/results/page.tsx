'use client';

import { CalendarDays, Clock3, UsersRound, ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { ClassQuotaSwitch } from '@/components/rail/ClassQuotaSwitch';
import { DateStrip } from '@/components/rail/DateStrip';
import { Freshness } from '@/components/rail/Freshness';
import { TrainRow } from '@/components/rail/TrainRow';
import { Chip } from '@/components/ui/Chip';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import type { TrainSearchResult } from '@/domain/rail/types';
import { useT } from '@/lib/use-t';
import { addDays, availabilityMeaning } from '@/lib/rail-display';
import { clockInstant } from '@/domain/rail/service';
import { useShallow } from 'zustand/react/shallow';
import { useSessionStore } from '@/store/session';

type Sort = 'best' | 'fastest' | 'fare';

function sortResults(results: TrainSearchResult[], sort: Sort): TrainSearchResult[] {
  return [...results].sort((a, b) => {
    if (sort === 'fastest') return a.durationMin - b.durationMin;
    if (sort === 'fare') return (a.farePerPassenger as number) - (b.farePerPassenger as number);
    const rank = (result: TrainSearchResult) => {
      const band = result.availability.value;
      if (band.kind === 'AVAILABLE') return 0;
      if (band.kind === 'RAC') return 1;
      if (band.kind === 'WL') return 2;
      return 3;
    };
    return rank(a) - rank(b);
  });
}

function RouteSummary({ from, to, date, passengers, trainClass, quota }: {
  readonly from: string;
  readonly to: string;
  readonly date: string;
  readonly passengers: number;
  readonly trainClass: string;
  readonly quota: string;
}) {
  const t = useT();
  const passengerLabel = passengers === 1 ? t('compare.passengerSingular') : t('compare.passengerPlural');
  return (
    <section aria-label={t('compare.searchContext')} className="rounded-2xl border border-divider bg-white p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate">{t('compare.from')}</p>
            <p className="text-xl font-extrabold text-navy">{from}</p>
          </div>
          <ArrowRight className="h-5 w-5 text-action flex-shrink-0" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate">{t('compare.to')}</p>
            <p className="text-xl font-extrabold text-navy">{to}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-divider/60 pt-3 sm:border-0 sm:pt-0 text-xs font-semibold text-slate">
          <span className="flex items-center gap-1.5 rounded-lg bg-canvas px-3 py-1.5 border border-divider/60">
            <CalendarDays aria-hidden="true" size={14} className="text-action" />
            <span className="tabular-nums text-navy">{date}</span>
          </span>
          <span className="flex items-center gap-1.5 rounded-lg bg-canvas px-3 py-1.5 border border-divider/60">
            <UsersRound aria-hidden="true" size={14} className="text-action" />
            <span className="text-navy">{passengers} {passengerLabel}</span>
          </span>
          <span className="flex items-center gap-1.5 rounded-lg bg-canvas px-3 py-1.5 border border-divider/60">
            <Clock3 aria-hidden="true" size={14} className="text-action" />
            <span className="text-navy">{trainClass} · {quota}</span>
          </span>
        </div>
      </div>
    </section>
  );
}

function ComparisonGuide() {
  const t = useT();
  return (
    <aside aria-label={t('compare.guideLabel')} className="flex flex-col gap-4 xl:sticky xl:top-24">
      <section className="rounded-2xl border border-divider bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-navy">{t('compare.guideTitle')}</h2>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-4 text-xs leading-relaxed text-slate">
          <li>{t('compare.guideAvailability')}</li>
          <li>{t('compare.guideRac')}</li>
          <li>{t('compare.guideWaitlist')}</li>
        </ul>
      </section>
      <section className="rounded-2xl border border-orange/20 bg-warm-context p-5 shadow-xs">
        <h2 className="text-sm font-bold text-navy">{t('compare.retainedTitle')}</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate">{t('compare.retainedBody')}</p>
      </section>
    </aside>
  );
}

export default function ComparePage() {
  const t = useT();
  const { selection, selectedTrain, setSearchSelection, session } = useSessionStore(
    useShallow((state) => ({
      selection: state.searchSelection,
      selectedTrain: state.selectedTrain,
      setSearchSelection: state.setSearchSelection,
      session: state.session,
    })),
  );
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${selection.from}:${selection.to}:${selection.date}:${selection.trainClass}:${selection.quota}:${selection.passengers}:${session.scenarioId}:${attempt}`;
  const [loaded, setLoaded] = useState<{ key: string; results: TrainSearchResult[] } | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('best');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/journeys/search', {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: selection.from,
        to: selection.to,
        date: selection.date,
        trainClass: selection.trainClass,
        quota: selection.quota,
        passengers: selection.passengers,
        session: { scenarioId: session.scenarioId, clockMin: session.clockMin },
      }),
    })
      .then((response) => response.json().then((payload) => ({ response, payload })))
      .then(({ response, payload }) => {
        if (!response.ok || !payload.ok) throw new Error('search failed');
        setLoaded({ key: requestKey, results: payload.data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setErrorKey(requestKey);
      });
    return () => controller.abort();
  }, [requestKey, selection.from, selection.to, selection.date, selection.trainClass, selection.quota, selection.passengers, session.scenarioId, session.clockMin]);

  const results = useMemo(() => (loaded?.key === requestKey ? loaded.results : []), [loaded, requestKey]);
  const error = errorKey === requestKey;
  const loading = !error && loaded?.key !== requestKey;

  const dates = useMemo(() => [-2, -1, 0, 1, 2].map((offset) => addDays(selection.date, offset)), [selection.date]);
  const ordered = useMemo(() => sortResults(results, sort), [results, sort]);
  const now = clockInstant(session);
  const setPartial = (patch: Partial<typeof selection>) => setSearchSelection({ ...selection, ...patch });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:gap-8 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-1 border-b border-divider pb-5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-action" />
          <p className="text-xs font-bold uppercase tracking-wider text-action">{t('compare.searchResults')} · {t('booking.simulated')}</p>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">{t('compare.title')}</h1>
      </div>

      <RouteSummary
        from={selection.from}
        to={selection.to}
        date={selection.date}
        passengers={selection.passengers}
        trainClass={selection.trainClass}
        quota={selection.quota}
      />

      {/* Date Comparison Strip */}
      <section aria-label={t('compare.dateComparison')} className="rounded-2xl bg-navy p-5 text-white shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-white">{t('compare.nearbyDates')}</p>
            <p className="text-xs text-white/70">Click any date to compare live availability</p>
          </div>
          {ordered[0] ? <Freshness observed={ordered[0].availability} now={now} className="hidden text-white/80 sm:flex text-xs" /> : null}
        </div>
        <DateStrip
          dates={dates}
          selected={selection.date}
          onSelect={(date) => setPartial({ date })}
          tone="navy"
          className="mt-4"
        />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-8">
        <main className="flex min-w-0 flex-col gap-5">
          {/* Class & Quota Filter */}
          <section aria-label={t('compare.preferences')} className="rounded-2xl border border-divider bg-white p-4 shadow-xs">
            <ClassQuotaSwitch
              classes={['SL', '3A', '2A', '1A', 'CC', 'EC']}
              selectedClass={selection.trainClass}
              onClassChange={(trainClass) => setPartial({ trainClass })}
              selectedQuota={selection.quota}
              onQuotaChange={(quota) => setPartial({ quota })}
            />
          </section>

          {/* Sort Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label={t('compare.sortTrains')}>
            <Chip selected={sort === 'best'} onClick={() => setSort('best')}>{t('compare.bestChance')}</Chip>
            <Chip selected={sort === 'fastest'} onClick={() => setSort('fastest')}>{t('compare.fastest')}</Chip>
            <Chip selected={sort === 'fare'} onClick={() => setSort('fare')}>{t('compare.lowestFare')}</Chip>
          </div>

          {loading ? (
            <div className="flex flex-col gap-4" aria-label="Loading trains">
              <Skeleton variant="card" />
              <Skeleton variant="card" />
              <Skeleton variant="card" />
            </div>
          ) : null}

          {error ? (
            <ErrorState
              title={t('compare.errorTitle')}
              body={t('compare.errorBody')}
              preserved={['your search']}
              onRetry={() => setAttempt((value) => value + 1)}
            />
          ) : null}

          {!loading && !error && ordered.length === 0 ? (
            <div className="flex flex-col gap-4 rounded-2xl border border-divider bg-white p-6 shadow-xs">
              <div>
                <h3 className="text-base font-bold text-navy">{t('compare.emptyTitle')}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate">
                  {t('compare.emptyBody')}
                </p>
                {selection.trainClass === 'SL' ? (
                  <p className="mt-2 text-xs font-semibold text-action">
                    💡 Tip: Premium routes (like Mumbai Rajdhani & Garib Rath) operate only with AC coaches (3A, 2A, 1A).
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-divider/60">
                {selection.trainClass === 'SL' ? (
                  <button
                    type="button"
                    onClick={() => setPartial({ trainClass: '3A' })}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-navy-light transition-all"
                  >
                    <span>Switch to AC 3-Tier (3A)</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setPartial({ date: addDays(selection.date, 1) })}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-divider bg-canvas px-4 py-2 text-xs font-bold text-navy hover:bg-white transition-all"
                >
                  <span>{t('compare.tryNextDay')}</span>
                </button>
              </div>
            </div>
          ) : null}

          {!loading && !error && ordered.length > 0 ? (
            <section className="flex flex-col gap-4" aria-labelledby="results-heading">
              <div className="flex items-center justify-between gap-3 px-1">
                <div>
                  <h2 id="results-heading" className="text-lg font-bold text-navy">
                    {ordered.length} {t('compare.trains')}
                  </h2>
                  <p className="text-xs text-slate">{t('compare.scanningHint')}</p>
                </div>
                <Freshness observed={ordered[0].availability} now={now} className="sm:hidden text-xs" />
              </div>
              {ordered.map((result) => (
                <TrainRow
                  key={result.train.id}
                  result={result}
                  quota={selection.quota}
                  trainClass={selection.trainClass}
                  meaning={availabilityMeaning(result.availability.value)}
                  actionLabel={t('compare.viewDetails')}
                  href={`/train/${result.train.id}`}
                  now={now}
                  selected={selectedTrain?.number === result.train.number}
                />
              ))}
            </section>
          ) : null}
        </main>

        <ComparisonGuide />
      </div>
    </div>
  );
}
