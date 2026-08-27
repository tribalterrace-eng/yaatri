'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useShallow } from 'zustand/react/shallow';
import { RailProgress } from '@/components/rail/RailProgress';
import { BookingContext } from '@/components/booking/BookingContext';
import { Freshness } from '@/components/rail/Freshness';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { isMoneyAtRisk } from '@/domain/booking/machine';
import { observed } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useT } from '@/lib/use-t';
import { useSessionStore } from '@/store/session';

/**
 * Yaatri — Signature 2, the recovery screen.
 *
 * `isMoneyAtRisk` gates every affordance here: while it is true there is no
 * second Pay button and no retry anywhere on this screen, full stop. Outside
 * that window (CONFIRMED, REFUND_PENDING, and any state reached by a stray
 * direct navigation) the single action still never reads as a payment.
 */

/** Demo-clock minutes advanced per "Check status" click — there is no real
 * poll here, only the deterministic clock the whole demo runs on. */
const CHECK_STATUS_ADVANCE_MIN = 3;

function preservedSummary(preserved: readonly string[], t: ReturnType<typeof useT>): string {
  if (preserved.length === 0) return t('booking.preservedNothing');
  const list = preserved.length === 1
    ? preserved[0]
    : `${preserved.slice(0, -1).join(', ')} ${t('booking.preservedAnd')} ${preserved[preserved.length - 1]}`;
  return `${t('booking.preservedPrefix')} ${list} ${t('booking.preservedSuffix')}`;
}

export function RecoveryPanel({ draftId }: { draftId: string }) {
  const router = useRouter();
  const t = useT();
  const {
    draft: storeDraft,
    session,
    savedPassengers,
    foodCart,
    serviceRequests,
    assistant,
    advanceClock,
    recordBooking,
  } = useSessionStore(
    useShallow((s) => ({
      draft: s.draft,
      session: s.session,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      assistant: s.assistant,
      advanceClock: s.advanceClock,
      recordBooking: s.recordBooking,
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

  if (!draft) return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6"><ErrorState title={t('booking.draftUnavailableTitle')} body={t('booking.draftUnavailableForPayment')} preserved={['saved passengers']} altAction={{ label: t('booking.chooseTrainAction'), href: '/plan/results' }} /></div>;
  if (frontend.kind === 'unavailable') return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6"><ErrorState title={t('booking.journeyUnavailableTitle')} body={frontend.error.message} preserved={frontend.error.preserved ?? []} altAction={{ label: t('booking.chooseAnotherTrain'), href: '/plan/results' }} /></div>;

  const payment = frontend.payment;
  const atRisk = isMoneyAtRisk(payment.state);

  let actionLabel = payment.safeActionLabel;
  let onAction: () => void;
  if (atRisk) {
    onAction = () => {
      const nextClockMin = session.clockMin + CHECK_STATUS_ADVANCE_MIN;
      const nextSession = { ...session, clockMin: nextClockMin };
      const nextFrontend = getDemoFrontendState({
        session: nextSession,
        draft,
        savedPassengers,
        foodCart,
        serviceRequests,
        assistant,
      });
      advanceClock(CHECK_STATUS_ADVANCE_MIN);
      if (nextFrontend.kind === 'ready' && nextFrontend.payment.state === 'CONFIRMED') {
        recordBooking(nextFrontend.activeJourney.snapshot.bookingId, 'CONFIRMED');
      }
    };
  } else if (payment.state === 'CONFIRMED') {
    onAction = () => {
      recordBooking(frontend.activeJourney.snapshot.bookingId, 'CONFIRMED');
      router.push('/journey');
    };
  } else if (payment.state === 'REFUND_PENDING') {
    onAction = () => router.push(`/journey/${frontend.activeJourney.id}/refund`);
  } else if (payment.state === 'INVENTORY_LOST') {
    onAction = () => router.push('/plan/results');
  } else {
    // PAYMENT_FAILED (or any unreachable-here state) never gets a Pay
    // button on this screen — the safe action is a plain route change.
    actionLabel = t('booking.returnToBooking');
    onAction = () => router.push(`/book/${draftId}/pay`);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <p className="text-sm font-medium text-action">{t('booking.paymentRecovery')}</p>
        <h1 className="mt-1 text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{payment.title}</h1>
        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate">{payment.state}</p>
      </div>

      {payment.doNotPayAgain ? (
        <section role="alert" aria-labelledby="do-not-pay-heading" className="rounded-xl border border-orange/50 bg-warm-context p-4">
          <p id="do-not-pay-heading" className="text-base font-semibold text-navy">{t('booking.doNotPayAgain')}</p>
          <p className="mt-2 text-sm text-slate">{payment.meaning}</p>
          <p className="mt-2 text-sm font-medium text-navy">{t('booking.paymentChecking')}</p>
        </section>
      ) : (
        <section className="rounded-xl border border-divider bg-white p-4">
          <p className="text-sm text-slate">{payment.meaning}</p>
        </section>
      )}

      <section className="rounded-xl border border-divider bg-white p-4"><BookingContext draft={draft} /></section>

      <section aria-labelledby="transaction-heading" className="rounded-xl border border-divider bg-white p-4">
        <h2 id="transaction-heading" className="text-lg font-semibold text-navy">{t('booking.transactionDetails')}</h2>
        <dl className="mt-3 flex flex-col gap-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate">{t('booking.transactionReference')}</dt>
            <dd className="break-all text-right font-medium text-navy">{payment.transactionRef}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate">{t('booking.idempotencyKey')}</dt>
            <dd className="break-all text-right text-xs text-slate">{payment.idempotencyKey}</dd>
          </div>
        </dl>
        <Freshness className="mt-3" observed={observed(payment.state, frontend.paymentAttempt.at)} now={frontend.now} />
      </section>

      <section aria-labelledby="preserved-heading" className="rounded-xl border border-divider bg-white p-4">
        <h2 id="preserved-heading" className="text-lg font-semibold text-navy">{t('booking.whatIsSaved')}</h2>
        <p className="mt-2 text-sm text-slate">{preservedSummary(payment.preserved, t)}</p>
      </section>

      <section aria-labelledby="reconciliation-heading" className="rounded-xl border border-divider bg-white p-4">
        <h2 id="reconciliation-heading" className="text-lg font-semibold text-navy">{t('booking.reconciliation')}</h2>
        <RailProgress className="mt-4" orientation="vertical" steps={payment.reconciliation} />
      </section>

      <Button variant="primary" fullWidth onClick={onAction}>{actionLabel}</Button>
    </div>
  );
}
