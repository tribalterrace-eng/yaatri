'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useShallow } from 'zustand/react/shallow';

import { BookingContext } from '@/components/booking/BookingContext';
import { DownloadableTicketPass } from '@/components/journey/DownloadableTicketPass';
import { RailProgress } from '@/components/rail/RailProgress';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { PAYMENT_METHODS, type PaymentMethod, type Ticket } from '@/domain/booking/types';
import { getTrain } from '@/domain/rail/service';
import { formatINR, iso, known } from '@/domain/shared/primitives';

import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useT } from '@/lib/use-t';
import { deriveBerth, derivePnr } from '@/mocks/scenarios/derive';
import { useSessionStore } from '@/store/session';

type Result = 'selecting' | 'processing' | 'success' | 'failed' | 'inventory-lost';

const PROCESSING_DELAY_MS = 300;

export function PaymentForm({ draftId }: { draftId: string }) {
  const router = useRouter();
  const t = useT();
  const {
    draft: storeDraft,
    session,
    savedPassengers,
    foodCart,
    serviceRequests,
    assistant,
    recordBooking,
  } = useSessionStore(
    useShallow((s) => ({
      draft: s.draft,
      session: s.session,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      assistant: s.assistant,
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
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [result, setResult] = useState<Result>('selecting');
  const processingRef = useRef(false);
  const processingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (processingTimerRef.current !== null) clearTimeout(processingTimerRef.current);
  }, []);

  if (!draft) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <ErrorState
          title={t('booking.draftUnavailableTitle')}
          body={t('booking.draftUnavailableForPayment')}
          preserved={['saved passengers']}
          altAction={{ label: 'Choose a train', href: '/plan/results' }}
        />
      </div>
    );
  }

  const quote = draft.quote;
  const quoteExpired = quote ? new Date(frontend.now) >= new Date(quote.expiresAt) : true;

  if (frontend.kind === 'unavailable' || !quote || quoteExpired) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <ErrorState
          title={t('booking.paymentCannotStart')}
          body={frontend.kind === 'unavailable' ? frontend.error.message : t('booking.quoteExpiredTitle')}
          preserved={['journey', 'passengers', 'contact']}
          altAction={{ label: t('booking.reviewBookingAction'), href: `/book/${draftId}/review` }}
        />
      </div>
    );
  }

  const submit = () => {
    if (processingRef.current) return;
    processingRef.current = true;
    setResult('processing');
    processingTimerRef.current = setTimeout(() => {
      processingRef.current = false;
      processingTimerRef.current = null;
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
      recordBooking(frontend.activeJourney.snapshot.bookingId, 'CONFIRMED');
      setResult('success');
    }, PROCESSING_DELAY_MS);
  };

  const isProcessing = result === 'processing';

  if (result === 'success') {
    const activeTrain = getTrain(draft.trainId);
    const activeTicket: Ticket =
      frontend.ticket.kind === 'available'
        ? frontend.ticket.value
        : {
            pnr: derivePnr(frontend.paymentAttempt.idempotencyKey),
            bookingId: frontend.activeJourney.snapshot.bookingId,
            trainNumber: activeTrain?.number ?? '12952',
            trainName: activeTrain?.name ?? 'Tejas Rajdhani Express',
            from: draft.selection.from,
            to: draft.selection.to,
            departure: iso(`${draft.selection.date}T16:55:00+05:30`),
            arrival: iso(`${draft.selection.date}T08:35:00+05:30`),
            trainClass: draft.selection.trainClass,
            passengers: draft.passengers.map((p, idx) => {
              const berth = deriveBerth(frontend.paymentAttempt.idempotencyKey, idx);
              return {
                profile: p,
                status: {
                  kind: 'CNF',
                  coach: draft.coachPreference || berth.coach,
                  berth: berth.berth,
                  berthType: berth.berthType,
                },
              };
            }),
            boardingPoint: draft.boardingPoint,
            chartStatus: known('prepared' as const),
          };



    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6">
        {/* Celebration Header */}
        <div className="rounded-2xl border border-cnf/40 bg-cnf/10 p-5 text-center sm:p-6">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cnf text-white shadow-md">
            <span className="text-xl font-bold">✓</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            {t('booking.confirmBooking')}
          </h1>
          <p className="mt-1 text-sm font-medium text-navy">
            {t('booking.ticketReady')}
          </p>
          <p className="mt-1 text-xs text-slate">
            Payment reference: {frontend.payment.transactionRef}
          </p>
        </div>

        {/* Official Downloadable E-Ticket Boarding Pass */}
        <DownloadableTicketPass
          ticket={activeTicket}
          transactionRef={frontend.payment.transactionRef}
          paidAmountFormatted={formatINR(quote.totalP)}
          showProceedButton={true}
          proceedButtonLabel={t('booking.viewTicket')}
          onProceedToJourney={() => router.push('/journey')}
        />
      </div>

    );
  }

  if (result === 'failed') {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
          {t('booking.paymentFailed')}
        </h1>
        <section className="rounded-xl border border-divider bg-white p-4">
          <p className="text-sm text-slate">{t('booking.noTicketCreated')}</p>
          <p className="mt-2 text-sm text-slate">Reference: {frontend.payment.transactionRef}</p>
        </section>
        <Button variant="primary" fullWidth onClick={() => setResult('selecting')}>
          {t('booking.tryAgain')}
        </Button>
      </div>
    );
  }

  if (result === 'inventory-lost') {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
          {t('booking.berthUnavailableTitle')}
        </h1>
        <section className="rounded-xl border border-divider bg-white p-4">
          <p className="text-sm text-slate">{t('booking.detailsStillSaved')}</p>
        </section>
        <Button variant="primary" fullWidth onClick={() => router.push('/plan/results')}>
          {t('booking.seeAlternatives')}
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <p className="text-sm font-medium text-action">{t('booking.step4')}</p>
        <h1 className="mt-1 text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
          {t('booking.choosePaymentMethod')}
        </h1>
        <p className="mt-2 text-sm text-slate">{t('booking.paymentSimulated')}</p>
      </div>

      <RailProgress
        orientation="horizontal"
        steps={[
          { key: 'train', label: t('booking.stepTrain'), state: 'done' },
          { key: 'passengers', label: t('booking.stepPassengers'), state: 'done' },
          { key: 'review', label: t('booking.stepReview'), state: 'done' },
          { key: 'pay', label: t('booking.stepPay'), state: 'current' },
        ]}
      />

      <section className="rounded-xl border border-divider bg-white p-4">
        <BookingContext draft={draft} />

        <fieldset disabled={isProcessing} className="mt-4 border-t border-divider pt-4">
          <legend className="text-lg font-semibold text-navy">{t('booking.paymentMethod')}</legend>
          <div className="mt-3 grid gap-2">
            {PAYMENT_METHODS.map((option) => (
              <label
                key={option}
                className="flex min-h-11 items-center gap-3 rounded-lg border border-divider px-3 text-sm text-ink cursor-pointer hover:bg-canvas"
              >
                <input
                  type="radio"
                  name="payment-method"
                  value={option}
                  checked={method === option}
                  onChange={() => setMethod(option)}
                />
                <span className="font-medium">{option.toUpperCase()}</span>
                {option === 'upi' ? (
                  <span className="ml-auto rounded bg-cnf/15 px-2 py-0.5 text-[11px] font-bold text-cnf">
                    Instant (0% Fee)
                  </span>
                ) : null}
              </label>
            ))}
          </div>
        </fieldset>

        <p className="mt-4 text-sm text-slate">
          Total: <strong className="tabular-nums text-navy">{formatINR(quote.totalP)}</strong>
        </p>
        <p className="mt-2 break-all text-xs text-slate">
          Idempotency reference: {frontend.paymentAttempt.idempotencyKey}
        </p>

        {isProcessing ? (
          <p id="payment-processing" role="status" className="mt-3 text-sm font-medium text-navy">
            Processing this simulated payment. Please do not close this window.
          </p>
        ) : null}
      </section>

      <Button
        variant="primary"
        fullWidth
        loading={isProcessing}
        aria-label={isProcessing ? 'Processing payment' : undefined}
        aria-describedby={isProcessing ? 'payment-processing' : undefined}
        onClick={submit}
      >
        Pay {formatINR(quote.totalP)}
      </Button>
    </div>
  );
}
