'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ClassQuotaSwitch } from '@/components/rail/ClassQuotaSwitch';
import { DateStrip } from '@/components/rail/DateStrip';
import { useT } from '@/lib/use-t';
import { addDays } from '@/lib/rail-display';
import { MultiCityLegBuilder } from '@/components/plan/MultiCityLegBuilder';
import { ReturnDatePicker } from '@/components/plan/ReturnDatePicker';
import { TripTypeTabs } from '@/components/plan/TripTypeTabs';
import { TRAIN_CLASSES, type SearchSelection, type Station, type TripType } from '@/domain/rail/types';
import { useSessionStore } from '@/store/session';

function stationLabel(station: Station): string { return `${station.name} (${station.code})`; }

/**
 * Resolves the full name for a station code from the same `/api/stations`
 * source the combobox already uses, matched exactly on `code` so a partial
 * typed query never renders the wrong station's name underneath the field.
 */
function useStationName(code: string): string | null {
  const [name, setName] = useState<string | null>(null);
  const query = code.trim();
  useEffect(() => {
    if (!query) return undefined;
    const controller = new AbortController();
    fetch(`/api/stations?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then((response) => response.json().then((payload) => ({ response, payload })))
      .then(({ response, payload }) => {
        if (!response.ok || !payload.ok) { setName(null); return; }
        const match = (payload.data as Station[]).find(
          (station) => station.code.toLocaleUpperCase() === query.toLocaleUpperCase(),
        );
        setName(match ? match.name : null);
      })
      .catch(() => { if (!controller.signal.aborted) setName(null); });
    return () => controller.abort();
  }, [query]);
  return query ? name : null;
}

export default function PlanPage() {
  const router = useRouter();
  const t = useT();
  const saved = useSessionStore((state) => state.searchSelection);
  const recentSearches = useSessionStore((state) => state.recentSearches);
  const setSearchSelection = useSessionStore((state) => state.setSearchSelection);
  const addRecentSearch = useSessionStore((state) => state.addRecentSearch);
  const [selection, setSelection] = useState<SearchSelection>(saved);
  const [tripType, setTripType] = useState<TripType>(saved.tripType ?? 'one-way');
  const [returnDate, setReturnDate] = useState<string>(saved.returnDate ?? addDays(saved.date, 3));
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

  const fromName = useStationName(selection.from);
  const toName = useStationName(selection.to);
  const dates = useMemo(() => [-2, -1, 0, 1, 2].map((offset) => addDays(selection.date, offset)), [selection.date]);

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
    if (tripType !== 'multi-city' && selection.from === selection.to) { setStationError(t('plan.sameStationError')); return; }
    const updatedSelection: SearchSelection = {
      ...selection,
      tripType,
      returnDate: tripType === 'return' ? returnDate : null,
    };
    setSearchSelection(updatedSelection);
    addRecentSearch(updatedSelection);
    router.push('/plan/results');
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('plan.title')}</h1>
      <p className="mt-1 text-sm text-slate">{t('plan.description')}</p>
      <form className="mt-6 flex flex-col gap-4 rounded-xl border border-divider bg-white p-4 sm:p-6" onSubmit={submit}>
        <TripTypeTabs
          activeType={tripType}
          onChange={(type) => {
            setTripType(type);
            update('tripType', type);
          }}
        />

        {tripType === 'multi-city' ? (
          <MultiCityLegBuilder
            legs={selection.legs ?? [{ from: selection.from, to: selection.to, date: selection.date }]}
            baseDate={selection.date}
            onChangeLegs={(legs) => update('legs', legs)}
          />
        ) : (
          <>
            <div className="relative">
              <Input label={t('plan.from')} value={selection.from} onFocus={() => setActiveField('from')} onChange={(event) => update('from', event.target.value.toUpperCase())} error={stationError} required role="combobox" aria-autocomplete="list" aria-expanded={activeField === 'from' && activeValue.length >= 2} aria-controls="station-suggestions" />
              {fromName ? <p className="mt-1 text-xs text-slate">{fromName}</p> : null}
              {activeField === 'from' && visibleStations.length > 0 ? <StationOptions stations={visibleStations} onChoose={chooseStation} /> : null}
            </div>
            <Button variant="text" size="compact" className="self-center" aria-label="Swap origin and destination" onClick={() => { const next = { ...selection, from: selection.to, to: selection.from }; setSelection(next); setSearchSelection(next); }}><ArrowDownUp aria-hidden="true" size={18} />{t('plan.swap')}</Button>
            <div className="relative">
              <Input label={t('plan.to')} value={selection.to} onFocus={() => setActiveField('to')} onChange={(event) => update('to', event.target.value.toUpperCase())} error={stationError} required role="combobox" aria-autocomplete="list" aria-expanded={activeField === 'to' && activeValue.length >= 2} aria-controls="station-suggestions" />
              {toName ? <p className="mt-1 text-xs text-slate">{toName}</p> : null}
              {activeField === 'to' && visibleStations.length > 0 ? <StationOptions stations={visibleStations} onChoose={chooseStation} /> : null}
            </div>
            <p aria-live="polite" className="text-sm text-slate">{stationLoading ? t('plan.loadingStations') : stationRequestError || (activeField && activeValue.length >= 2 && visibleStations.length === 0 ? t('plan.noStations') : '')}</p>
            <div className="flex flex-col gap-1.5">
              <span id="plan-date-label" className="text-[13px] font-medium text-ink">{t('plan.date')}</span>
              <div role="group" aria-labelledby="plan-date-label"><DateStrip dates={dates} selected={selection.date} onSelect={(date) => update('date', date)} tone="light" /></div>
            </div>

            {tripType === 'return' ? (
              <ReturnDatePicker
                departureDate={selection.date}
                returnDate={returnDate}
                onSelectReturnDate={setReturnDate}
              />
            ) : null}
          </>
        )}

        <ClassQuotaSwitch classes={TRAIN_CLASSES} selectedClass={selection.trainClass} onClassChange={(trainClass) => update('trainClass', trainClass)} selectedQuota={selection.quota} onQuotaChange={(quota) => update('quota', quota)} />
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
