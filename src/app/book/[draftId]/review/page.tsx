'use client';

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useShallow } from 'zustand/react/shallow';
import { RailProgress } from '@/components/rail/RailProgress';
import { BookingContext } from '@/components/booking/BookingContext';
import { StatusExplained } from '@/components/rail/StatusExplained';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { useT } from '@/lib/use-t';
import { formatINR } from '@/domain/shared/primitives';
import { availabilityMeaning } from '@/lib/rail-display';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

export default function ReviewPage() {
  const { draftId } = useParams<{ draftId: string }>();
  const router = useRouter();
  const t = useT();
  const {
    draft: storeDraft,
    session,
    savedPassengers,
    foodCart,
    serviceRequests,
    assistant,
  } = useSessionStore(
    useShallow((s) => ({
      draft: s.draft,
      session: s.session,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      assistant: s.assistant,
    })),
  );
  const draft = useMemo(() => (storeDraft?.id === draftId ? storeDraft : null), [storeDraft, draftId]);
  const frontend = useMemo(
    () =>
      getDemoFrontendState({
        session,
        draft,
        savedPassengers,
        foodCart,
        serviceRequests,
        assistant,
      }),
    [session, draft, savedPassengers, foodCart, serviceRequests, assistant],
  );
  if (!draft) return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6"><ErrorState title={t('booking.draftUnavailableTitle')} body={t('booking.draftUnavailableForPayment')} preserved={['saved passengers']} altAction={{ label: 'Choose a train', href: '/plan/results' }} /></div>;
  if (frontend.kind === 'unavailable') return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6"><ErrorState title={t('booking.journeyUnavailableTitle')} body={frontend.error.message} preserved={frontend.error.preserved ?? []} altAction={{ label: 'Choose another train', href: '/plan/results' }} /></div>;
  const quote = draft.quote ?? frontend.quote;
  const quoteExpired = quote ? new Date(frontend.now) >= new Date(quote.expiresAt) : true;
  if (quoteExpired || !quote) return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6"><ErrorState title={t('booking.quoteExpiredTitle')} body={t('booking.quoteExpiredBody')} preserved={['journey', 'passengers', 'contact']} altAction={{ label: 'Choose a train again', href: '/plan/results' }} /></div>;
  const confidence = frontend.activeJourney.availability.confidence && frontend.activeJourney.availability.basis ? { level: frontend.activeJourney.availability.confidence, basis: frontend.activeJourney.availability.basis } : undefined;
  return <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
    <div><p className="text-sm font-medium text-action">{t('booking.step3')}</p><h1 className="mt-1 text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('booking.reviewBooking')}</h1></div>
    <RailProgress orientation="horizontal" steps={[{ key: 'train', label: t('booking.stepTrain'), state: 'done' }, { key: 'passengers', label: t('booking.stepPassengers'), state: 'done' }, { key: 'review', label: t('booking.stepReview'), state: 'current' }, { key: 'pay', label: t('booking.stepPay'), state: 'todo' }]} />
    <section className="rounded-xl border border-divider bg-white p-4"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold text-navy">{t('booking.journey')}</h2><a className="min-h-11 content-center text-sm font-medium text-action" href={`/book/${draftId}/passengers`}>{t('booking.edit')}</a></div><BookingContext className="mt-3" draft={draft} /><p className="mt-3 text-sm text-slate">Board at {draft.boardingPoint}</p></section>
    <section className="rounded-xl border border-divider bg-white p-4"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold text-navy">{t('booking.passengersAndContact')}</h2><a className="min-h-11 content-center text-sm font-medium text-action" href={`/book/${draftId}/passengers`}>{t('booking.edit')}</a></div><ul className="mt-3 flex flex-col gap-2">{draft.passengers.map((passenger) => <li key={passenger.id} className="text-sm text-slate"><strong className="text-navy">{passenger.name}</strong> · {passenger.age} · {passenger.gender} · {passenger.berthPreference}</li>)}</ul><p className="mt-3 text-sm text-slate">Mobile: {draft.contactMobileMasked}</p></section>
    <section className="rounded-xl border border-divider bg-white p-4"><h2 className="text-lg font-semibold text-navy">{t('booking.availability')}</h2><StatusExplained className="mt-3" band={frontend.activeJourney.availability.value} meaning={availabilityMeaning(frontend.activeJourney.availability.value)} confidence={confidence} actionLabel={t('booking.whatHappens')} actionHref="/trust" /></section>
    <section className="rounded-xl border border-divider bg-white p-4"><h2 className="text-lg font-semibold text-navy">{t('train.fareBreakdown')}</h2><dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm text-slate"><dt>{t('train.baseFare')}</dt><dd className="text-right">{formatINR(quote.perPassenger.baseFareP)}</dd><dt>{t('train.reservationFee')}</dt><dd className="text-right">{formatINR(quote.perPassenger.reservationFeeP)}</dd><dt>{t('train.superfastFee')}</dt><dd className="text-right">{formatINR(quote.perPassenger.superfastFeeP)}</dd><dt>{t('train.gst')}</dt><dd className="text-right">{formatINR(quote.perPassenger.gstP)}</dd><dt className="font-semibold text-navy">{t('train.total')}</dt><dd className="text-right font-semibold text-navy">{formatINR(quote.totalP)}</dd></dl></section>
    <section className="rounded-xl border border-divider bg-white p-4"><h2 className="text-lg font-semibold text-navy">{t('booking.cancellationRule')}</h2><p className="mt-2 text-sm text-slate">{t('booking.cancellationNote')}</p></section>
    <Button variant="primary" fullWidth onClick={() => router.push(`/book/${draftId}/pay`)}>{t('booking.continuePayment')}</Button>
  </div>;
}
