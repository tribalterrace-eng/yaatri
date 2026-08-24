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
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('plan.title')}</h1>
        <p className="text-sm text-slate">{t('plan.description')}</p>
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column (8 cols): Main Search Form */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          <form className="flex flex-col gap-4 rounded-xl border border-divider bg-white p-4 sm:p-6 shadow-xs" onSubmit={submit}>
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

          {recentSearches.length > 0 ? (
            <section aria-labelledby="recent-searches" className="rounded-xl border border-divider bg-white p-5 shadow-xs">
              <h2 id="recent-searches" className="text-lg font-semibold text-navy">{t('plan.recentSearches')}</h2>
              <div className="mt-3 grid gap-2">
                {recentSearches.map((search) => (
                  <button
                    key={`${search.from}-${search.to}-${search.date}-${search.trainClass}`}
                    type="button"
                    onClick={() => { setSelection(search); setSearchSelection(search); }}
                    className="min-h-11 rounded-lg border border-divider bg-canvas px-4 py-2 text-left text-sm text-slate transition-colors hover:border-action/40 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    <span className="font-semibold text-navy">{search.from} → {search.to}</span> · {search.date} · Class {search.trainClass} · {search.quota}
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {/* Right Column (4 cols): Rail Travel Intelligence Sidebar */}
        <aside className="flex flex-col gap-5 lg:col-span-4" aria-label="Route Information">
          {/* Quick Route Shortcuts */}
          <div className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate">Popular Corridors</h3>
            <div className="mt-3 flex flex-col gap-2">
              {[
                { from: 'BCT', to: 'NDLS', name: 'Mumbai Central ↔ New Delhi', speed: 'Rajdhani / Vande Bharat · 15h 50m' },
                { from: 'NDLS', to: 'BSB', name: 'New Delhi ↔ Varanasi', speed: 'Vande Bharat Express · 8h 00m' },
                { from: 'MAS', to: 'SBC', name: 'Chennai ↔ Bengaluru', speed: 'Shatabdi Express · 4h 45m' },
              ].map((route) => (
                <button
                  key={route.from + route.to}
                  type="button"
                  onClick={() => {
                    const next = { ...selection, from: route.from, to: route.to };
                    setSelection(next);
                    setSearchSelection(next);
                  }}
                  className="group flex flex-col rounded-lg border border-divider p-3 text-left transition-colors hover:border-action hover:bg-canvas"
                >
                  <span className="text-xs font-bold text-navy group-hover:text-action">{route.name}</span>
                  <span className="text-[11px] text-slate">{route.speed}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quota Guide Card */}
          <div className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-navy">Quota Booking Rules</h3>
            <ul className="mt-3 flex flex-col gap-2.5 text-xs text-slate">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-action" />
                <span><strong>General (GN):</strong> Standard booking available 120 days in advance with full cancellation rights.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-orange" />
                <span><strong>Tatkal (TQ):</strong> Opens 10:00 AM (AC) & 11:00 AM (Non-AC) 1 day prior to journey.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-cnf" />
                <span><strong>Senior Citizen (SS):</strong> Lower berth priority for senior citizens and female travellers 45+.</span>
              </li>
            </ul>
          </div>

          {/* Scenic Rail Highlight */}
          <div className="overflow-hidden rounded-xl border border-divider bg-white shadow-xs">
            <div className="relative h-32 w-full bg-navy">
              <img
                src="/images/scenic/vande_bharat_mountain_valley.jpg"
                alt="Vande Bharat Mountain Valley"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 text-white">
                <p className="text-xs font-bold">Transparent Fare Policy</p>
                <p className="text-[10px] text-white/80">No hidden surge · Zero markup on direct Indian Railways fares</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StationOptions({ stations, onChoose }: { stations: Station[]; onChoose: (station: Station) => void }) {
  return <ul id="station-suggestions" role="listbox" className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-divider bg-white shadow-lg">{stations.map((station) => <li key={station.id} role="option" aria-selected="false"><button type="button" className="min-h-11 w-full px-3 text-left text-sm text-slate hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]" onMouseDown={(event) => event.preventDefault()} onClick={() => onChoose(station)}>{stationLabel(station)} · {station.nameHi}</button></li>)}</ul>;
}
