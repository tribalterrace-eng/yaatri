'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RailProgress } from '@/components/rail/RailProgress';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { useT } from '@/lib/use-t';
import { PAYMENT_METHODS, type PaymentMethod } from '@/domain/booking/types';
import { formatINR } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

type Result = 'selecting' | 'success' | 'failed' | 'inventory-lost';

export function PaymentForm({ draftId }: { draftId: string }) {
  const router = useRouter(); const t = useT(); const state = useSessionStore(); const draft = state.draft?.id === draftId ? state.draft : null;
  const frontend = getDemoFrontendState({ session: state.session, draft, savedPassengers: state.savedPassengers, foodCart: state.foodCart, serviceRequests: state.serviceRequests, assistant: state.assistant });
  const [method, setMethod] = useState<PaymentMethod>('upi'); const [result, setResult] = useState<Result>('selecting');
  if (!draft) return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6"><ErrorState title={t('booking.draftUnavailableTitle')} body={t('booking.draftUnavailableForPayment')} preserved={['saved passengers']} altAction={{ label: 'Choose a train', href: '/plan/results' }} /></div>;
  if (frontend.kind === 'unavailable' || !draft.quote) return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6"><ErrorState title={t('booking.paymentCannotStart')} body={frontend.kind === 'unavailable' ? frontend.error.message : t('booking.quoteExpiredTitle')} preserved={['journey', 'passengers', 'contact']} altAction={{ label: t('booking.reviewBookingAction'), href: `/book/${draftId}/review` }} /></div>;
  const submit = () => {
    if (frontend.payment.state === 'PAYMENT_UNKNOWN' || frontend.payment.state === 'RECONCILING') {
      router.push(`/book/${draftId}/recovery`);
      return;
    }
    if (frontend.payment.state === 'INVENTORY_LOST') {
      setResult('inventory-lost');
      return;
    }
    if (frontend.payment.state === 'PAYMENT_FAILED') {
      setResult('failed');
      return;
    }
    state.recordBooking(frontend.activeJourney.snapshot.bookingId, 'CONFIRMED');
    setResult('success');
  };
  if (result === 'success') return <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6"><h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('booking.confirmBooking')}</h1><section className="rounded-xl border border-divider bg-white p-4"><p className="font-medium text-navy">{t('booking.ticketReady')}</p><p className="mt-2 text-sm text-slate">Payment reference: {frontend.payment.transactionRef}</p></section><Button variant="primary" fullWidth onClick={() => router.push('/journey')}>{t('booking.viewTicket')}</Button></div>;
  if (result === 'failed') return <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6"><h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('booking.paymentFailed')}</h1><section className="rounded-xl border border-divider bg-white p-4"><p className="text-sm text-slate">{t('booking.noTicketCreated')}</p><p className="mt-2 text-sm text-slate">Reference: {frontend.payment.transactionRef}</p></section><Button variant="primary" fullWidth onClick={() => setResult('selecting')}>{t('booking.tryAgain')}</Button></div>;
  if (result === 'inventory-lost') return <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6"><h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('booking.berthUnavailableTitle')}</h1><section className="rounded-xl border border-divider bg-white p-4"><p className="text-sm text-slate">{t('booking.detailsStillSaved')}</p></section><Button variant="primary" fullWidth onClick={() => router.push('/plan/results')}>{t('booking.seeAlternatives')}</Button></div>;
  return <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6"><div><p className="text-sm font-medium text-action">{t('booking.step4')}</p><h1 className="mt-1 text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('booking.choosePaymentMethod')}</h1><p className="mt-2 text-sm text-slate">{t('booking.paymentSimulated')}</p></div><RailProgress orientation="horizontal" steps={[{ key: 'train', label: t('booking.stepTrain'), state: 'done' }, { key: 'passengers', label: t('booking.stepPassengers'), state: 'done' }, { key: 'review', label: t('booking.stepReview'), state: 'done' }, { key: 'pay', label: t('booking.stepPay'), state: 'current' }]} /><section className="rounded-xl border border-divider bg-white p-4"><fieldset><legend className="text-lg font-semibold text-navy">{t('booking.paymentMethod')}</legend><div className="mt-3 grid gap-2">{PAYMENT_METHODS.map((option) => <label key={option} className="flex min-h-11 items-center gap-3 rounded-lg border border-divider px-3 text-sm text-ink"><input type="radio" name="payment-method" value={option} checked={method === option} onChange={() => setMethod(option)} />{option.toUpperCase()}</label>)}</div></fieldset><p className="mt-4 text-sm text-slate">Total: <strong className="tabular-nums text-navy">{formatINR(draft.quote.totalP)}</strong></p><p className="mt-2 break-all text-xs text-slate">Idempotency reference: {frontend.paymentAttempt.idempotencyKey}</p></section><Button variant="primary" fullWidth onClick={submit}>Pay {formatINR(draft.quote.totalP)}</Button></div>;
}
