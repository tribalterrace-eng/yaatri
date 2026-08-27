'use client';

import { CalendarDays, Clock3, UsersRound } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { ClassQuotaSwitch } from '@/components/rail/ClassQuotaSwitch';
import { DateStrip } from '@/components/rail/DateStrip';
import { Freshness } from '@/components/rail/Freshness';
import { TrainRow } from '@/components/rail/TrainRow';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import type { TrainSearchResult } from '@/domain/rail/types';
import { useT } from '@/lib/use-t';
import { addDays, availabilityMeaning } from '@/lib/rail-display';
import { clockInstant } from '@/domain/rail/service';
import { useSessionStore } from '@/store/session';

type Sort = 'best' | 'fastest' | 'fare';

function currentSearchRequest() {
  const state = useSessionStore.getState();
  return { ...state.searchSelection, session: { scenarioId: state.session.scenarioId, clockMin: state.session.clockMin } };
}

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
  return <section aria-label={t('compare.searchContext')} className="rounded-xl border border-divider bg-white p-4 sm:p-5"><div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center"><div><p className="text-[11px] font-semibold uppercase tracking-wide text-slate">{t('compare.from')}</p><p className="mt-1 text-xl font-semibold text-navy">{from}</p></div><div aria-hidden="true" className="hidden h-px bg-divider sm:block" /><div className="sm:text-right"><p className="text-[11px] font-semibold uppercase tracking-wide text-slate">{t('compare.to')}</p><p className="mt-1 text-xl font-semibold text-navy">{to}</p></div></div><div className="mt-4 grid gap-3 border-t border-divider pt-4 text-sm text-slate sm:grid-cols-3"><p className="flex items-center gap-2"><CalendarDays aria-hidden="true" size={16} className="text-action" /><span className="tabular-nums">{date}</span></p><p className="flex items-center gap-2"><UsersRound aria-hidden="true" size={16} className="text-action" />{passengers} {passengerLabel}</p><p className="flex items-center gap-2"><Clock3 aria-hidden="true" size={16} className="text-action" />{trainClass} · {quota}</p></div></section>;
}

function ComparisonGuide() {
  const t = useT();
  return <aside aria-label={t('compare.guideLabel')} className="flex flex-col gap-4 xl:sticky xl:top-6"><section className="rounded-xl border border-divider bg-white p-5"><h2 className="text-lg font-semibold text-navy">{t('compare.guideTitle')}</h2><ul className="mt-3 flex list-disc flex-col gap-2 pl-4 text-sm leading-5 text-slate"><li>{t('compare.guideAvailability')}</li><li>{t('compare.guideRac')}</li><li>{t('compare.guideWaitlist')}</li></ul></section><section className="rounded-xl border border-divider bg-warm-context p-5"><h2 className="text-sm font-semibold text-navy">{t('compare.retainedTitle')}</h2><p className="mt-2 text-sm leading-5 text-slate">{t('compare.retainedBody')}</p></section></aside>;
}

export default function ComparePage() {
  const t = useT();
  const selection = useSessionStore((state) => state.searchSelection);
  const selectedTrain = useSessionStore((state) => state.selectedTrain);
  const setSearchSelection = useSessionStore((state) => state.setSearchSelection);
  const session = useSessionStore((state) => state.session);
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${selection.from}:${selection.to}:${selection.date}:${selection.trainClass}:${selection.quota}:${selection.passengers}:${session.scenarioId}:${attempt}`;
  const [loaded, setLoaded] = useState<{ key: string; results: TrainSearchResult[] } | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('best');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/journeys/search', { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(currentSearchRequest()) })
      .then((response) => response.json().then((payload) => ({ response, payload })))
      .then(({ response, payload }) => { if (!response.ok || !payload.ok) throw new Error('search failed'); setLoaded({ key: requestKey, results: payload.data }); })
      .catch(() => { if (!controller.signal.aborted) setErrorKey(requestKey); });
    return () => controller.abort();
  }, [requestKey]);

  const results = useMemo(() => (loaded?.key === requestKey ? loaded.results : []), [loaded, requestKey]);
  const error = errorKey === requestKey;
  const loading = !error && loaded?.key !== requestKey;

  const dates = useMemo(() => [-2, -1, 0, 1, 2].map((offset) => addDays(selection.date, offset)), [selection.date]);
  const ordered = useMemo(() => sortResults(results, sort), [results, sort]);
  const now = clockInstant(session);
  const setPartial = (patch: Partial<typeof selection>) => setSearchSelection({ ...selection, ...patch });

  return <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:gap-8 lg:px-8 lg:py-8">
    <div className="flex flex-col gap-1 border-b border-divider pb-5"><p className="text-sm font-medium text-action">{t('compare.searchResults')} · {t('booking.simulated')}</p><h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('compare.title')}</h1></div>
    <RouteSummary from={selection.from} to={selection.to} date={selection.date} passengers={selection.passengers} trainClass={selection.trainClass} quota={selection.quota} />
    <section aria-label={t('compare.dateComparison')} className="rounded-xl border border-divider bg-navy p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-white">{t('compare.nearbyDates')}</p>{ordered[0] ? <Freshness observed={ordered[0].availability} now={now} className="hidden text-white/80 sm:flex" /> : null}</div><DateStrip dates={dates} selected={selection.date} onSelect={(date) => setPartial({ date })} tone="navy" className="mt-4" /></section>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_304px] xl:gap-8"><main className="flex min-w-0 flex-col gap-4"><section aria-label={t('compare.preferences')} className="rounded-xl border border-divider bg-white p-4"><ClassQuotaSwitch classes={['SL', '3A', '2A', '1A', 'CC', 'EC']} selectedClass={selection.trainClass} onClassChange={(trainClass) => setPartial({ trainClass })} selectedQuota={selection.quota} onQuotaChange={(quota) => setPartial({ quota })} /></section><div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={t('compare.sortTrains')}><Chip selected={sort === 'best'} onClick={() => setSort('best')}>{t('compare.bestChance')}</Chip><Chip selected={sort === 'fastest'} onClick={() => setSort('fastest')}>{t('compare.fastest')}</Chip><Chip selected={sort === 'fare'} onClick={() => setSort('fare')}>{t('compare.lowestFare')}</Chip></div>
      {loading ? <div className="flex flex-col gap-3" aria-label="Loading trains"><Skeleton variant="card" /><Skeleton variant="card" /><Skeleton variant="card" /></div> : null}
      {error ? <ErrorState title={t('compare.errorTitle')} body={t('compare.errorBody')} preserved={['your search']} onRetry={() => setAttempt((value) => value + 1)} /> : null}
      {!loading && !error && ordered.length === 0 ? <EmptyState title={t('compare.emptyTitle')} body={t('compare.emptyBody')} action={{ label: t('compare.tryNextDay'), onClick: () => setPartial({ date: addDays(selection.date, 1) }) }} /> : null}
      {!loading && !error && ordered.length > 0 ? <section className="flex flex-col gap-3" aria-labelledby="results-heading"><div className="flex items-center justify-between gap-3"><div><h2 id="results-heading" className="text-lg font-semibold text-navy">{ordered.length} {t('compare.trains')}</h2><p className="text-xs text-slate">{t('compare.scanningHint')}</p></div><Freshness observed={ordered[0].availability} now={now} className="sm:hidden" /></div>{ordered.map((result) => <TrainRow key={result.train.id} result={result} quota={selection.quota} trainClass={selection.trainClass} meaning={availabilityMeaning(result.availability.value)} actionLabel={t('compare.viewDetails')} href={`/train/${result.train.id}`} now={now} selected={selectedTrain?.number === result.train.number} />)}</section> : null}
    </main><ComparisonGuide /></div>
  </div>;
}
