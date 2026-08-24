'use client';

import { useEffect, useState } from 'react';
import { ArrowDownUp } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useT } from '@/lib/use-t';
import { QUOTAS, TRAIN_CLASSES, type SearchSelection, type Station } from '@/domain/rail/types';
import { useSessionStore } from '@/store/session';

function stationLabel(station: Station): string { return `${station.name} (${station.code})`; }

export default function PlanPage() {
  const router = useRouter();
  const t = useT();
  const saved = useSessionStore((state) => state.searchSelection);
  const recentSearches = useSessionStore((state) => state.recentSearches);
  const setSearchSelection = useSessionStore((state) => state.setSearchSelection);
  const addRecentSearch = useSessionStore((state) => state.addRecentSearch);
  const [selection, setSelection] = useState<SearchSelection>(saved);
  const [activeField, setActiveField] = useState<'from' | 'to' | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [stationError, setStationError] = useState('');
  const [stationLoading, setStationLoading] = useState(false);
  const [stationRequestError, setStationRequestError] = useState('');

  const activeValue = activeField ? selection[activeField] : '';
  useEffect(() => {
    if (!activeField || activeValue.trim().length < 2) return;
    const controller = new AbortController();
    fetch(`/api/stations?q=${encodeURIComponent(activeValue)}`, { signal: controller.signal })
      .then((response) => response.json().then((payload) => ({ response, payload })))
      .then(({ response, payload }) => { if (!response.ok || !payload.ok) throw new Error('station search failed'); setStations(payload.data); setStationLoading(false); })
      .catch(() => { if (!controller.signal.aborted) { setStations([]); setStationLoading(false); setStationRequestError(t('plan.stationsUnavailable')); } });
    return () => controller.abort();
  }, [activeField, activeValue, t]);
  const visibleStations = activeField && activeValue.trim().length >= 2 ? stations : [];

  function update<K extends keyof SearchSelection>(key: K, value: SearchSelection[K]) {
    const next = { ...selection, [key]: value };
    setSelection(next);
    setSearchSelection(next);
    if (key === 'from' || key === 'to') { setStations([]); setStationRequestError(''); setStationLoading(String(value).trim().length >= 2); }
    if (key === 'from' || key === 'to') setStationError('');
  }
  function chooseStation(station: Station) { if (activeField) update(activeField, station.code); setActiveField(null); setStations([]); }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selection.from === selection.to) { setStationError(t('plan.sameStationError')); return; }
    setSearchSelection(selection); addRecentSearch(selection); router.push('/plan/results');
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('plan.title')}</h1>
      <p className="mt-1 text-sm text-slate">{t('plan.description')}</p>
      <form className="mt-6 flex flex-col gap-4 rounded-xl border border-divider bg-white p-4 sm:p-6" onSubmit={submit}>
        <div className="relative"><Input label={t('plan.from')} value={selection.from} onFocus={() => setActiveField('from')} onChange={(event) => update('from', event.target.value.toUpperCase())} error={stationError} required role="combobox" aria-autocomplete="list" aria-expanded={activeField === 'from' && activeValue.length >= 2} aria-controls="station-suggestions" />{activeField === 'from' && visibleStations.length > 0 ? <StationOptions stations={visibleStations} onChoose={chooseStation} /> : null}</div>
        <Button variant="text" size="compact" className="self-center" aria-label="Swap origin and destination" onClick={() => { const next = { ...selection, from: selection.to, to: selection.from }; setSelection(next); setSearchSelection(next); }}><ArrowDownUp aria-hidden="true" size={18} />{t('plan.swap')}</Button>
        <div className="relative"><Input label={t('plan.to')} value={selection.to} onFocus={() => setActiveField('to')} onChange={(event) => update('to', event.target.value.toUpperCase())} error={stationError} required role="combobox" aria-autocomplete="list" aria-expanded={activeField === 'to' && activeValue.length >= 2} aria-controls="station-suggestions" />{activeField === 'to' && visibleStations.length > 0 ? <StationOptions stations={visibleStations} onChoose={chooseStation} /> : null}</div>
        <p aria-live="polite" className="text-sm text-slate">{stationLoading ? t('plan.loadingStations') : stationRequestError || (activeField && activeValue.length >= 2 && visibleStations.length === 0 ? t('plan.noStations') : '')}</p>
        <Input label={t('plan.date')} type="date" value={selection.date} onChange={(event) => update('date', event.target.value)} required />
        <div className="grid grid-cols-2 gap-3"><Select label={t('plan.class')} value={selection.trainClass} onChange={(event) => update('trainClass', event.target.value as SearchSelection['trainClass'])}>{TRAIN_CLASSES.map((trainClass) => <option key={trainClass}>{trainClass}</option>)}</Select><Select label={t('plan.quota')} value={selection.quota} onChange={(event) => update('quota', event.target.value as SearchSelection['quota'])}>{QUOTAS.map((quota) => <option key={quota}>{quota}</option>)}</Select></div>
        <Select label={t('plan.passengers')} value={selection.passengers} onChange={(event) => update('passengers', Number(event.target.value))}>{[1,2,3,4,5,6].map((count) => <option key={count} value={count}>{count}</option>)}</Select>
        <Button variant="primary" fullWidth type="submit">{t('action.search')}</Button>
      </form>
      {recentSearches.length > 0 ? <section className="mt-6" aria-labelledby="recent-searches"><h2 id="recent-searches" className="text-lg font-semibold text-navy">{t('plan.recentSearches')}</h2><div className="mt-3 flex flex-col gap-2">{recentSearches.map((search) => <button key={`${search.from}-${search.to}-${search.date}-${search.trainClass}`} type="button" onClick={() => { setSelection(search); setSearchSelection(search); }} className="min-h-11 rounded-lg border border-divider bg-white px-4 text-left text-sm text-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">{search.from} to {search.to} · {search.date} · {search.trainClass}</button>)}</div></section> : null}
    </div>
  );
}

function StationOptions({ stations, onChoose }: { stations: Station[]; onChoose: (station: Station) => void }) {
  return <ul id="station-suggestions" role="listbox" className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-divider bg-white shadow-lg">{stations.map((station) => <li key={station.id} role="option" aria-selected="false"><button type="button" className="min-h-11 w-full px-3 text-left text-sm text-slate hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]" onMouseDown={(event) => event.preventDefault()} onClick={() => onChoose(station)}>{stationLabel(station)} · {station.nameHi}</button></li>)}</ul>;
}
