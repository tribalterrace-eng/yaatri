'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClassQuotaSwitch } from '@/components/rail/ClassQuotaSwitch';
import { Freshness } from '@/components/rail/Freshness';
import { StatusExplained } from '@/components/rail/StatusExplained';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useT } from '@/lib/use-t';
import { bookingMachine } from '@/domain/booking/machine';
import type { BookingDraft } from '@/domain/booking/types';
import { type FareQuote, type Train, type TrainSearchResult, type TrainClass } from '@/domain/rail/types';
import { demoId, formatINR } from '@/domain/shared/primitives';
import { availabilityMeaning } from '@/lib/rail-display';
import { clockInstant } from '@/domain/rail/service';
import { useSessionStore } from '@/store/session';

const SCHEMATICS: Record<TrainClass, string> = { SL: 'sleeper.svg', '3A': '3a-ac-three-tier.svg', '2A': '2a-ac-two-tier.svg', '1A': '1a-first-ac.svg', CC: 'chair-car-cc.svg', EC: 'executive-chair-car-ec.svg' };

function stopTime(departsAt: string, offset: number | null): string { if (offset === null) return '—'; const [hours, minutes] = departsAt.split(':').map(Number); const total = hours * 60 + minutes + offset; return `${String(Math.floor((total % 1440) / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`; }

function stopTiming(departsAt: string, arrivalOffsetMin: number | null, departureOffsetMin: number | null): string {
  const arrival = arrivalOffsetMin === null ? null : `Arr ${stopTime(departsAt, arrivalOffsetMin)}`;
  const departure = departureOffsetMin === null ? null : `Dep ${stopTime(departsAt, departureOffsetMin)}`;
  return [arrival, departure].filter(Boolean).join(' · ');
}

function currentDetailRequest(requestKey: string) {
  const [trainId, trainClass] = requestKey.split('|');
  const state = useSessionStore.getState();
  const selection = { ...state.searchSelection, trainClass: trainClass as TrainClass };
  return { trainId, selection, session: { scenarioId: state.session.scenarioId, clockMin: state.session.clockMin } };
}

export function TrainDetail({ train }: { train: Train }) {
  const router = useRouter(); const t = useT(); const selection = useSessionStore((s) => s.searchSelection); const session = useSessionStore((s) => s.session); const savedPassengers = useSessionStore((s) => s.savedPassengers); const saveDraft = useSessionStore((s) => s.saveDraft); const setSelectedTrain = useSessionStore((s) => s.setSelectedTrain); const setSearchSelection = useSessionStore((s) => s.setSearchSelection);
  const [attempt, setAttempt] = useState(0); const [loaded, setLoaded] = useState<{ key: string; quote: FareQuote; result: TrainSearchResult } | null>(null); const [errorKey, setErrorKey] = useState<string | null>(null);
  // Opening a train's detail is the selection event: date eligibility is
  // re-run against it so a train-specific window can refine the calendar.
  useEffect(() => {
    setSelectedTrain({ number: train.number, name: train.name });
  }, [train.number, train.name, setSelectedTrain]);
  const trainClass = train.classes.includes(selection.trainClass) ? selection.trainClass : train.classes[0];
  const requestKey = `${train.id}|${trainClass}|${selection.from}|${selection.to}|${selection.date}|${selection.quota}|${selection.passengers}|${session.scenarioId}|${session.clockMin}|${attempt}`;
  useEffect(() => { const controller = new AbortController(); const request = currentDetailRequest(requestKey); Promise.all([fetch('/api/journeys/search', { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...request.selection, session: request.session }) }), fetch('/api/quotes', { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request) })]).then(async ([a,b]) => { const [search, fare] = await Promise.all([a.json(), b.json()]); const found = search.ok && (search.data as TrainSearchResult[]).find((x) => x.train.id === request.trainId); if (!a.ok || !b.ok || !fare.ok || !found) throw new Error('unavailable'); if (!controller.signal.aborted) { setLoaded({ key: requestKey, result: found, quote: fare.data }); setErrorKey(null); } }).catch(() => { if (!controller.signal.aborted) setErrorKey(requestKey); }); return () => controller.abort(); }, [requestKey]);
  const decision = loaded?.key === requestKey ? loaded : null; const quote = decision?.quote ?? null; const result = decision?.result ?? null; const error = errorKey === requestKey; const loading = !error && !decision; const now = clockInstant(session); const confidence = result?.availability.confidence && result.availability.basis ? { level: result.availability.confidence, basis: result.availability.basis } : undefined;
  /** Deterministic id: re-entering the same journey resumes one draft rather than forking a new one. */
  const startBooking = (fare: FareQuote) => {
    const id = demoId('draft', `${train.number}-${selection.date}-${trainClass}-${selection.quota}`);
    const at = clockInstant(session);
    const draft: BookingDraft = { id, state: bookingMachine.next('DRAFT', 'quote'), selection: { ...selection, trainClass }, trainId: train.id, passengers: savedPassengers.slice(0, selection.passengers), boardingPoint: selection.from, contactMobileMasked: '', quote: fare, createdAt: at, updatedAt: at };
    saveDraft(draft);
    router.push(`/book/${id}/passengers`);
  };
  return <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6"><div><p className="tabular-nums text-sm text-slate">{train.number}</p><h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{train.name}</h1><p className="mt-1 text-sm text-slate">Departs {train.departsAt} IST · Simulated schedule</p></div><section className="rounded-xl border border-divider bg-white p-4"><h2 className="text-xl font-semibold text-navy">{t('train.routeAndTimings')}</h2><ol className="mt-4 flex flex-col">{train.stops.map((stop) => <li key={stop.stationCode} className="grid grid-cols-[120px_1fr] gap-3 py-2 text-sm text-slate"><span className="tabular-nums">{stopTiming(train.departsAt, stop.arrivalOffsetMin, stop.departureOffsetMin)}</span><span><strong className="text-navy">{stop.stationCode}</strong>{stop.haltMin ? ` · ${stop.haltMin} min halt` : ''}{stop.foodDelivery ? ` · ${t('train.foodDelivery')}` : ''}</span></li>)}</ol></section><section className="rounded-xl border border-divider bg-white p-4"><h2 className="text-xl font-semibold text-navy">{t('train.classesAndBerth')}</h2><ClassQuotaSwitch className="mt-3" classes={train.classes} selectedClass={trainClass} onClassChange={(nextClass) => setSearchSelection({ ...selection, trainClass: nextClass })} selectedQuota={selection.quota} onQuotaChange={(quota) => setSearchSelection({ ...selection, quota })} /><Image className="mt-4 w-full rounded-lg border border-divider" src={`/images/berths/${SCHEMATICS[trainClass]}`} alt={`${trainClass} berth explanatory schematic`} width={720} height={360} /><p className="mt-2 text-xs text-slate">{t('train.schematicNote')}</p></section><section className="rounded-xl border border-divider bg-white p-4"><h2 className="text-xl font-semibold text-navy">{t('train.quotaAndAvailability')}</h2>{loading ? <Skeleton className="mt-4" /> : null}{result ? <><StatusExplained className="mt-4" band={result.availability.value} meaning={availabilityMeaning(result.availability.value)} confidence={confidence} /><Freshness className="mt-3" observed={result.availability} now={now} /></> : null}</section><section className="rounded-xl border border-divider bg-white p-4"><h2 className="text-xl font-semibold text-navy">{t('train.fareBreakdown')}</h2>{quote ? <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm text-slate"><dt>{t('train.baseFare')}</dt><dd className="text-right">{formatINR(quote.perPassenger.baseFareP)}</dd><dt>{t('train.reservationFee')}</dt><dd className="text-right">{formatINR(quote.perPassenger.reservationFeeP)}</dd><dt>{t('train.superfastFee')}</dt><dd className="text-right">{formatINR(quote.perPassenger.superfastFeeP)}</dd><dt>{t('train.gst')}</dt><dd className="text-right">{formatINR(quote.perPassenger.gstP)}</dd><dt>{t('train.tatkalPremium')}</dt><dd className="text-right">{formatINR(quote.perPassenger.tatkalFeeP)}</dd><dt className="font-semibold text-navy">{t('train.total')}</dt><dd className="text-right font-semibold text-navy">{formatINR(quote.totalP)}</dd></dl> : <Skeleton className="mt-4" />}</section>{error ? <ErrorState title={t('train.errorTitle')} body={t('train.errorBody')} preserved={['your search']} onRetry={() => setAttempt((n) => n + 1)} /> : null}{quote && result && !error ? <Button variant="primary" fullWidth onClick={() => startBooking(quote)}>{t('action.bookTrain')}</Button> : null}</div>;
}
