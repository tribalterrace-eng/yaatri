'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { BookingContext } from '@/components/booking/BookingContext';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useT } from '@/lib/use-t';
import { type MessageKey } from '@/lib/i18n';
import { bookingMachine } from '@/domain/booking/machine';
import { BERTH_PREFERENCES, GENDERS, type BerthPreference, type Gender, type PassengerProfile } from '@/domain/identity/types';
import { clockInstant, getTrain } from '@/domain/rail/service';
import { demoId } from '@/domain/shared/primitives';
import { useShallow } from 'zustand/react/shallow';
import { useSessionStore } from '@/store/session';

import { CoachBerthSection } from './CoachBerthSection';

interface PassengerErrors { readonly name?: string; readonly age?: string; readonly mobile?: string; }

function emptyPassenger(draftId: string, index: number): PassengerProfile {
  return { id: demoId('passenger', `${draftId}-${index + 1}`), name: '', age: 30, gender: 'female', berthPreference: 'none', nationality: 'IN', isInfant: false };
}

function passengerErrors(passenger: PassengerProfile, mobile: string, t: (key: MessageKey) => string): PassengerErrors {
  const name = passenger.name.trim() ? undefined : t('booking.errorName');
  const age = Number.isInteger(passenger.age) && passenger.age >= 1 && passenger.age <= 120 ? undefined : t('booking.errorAge');
  const contact = /^\d{10}$/.test(mobile.replace(/\s/g, '')) ? undefined : t('booking.errorMobile');
  return { ...(name ? { name } : {}), ...(age ? { age } : {}), ...(contact ? { mobile: contact } : {}) };
}

export function PassengersForm({ draftId }: { draftId: string }) {
  const router = useRouter();
  const t = useT();
  const { draft, session, savedPassengers, saveDraft, setSavedPassengers } = useSessionStore(
    useShallow((state) => ({
      draft: state.draft,
      session: state.session,
      savedPassengers: state.savedPassengers,
      saveDraft: state.saveDraft,
      setSavedPassengers: state.setSavedPassengers,
    })),
  );
  const activeDraft = draft?.id === draftId ? draft : null;
  const [passenger, setPassenger] = useState<PassengerProfile | null>(() => activeDraft?.passengers[0] ?? (activeDraft ? emptyPassenger(activeDraft.id, 0) : null));
  const [mobile, setMobile] = useState(activeDraft?.contactMobileMasked ?? '');
  const [boardingPoint, setBoardingPoint] = useState(activeDraft?.boardingPoint ?? '');
  const [coachPreference, setCoachPreference] = useState(activeDraft?.coachPreference ?? 'B1');
  const [berthPreference, setBerthPreference] = useState<BerthPreference>((activeDraft?.berthPreference as BerthPreference) ?? passenger?.berthPreference ?? 'none');
  const [errors, setErrors] = useState<PassengerErrors>({});

  if (!activeDraft || !passenger) return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6"><ErrorState title={t('booking.draftUnavailableTitle')} body={t('booking.draftUnavailableBody')} preserved={['saved passengers']} altAction={{ label: 'Choose a train', href: '/plan/results' }} /></div>;

  const train = getTrain(activeDraft.trainId);
  const updatePassenger = <K extends keyof PassengerProfile>(key: K, value: PassengerProfile[K]) => {
    setPassenger((current) => (current ? { ...current, [key]: value } : current));
    setErrors((current) => ({ ...current, [key === 'name' ? 'name' : key === 'age' ? 'age' : 'mobile']: undefined }));
    if (key === 'berthPreference') {
      setBerthPreference(value as BerthPreference);
    }
  };
  const submit = () => {
    const nextErrors = passengerErrors(passenger, mobile, t);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const updatedPassenger = { ...passenger, berthPreference };
    const passengers = [updatedPassenger, ...activeDraft.passengers.slice(1)];
    const saved = savedPassengers.some((savedPassenger) => savedPassenger.id === passenger.id) ? savedPassengers : [...savedPassengers, updatedPassenger];
    setSavedPassengers(saved);
    saveDraft({
      ...activeDraft,
      state: activeDraft.state === 'DRAFT' ? bookingMachine.next('DRAFT', 'quote') : activeDraft.state,
      passengers,
      coachPreference,
      berthPreference,
      boardingPoint,
      contactMobileMasked: mobile,
      updatedAt: clockInstant(session),
    });
    router.push(`/book/${activeDraft.id}/review`);
  };

  return <form className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6" onSubmit={(event) => { event.preventDefault(); submit(); }}>
    <div><p className="text-sm font-medium text-action">{t('booking.step2')}</p><h1 className="mt-1 text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('booking.passengerDetails')}</h1><p className="mt-2 text-sm text-slate">{t('booking.correctDetailsNote')}</p></div>
    <section className="rounded-xl border border-divider bg-white p-4"><BookingContext draft={activeDraft} /></section>
    {savedPassengers.length > 0 ? <section aria-labelledby="saved-passengers-heading" className="rounded-xl border border-divider bg-white p-4"><h2 id="saved-passengers-heading" className="text-lg font-semibold text-navy">{t('booking.savedPassengers')}</h2><div className="mt-3 flex flex-wrap gap-2">{savedPassengers.map((profile) => <Button key={profile.id} variant="secondary" size="compact" onClick={() => { setPassenger(profile); setBerthPreference(profile.berthPreference); setErrors({}); }}>Use {profile.name}</Button>)}</div></section> : null}
    <section aria-labelledby="passenger-heading" className="rounded-xl border border-divider bg-white p-4"><div className="flex items-center justify-between gap-3"><h2 id="passenger-heading" className="text-lg font-semibold text-navy">{t('booking.passenger')}</h2><Button variant="text" size="compact" onClick={() => { setPassenger(emptyPassenger(activeDraft.id, activeDraft.passengers.length)); setErrors({}); }}>{t('booking.addNew')}</Button></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><Input label={t('booking.passengerName')} required value={passenger.name} error={errors.name} onChange={(event) => updatePassenger('name', event.target.value)} autoComplete="name" /><Input label={t('booking.age')} required type="number" min="1" max="120" value={String(passenger.age)} error={errors.age} onChange={(event) => updatePassenger('age', Number(event.target.value))} inputMode="numeric" /><Select label={t('booking.gender')} value={passenger.gender} onChange={(event) => updatePassenger('gender', event.target.value as Gender)}>{GENDERS.map((gender) => <option key={gender} value={gender}>{gender === 'female' ? t('booking.genderFemale') : gender === 'male' ? t('booking.genderMale') : t('booking.genderTransgender')}</option>)}</Select><Select label={t('booking.berthPreference')} value={passenger.berthPreference} onChange={(event) => updatePassenger('berthPreference', event.target.value as BerthPreference)}>{BERTH_PREFERENCES.map((preference) => <option key={preference} value={preference}>{preference === 'none' ? t('booking.noPreference') : preference === 'lower' ? t('booking.berthLower') : preference === 'middle' ? t('booking.berthMiddle') : preference === 'upper' ? t('booking.berthUpper') : preference === 'side-lower' ? t('booking.berthSideLower') : t('booking.berthSideUpper')}</option>)}</Select></div></section>
    <CoachBerthSection trainClass={activeDraft.selection.trainClass} coachPreference={coachPreference} berthPreference={berthPreference} onChangeCoach={setCoachPreference} onChangeBerth={(b) => { setBerthPreference(b); updatePassenger('berthPreference', b); }} />
    <section aria-labelledby="journey-contact-heading" className="rounded-xl border border-divider bg-white p-4"><h2 id="journey-contact-heading" className="text-lg font-semibold text-navy">{t('booking.boardingAndContact')}</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><Select label={t('booking.boardingPoint')} value={boardingPoint} onChange={(event) => setBoardingPoint(event.target.value)}>{(train?.stops ?? []).map((stop) => <option key={stop.stationCode} value={stop.stationCode}>{stop.stationCode}</option>)}</Select><Input label={t('booking.mobileNumber')} required value={mobile} error={errors.mobile} onChange={(event) => { setMobile(event.target.value); setErrors((current) => ({ ...current, mobile: undefined })); }} inputMode="numeric" autoComplete="tel" /></div></section>
    <Button type="submit" variant="primary" fullWidth>{t('booking.continueReview')}</Button>
  </form>;
}
