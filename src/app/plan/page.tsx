'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownUp, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ClassQuotaSwitch } from '@/components/rail/ClassQuotaSwitch';
import { DateStrip } from '@/components/rail/DateStrip';
import { useT } from '@/lib/use-t';
import { addDays } from '@/lib/rail-display';
import { ConsequencePreview } from '@/components/plan/ConsequencePreview';
import { MultiCityLegBuilder } from '@/components/plan/MultiCityLegBuilder';
import { ReturnDatePicker } from '@/components/plan/ReturnDatePicker';
import { TripTypeTabs } from '@/components/plan/TripTypeTabs';
import { ArpCalendarModal } from '@/components/plan/ArpCalendarModal';
import { ArpWindowNote } from '@/components/plan/ArpWindowNote';
import {
  resolveSafeSearchSelection,
  validateDepartureDate,
  validateLegs,
  validateReturnDate,
} from '@/components/plan/searchValidation';
import { TRAIN_CLASSES, type SearchSelection, type Station, type TrainClass, type TripType } from '@/domain/rail/types';
import { useShallow } from 'zustand/react/shallow';
import { useSessionStore, type SessionStore } from '@/store/session';

function stationLabel(station: Station): string { return `${station.name} (${station.code})`; }

const QUOTA_LABEL: Record<string, string> = {
  GN: 'General',
  TQ: 'Tatkal',
  LD: 'Ladies',
  SS: 'Senior citizen',
  FT: 'Foreign Tourist',
};

/** Explains only the currently selected quota (Part 2 Stage 3) — never every quota at once. */
const QUOTA_DESCRIPTION: Record<string, string> = {
  GN: 'The default quota. Its booking window comes from the simulated advance-reservation rule shown above.',
  TQ: 'A late-release quota. This prototype does not simulate Tatkal opening times — treat its window as unknown.',
  LD: 'Reserved for women travelling alone or in a group. Berth allocation is simulated and not guaranteed.',
  SS: 'A preference quota for senior citizens. Berth allocation is not simulated here, so no allocation outcome is guaranteed.',
  FT: 'A simulated long-window quota for foreign tourists. Not a statement of real operator policy.',
};

/** Explains only the currently selected class. */
const CLASS_DESCRIPTION: Record<TrainClass, string> = {
  SL: 'Sleeper — non-AC berths, the most affordable reserved class.',
  '3A': 'AC 3-tier — air-conditioned berths, three to a bay.',
  '2A': 'AC 2-tier — air-conditioned berths, two to a bay, more space per berth.',
  '1A': 'AC First Class — private or semi-private cabins, the highest comfort tier.',
  CC: 'AC Chair Car — reserved reclining seats for day travel.',
  EC: 'Executive Chair Car — wider reclining seats, typically on Shatabdi/Vande Bharat services.',
};

function longDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[m - 1]} ${y}`;
}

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

export interface PlanPageProps {
  /** Injected in tests so IST boundary behaviour is deterministic — never real wall-clock time. */
  readonly now?: Date;
}

export default function PlanPage({ now }: PlanPageProps = {}) {
  const router = useRouter();
  const t = useT();
  const tripTypeLabel: Record<TripType, string> = {
    'one-way': t('plan.tripOneWay'),
    return: t('plan.tripReturn'),
    'multi-city': t('plan.tripMultiCity'),
  };
  const { saved, recentSearches, setSearchSelection, addRecentSearch, selectedTrain } =
    useSessionStore(
      useShallow((state) => ({
        saved: state.searchSelection,
        recentSearches: state.recentSearches,
        setSearchSelection: state.setSearchSelection,
        addRecentSearch: state.addRecentSearch,
        selectedTrain: state.selectedTrain,
      })),
    );

  // Part 1 §2/§3: a persisted date may have expired since it was saved. Fix
  // it up once, synchronously, before first paint — origin, destination,
  // class, quota and passenger count are preserved; only the date moves.
  const [initialResolution] = useState(() => resolveSafeSearchSelection(saved, now));
  const [selection, setSelection] = useState<SearchSelection>(initialResolution.selection);
  const [staleDateNotice, setStaleDateNotice] = useState<string | null>(
    initialResolution.wasCorrected
      ? `Your saved date, ${saved.date}, is no longer bookable (${initialResolution.reason}). We moved it to ${initialResolution.selection.date} — pick a different date below if you'd prefer.`
      : null,
  );

  useEffect(() => {
    if (initialResolution.wasCorrected) {
      setSearchSelection(initialResolution.selection);
    }
    // Runs once, against the resolution computed at first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [tripType, setTripType] = useState<TripType>(initialResolution.selection.tripType ?? 'one-way');
  const [journeyTypeOpen, setJourneyTypeOpen] = useState(tripType !== 'one-way');
  const [returnDate, setReturnDate] = useState<string>(initialResolution.selection.returnDate ?? addDays(initialResolution.selection.date, 3));
  // Start broad: class is a concrete, persisted search constraint, but the
  // planning surface should immediately show every available class so the
  // passenger can narrow it intentionally rather than mistaking 3A for a
  // default recommendation.
  const [preferencesOpen, setPreferencesOpen] = useState(true);
  const [activeField, setActiveField] = useState<'from' | 'to' | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [stationError, setStationError] = useState('');
  const [stationLoading, setStationLoading] = useState(false);
  const [stationRequestError, setStationRequestError] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const dateSectionRef = useRef<HTMLDivElement>(null);
  const returnSectionRef = useRef<HTMLDivElement>(null);
  const legsSectionRef = useRef<HTMLDivElement>(null);

  // A pre-hydration first render (server, and the client's first paint before
  // zustand/persist has finished reading localStorage) can only ever see the
  // store's non-persisted default — that's what `saved`/`initialResolution`
  // above captured. Once persistence confirms it has hydrated, adopt whatever
  // it actually loaded, exactly once, so the form doesn't stay stuck showing
  // that pre-hydration default forever. This never touches the DOM during
  // render: it's a post-mount effect, so it can't cause a server/client
  // hydration mismatch.
  const hasAdoptedHydrationRef = useRef(false);
  // Flipped by every user-driven change to selection/tripType/returnDate (see
  // markUserEdited) so a late-finishing hydration can never clobber
  // something the passenger already changed in this session.
  const userEditedRef = useRef(false);
  function markUserEdited() {
    userEditedRef.current = true;
  }

  useEffect(() => {
    function adoptFromHydration(state: SessionStore) {
      if (hasAdoptedHydrationRef.current) return;
      hasAdoptedHydrationRef.current = true;
      if (userEditedRef.current) return;

      const persisted = state.searchSelection;
      // Nothing changed since the value already reflected on screen — either
      // there was nothing new to load, or the render-time resolution above
      // already applied it (and possibly already persisted a correction).
      if (JSON.stringify(persisted) === JSON.stringify(initialResolution.selection)) return;

      const resolved = resolveSafeSearchSelection(persisted, now);
      setSelection(resolved.selection);
      setTripType(resolved.selection.tripType ?? 'one-way');
      setReturnDate(resolved.selection.returnDate ?? addDays(resolved.selection.date, 3));
      setFormError(null);
      setStaleDateNotice(
        resolved.wasCorrected
          ? `Your saved date, ${persisted.date}, is no longer bookable (${resolved.reason}). We moved it to ${resolved.selection.date} — pick a different date below if you'd prefer.`
          : null,
      );
      if (resolved.wasCorrected) {
        setSearchSelection(resolved.selection);
      }
    }

    if (useSessionStore.persist.hasHydrated()) {
      adoptFromHydration(useSessionStore.getState());
    }
    return useSessionStore.persist.onFinishHydration(adoptFromHydration);
    // Reacts only to the store's own rehydration transition, once — see the
    // hasAdoptedHydrationRef/userEditedRef guards above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // Part 1 §5/§6: revalidated live, on every render — so a train pick or a
  // quota switch that shortens the window is caught immediately, not only
  // at submit time.
  const departureValidation = useMemo(
    () =>
      validateDepartureDate({
        date: selection.date,
        originStation: selection.from,
        quota: selection.quota,
        trainNumber: selectedTrain?.number,
        now,
      }),
    [selection.date, selection.from, selection.quota, selectedTrain, now],
  );

  const legsValidation = useMemo(
    () => validateLegs(selection.legs ?? [], selection.quota, now),
    [selection.legs, selection.quota, now],
  );

  const routeAndDateValid =
    tripType === 'multi-city'
      ? (selection.legs ?? []).length > 0 && legsValidation.allowed
      : selection.from.trim().length > 0 &&
        selection.to.trim().length > 0 &&
        selection.from !== selection.to &&
        departureValidation.allowed;

  function update<K extends keyof SearchSelection>(key: K, value: SearchSelection[K]) {
    markUserEdited();
    const next = { ...selection, [key]: value };
    setSelection(next);
    setSearchSelection(next);
    if (key === 'from' || key === 'to') { setStations([]); setStationRequestError(''); setStationLoading(String(value).trim().length >= 2); }
    if (key === 'from' || key === 'to') setStationError('');
    if (key === 'date') { setStaleDateNotice(null); setFormError(null); }
  }
  function chooseStation(station: Station) { if (activeField) update(activeField, station.code); setActiveField(null); setStations([]); }

  function restoreRecentSearch(search: SearchSelection) {
    markUserEdited();
    const resolved = resolveSafeSearchSelection(search, now);
    setSelection(resolved.selection);
    setSearchSelection(resolved.selection);
    setTripType(resolved.selection.tripType ?? 'one-way');
    setReturnDate(resolved.selection.returnDate ?? addDays(resolved.selection.date, 3));
    setFormError(null);
    setStaleDateNotice(
      resolved.wasCorrected
        ? `That saved search's date, ${search.date}, is no longer bookable (${resolved.reason}). We moved it to ${resolved.selection.date} — pick a different date below if you'd prefer.`
        : null,
    );
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (tripType !== 'multi-city' && selection.from === selection.to) {
      setStationError(t('plan.sameStationError'));
      return;
    }

    if (tripType === 'multi-city') {
      const legs = selection.legs ?? [];
      const result = validateLegs(legs, selection.quota, now);
      if (legs.length === 0 || !result.allowed) {
        const index = result.firstInvalidIndex;
        setFormError(
          index !== null
            ? `Leg ${index + 1} isn't bookable: ${result.reasons[index]}.`
            : 'Add at least one journey leg before searching.',
        );
        legsSectionRef.current?.focus();
        return;
      }
    } else {
      const departure = validateDepartureDate({
        date: selection.date,
        originStation: selection.from,
        quota: selection.quota,
        trainNumber: selectedTrain?.number,
        now,
      });
      if (!departure.allowed) {
        setFormError(`Your journey date isn't bookable: ${departure.reason}.`);
        dateSectionRef.current?.focus();
        return;
      }

      if (tripType === 'return') {
        const ret = validateReturnDate({
          returnDate,
          departureDate: selection.date,
          originStation: selection.to,
          quota: selection.quota,
          now,
        });
        if (!ret.allowed) {
          setFormError(`Your return date isn't bookable: ${ret.reason}.`);
          returnSectionRef.current?.focus();
          return;
        }
      }
    }

    setFormError(null);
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
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('plan.title')}</h1>
        <p className="text-sm text-slate">{t('plan.description')}</p>
      </div>

      <div data-plan-workspace className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Column (8 cols): Main Search Form */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          <form className="flex flex-col gap-4 rounded-xl border border-divider bg-white p-4 sm:p-6" onSubmit={submit} noValidate>
            {staleDateNotice ? (
              <div role="status" className="rounded-lg border border-orange/40 bg-warm-context p-3 text-sm text-navy">
                <p className="font-semibold">Your saved date needed updating</p>
                <p className="mt-1 text-xs leading-5 text-slate">{staleDateNotice}</p>
              </div>
            ) : null}

            {formError ? (
              <div role="alert" className="rounded-lg border border-error/40 bg-emergency-surface p-3 text-sm font-semibold text-emergency">
                {formError}
              </div>
            ) : null}

            {/* Stage 1 — Journey intent. Return/Multi City live behind a secondary disclosure so they never compete with the primary one-way flow. */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-slate">{t('plan.journeyType')}</span>
                <p className="text-sm font-semibold text-navy">{tripTypeLabel[tripType]}</p>
              </div>
              <button
                type="button"
                aria-expanded={journeyTypeOpen}
                aria-controls="journey-type-panel"
                onClick={() => setJourneyTypeOpen((value) => !value)}
                className="flex min-h-11 items-center gap-1 rounded-lg px-3 text-xs font-semibold text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                {t('plan.moreJourneyTypes')}
                <ChevronDown aria-hidden="true" size={16} className={journeyTypeOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
              </button>
            </div>

            {journeyTypeOpen ? (
              <div id="journey-type-panel">
                <TripTypeTabs
                  activeType={tripType}
                  onChange={(type) => {
                    setTripType(type);
                    update('tripType', type);
                  }}
                />
              </div>
            ) : null}

            {tripType === 'multi-city' ? (
              <div ref={legsSectionRef} tabIndex={-1} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]">
                <MultiCityLegBuilder
                  legs={selection.legs ?? [{ from: selection.from, to: selection.to, date: selection.date }]}
                  baseDate={selection.date}
                  quota={selection.quota}
                  now={now}
                  onChangeLegs={(legs) => update('legs', legs)}
                />
              </div>
            ) : (
              <>
                <div
                  role="group"
                  aria-label={t('plan.route')}
                  className="grid grid-cols-[minmax(0,1fr)_2.75rem] grid-rows-2 items-end gap-x-2 gap-y-3 rounded-xl border border-divider bg-canvas/40 p-3 sm:grid-cols-[minmax(0,1fr)_2.75rem_minmax(0,1fr)] sm:grid-rows-1"
                >
                  <div className="relative col-start-1 row-start-1">
                    <Input label={t('plan.from')} value={selection.from} onFocus={() => setActiveField('from')} onChange={(event) => update('from', event.target.value.toUpperCase())} error={stationError} required role="combobox" aria-autocomplete="list" aria-expanded={activeField === 'from' && activeValue.length >= 2} aria-controls="station-suggestions" />
                    {fromName ? <p className="mt-1 text-xs text-slate">{fromName}</p> : null}
                    {activeField === 'from' && visibleStations.length > 0 ? <StationOptions stations={visibleStations} onChoose={chooseStation} /> : null}
                  </div>
                  <div className="relative col-start-2 row-span-2 row-start-1 flex min-h-11 items-center justify-center self-stretch sm:row-span-1">
                    <span aria-hidden="true" className="absolute bottom-1 top-1 w-px bg-divider sm:bottom-auto sm:left-0 sm:right-0 sm:top-1/2 sm:h-px sm:w-auto" />
                    <button
                      type="button"
                      aria-label={t('plan.swapRoute')}
                      onClick={() => { markUserEdited(); const next = { ...selection, from: selection.to, to: selection.from }; setSelection(next); setSearchSelection(next); }}
                      className="relative z-10 flex h-11 w-11 items-center justify-center rounded-lg border border-divider bg-white text-action transition-colors hover:border-action/40 hover:bg-warm-context focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2"
                    >
                      <ArrowDownUp aria-hidden="true" size={18} />
                    </button>
                  </div>
                  <div className="relative col-start-1 row-start-2 sm:col-start-3 sm:row-start-1">
                    <Input label={t('plan.to')} value={selection.to} onFocus={() => setActiveField('to')} onChange={(event) => update('to', event.target.value.toUpperCase())} error={stationError} required role="combobox" aria-autocomplete="list" aria-expanded={activeField === 'to' && activeValue.length >= 2} aria-controls="station-suggestions" />
                    {toName ? <p className="mt-1 text-xs text-slate">{toName}</p> : null}
                    {activeField === 'to' && visibleStations.length > 0 ? <StationOptions stations={visibleStations} onChoose={chooseStation} /> : null}
                  </div>
                </div>
                <p aria-live="polite" className="text-sm text-slate">{stationLoading ? t('plan.loadingStations') : stationRequestError || (activeField && activeValue.length >= 2 && visibleStations.length === 0 ? t('plan.noStations') : '')}</p>
                <div ref={dateSectionRef} tabIndex={-1} className="flex flex-col gap-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]">
                  <div className="flex items-center justify-between">
                    <span id="plan-date-label" className="text-[13px] font-medium text-ink">{t('plan.date')}</span>
                    <button
                      type="button"
                      onClick={() => setCalendarOpen(true)}
                      className="inline-flex items-center min-h-11 px-3 text-xs font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded"
                    >
                      Full Calendar & ARP Rules
                    </button>
                  </div>
                  <div role="group" aria-labelledby="plan-date-label">
                    <DateStrip
                      dates={dates}
                      selected={selection.date}
                      onSelect={(date) => update('date', date)}
                      tone="light"
                      getDisabledReason={(date) => {
                        const validation = validateDepartureDate({
                          date,
                          originStation: selection.from,
                          quota: selection.quota,
                          trainNumber: selectedTrain?.number,
                          now,
                        });
                        return validation.allowed ? null : validation.reason;
                      }}
                    />
                  </div>
                  {!departureValidation.allowed ? (
                    <p role="alert" className="text-xs font-semibold text-emergency">
                      {longDate(selection.date)} is no longer bookable: {departureValidation.reason}. Pick a different date.
                    </p>
                  ) : null}
                  <ArpWindowNote
                    originStation={selection.from}
                    quota={selection.quota}
                    trainNumber={selectedTrain?.number}
                    trainName={selectedTrain?.name}
                    now={now}
                  />
                </div>

                <ArpCalendarModal
                  open={calendarOpen}
                  onClose={() => setCalendarOpen(false)}
                  selectedDate={selection.date}
                  onSelectDate={(d) => update('date', d)}
                  originStation={selection.from}
                  quota={selection.quota}
                  trainNumber={selectedTrain?.number}
                  trainName={selectedTrain?.name}
                  now={now}
                />

                {tripType === 'return' ? (
                  <div ref={returnSectionRef} tabIndex={-1} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]">
                    <ReturnDatePicker
                      departureDate={selection.date}
                      returnDate={returnDate}
                      onSelectReturnDate={(date) => { markUserEdited(); setReturnDate(date); }}
                      originStation={selection.to}
                      quota={selection.quota}
                      now={now}
                    />
                  </div>
                ) : null}
              </>
            )}

            {/* Stage 2 — Traveller context: only once the route and date are valid. */}
            {routeAndDateValid ? (
              <div className="flex flex-col gap-1.5 border-t border-divider pt-4">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate">{t('plan.travellers')}</span>
                <Select label={t('plan.passengers')} value={selection.passengers} onChange={(event) => update('passengers', Number(event.target.value))}>
                  {[1, 2, 3, 4, 5, 6].map((count) => <option key={count} value={count}>{count}</option>)}
                </Select>
              </div>
            ) : null}

            {/* Stage 3 — Travel preferences, collapsed by default; the header always shows what is currently selected. */}
            {routeAndDateValid ? (
              <div className="rounded-lg border border-divider">
                <button
                  type="button"
                  aria-expanded={preferencesOpen}
                  aria-controls="travel-preferences-panel"
                  onClick={() => setPreferencesOpen((value) => !value)}
                  className="flex min-h-11 w-full items-center justify-between gap-2 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                >
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-slate">{t('plan.travelPreferences')}</span>
                    <span className="block text-sm font-semibold text-navy">
                      Class {selection.trainClass} · {QUOTA_LABEL[selection.quota] ?? selection.quota}
                    </span>
                  </span>
                  <ChevronDown aria-hidden="true" size={18} className={preferencesOpen ? 'rotate-180 transition-transform text-slate' : 'transition-transform text-slate'} />
                </button>
                {preferencesOpen ? (
                  <div id="travel-preferences-panel" className="flex flex-col gap-3 border-t border-divider p-3">
                    <ClassQuotaSwitch classes={TRAIN_CLASSES} selectedClass={selection.trainClass} onClassChange={(trainClass) => update('trainClass', trainClass)} selectedQuota={selection.quota} onQuotaChange={(quota) => update('quota', quota)} />
                    <p className="text-xs text-slate">{CLASS_DESCRIPTION[selection.trainClass]}</p>
                    <p className="text-xs text-slate">{QUOTA_DESCRIPTION[selection.quota] ?? 'Simulated quota — booking window comes from the ARP rule shown above.'}</p>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Stage 4 — Consequence preview, inline for the mobile single-column flow so it always lands before Search. The desktop side panel carries the equivalent at lg and up. */}
            {routeAndDateValid ? (
              <div className="lg:hidden">
                <ConsequencePreview selection={selection} tripType={tripType} returnDate={returnDate} selectedTrain={selectedTrain} now={now} />
              </div>
            ) : null}

            <Button variant="primary" fullWidth type="submit">{t('action.search')}</Button>
          </form>

          {recentSearches.length > 0 ? (
            <section aria-labelledby="recent-searches" className="rounded-xl border border-divider bg-white p-5">
              <h2 id="recent-searches" className="text-lg font-semibold text-navy">{t('plan.recentSearches')}</h2>
              <div className="mt-3 grid gap-2">
                {recentSearches.map((search, idx) => (
                  <button
                    key={`${search.from}-${search.to}-${search.date}-${search.trainClass}-${search.quota}-${idx}`}
                    type="button"
                    onClick={() => restoreRecentSearch(search)}
                    className="min-h-11 rounded-lg border border-divider bg-canvas px-4 py-2 text-left text-sm text-slate transition-colors hover:border-action/40 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    <span className="font-semibold text-navy">{search.from} → {search.to}</span> · {search.date} · Class {search.trainClass} · {search.quota}
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {/* Right Column (4 cols): route context, ARP window and decision guidance — never marketing. */}
        <aside className="flex flex-col gap-5 lg:col-span-4" aria-label="Route and booking guidance">
          <div className="rounded-xl border border-divider bg-white p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate">Your route</h3>
            <p className="mt-2 text-lg font-semibold text-navy">
              {selection.from || '—'} <span aria-hidden="true">→</span> {selection.to || '—'}
            </p>
            <p className="mt-1 text-sm text-slate">
              {longDate(selection.date)}
              {tripType === 'return' ? ` · returning ${longDate(returnDate)}` : ''}
            </p>
            <div className="mt-3 border-t border-divider pt-3">
              <ArpWindowNote
                originStation={selection.from}
                quota={selection.quota}
                trainNumber={selectedTrain?.number}
                trainName={selectedTrain?.name}
                now={now}
              />
            </div>
          </div>

          {routeAndDateValid ? (
            <ConsequencePreview
              selection={selection}
              tripType={tripType}
              returnDate={returnDate}
              selectedTrain={selectedTrain}
              now={now}
              className="hidden lg:flex"
            />
          ) : (
            <div className="rounded-xl border border-divider bg-white p-5">
              <h3 className="text-sm font-bold text-navy">Decision guidance</h3>
              <ul className="mt-2 flex list-disc flex-col gap-2 pl-4 text-xs text-slate">
                <li>Choose two different stations and a bookable date to continue.</li>
                <li>Passengers, class and quota appear once your route and date are valid.</li>
                <li>Everything shown after Search is simulated demo data, not a live railway feed.</li>
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function StationOptions({ stations, onChoose }: { stations: Station[]; onChoose: (station: Station) => void }) {
  return <ul id="station-suggestions" role="listbox" className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-divider bg-white shadow-lg">{stations.map((station) => <li key={station.id} role="option" aria-selected="false"><button type="button" className="min-h-11 w-full px-3 text-left text-sm text-slate hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]" onMouseDown={(event) => event.preventDefault()} onClick={() => onChoose(station)}>{stationLabel(station)} · {station.nameHi}</button></li>)}</ul>;
}
