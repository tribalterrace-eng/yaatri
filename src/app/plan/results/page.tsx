'use client';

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

export default function ComparePage() {
  const t = useT();
  const selection = useSessionStore((state) => state.searchSelection);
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

  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
    <div className="rounded-xl bg-navy p-4 text-white"><p className="text-sm text-white/85">{selection.from} to {selection.to} · {selection.trainClass} · {selection.quota}</p><h1 className="mt-1 text-2xl font-semibold">{t('compare.title')}</h1><DateStrip dates={dates} selected={selection.date} onSelect={(date) => setPartial({ date })} tone="navy" className="mt-4" /></div>
    <ClassQuotaSwitch classes={['SL', '3A', '2A', '1A', 'CC', 'EC']} selectedClass={selection.trainClass} onClassChange={(trainClass) => setPartial({ trainClass })} selectedQuota={selection.quota} onQuotaChange={(quota) => setPartial({ quota })} />
    <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Sort trains"><Chip selected={sort === 'best'} onClick={() => setSort('best')}>{t('compare.bestChance')}</Chip><Chip selected={sort === 'fastest'} onClick={() => setSort('fastest')}>{t('compare.fastest')}</Chip><Chip selected={sort === 'fare'} onClick={() => setSort('fare')}>{t('compare.lowestFare')}</Chip></div>
    {loading ? <div className="flex flex-col gap-3" aria-label="Loading trains"><Skeleton variant="card" /><Skeleton variant="card" /><Skeleton variant="card" /></div> : null}
    {error ? <ErrorState title={t('compare.errorTitle')} body={t('compare.errorBody')} preserved={['your search']} onRetry={() => setAttempt((value) => value + 1)} /> : null}
    {!loading && !error && ordered.length === 0 ? <EmptyState title={t('compare.emptyTitle')} body={t('compare.emptyBody')} action={{ label: t('compare.tryNextDay'), onClick: () => setPartial({ date: addDays(selection.date, 1) }) }} /> : null}
    {!loading && !error && ordered.length > 0 ? <section className="flex flex-col gap-3" aria-labelledby="results-heading"><div className="flex items-center justify-between gap-3"><h2 id="results-heading" className="text-lg font-semibold text-navy">{ordered.length} trains</h2><Freshness observed={ordered[0].availability} now={now} /></div>{ordered.map((result) => <TrainRow key={result.train.id} result={result} quota={selection.quota} trainClass={selection.trainClass} meaning={availabilityMeaning(result.availability.value)} actionLabel={t('compare.viewDetails')} href={`/train/${result.train.id}`} now={now} />)}</section> : null}
  </div>;
}
