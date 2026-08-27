'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useShallow } from 'zustand/react/shallow';

import { Freshness, RailProgress, type RailStep, type RailStepState } from '@/components/rail';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import type { RefundState } from '@/domain/resolve/machine';
import type { Refund, RefundTimelineStep } from '@/domain/resolve/types';
import { formatINR, formatTimeIST, observed, type IsoInstant } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';
import { useT } from '@/lib/use-t';

const REFUND_ORDER: readonly RefundState[] = ['REFUND_REQUESTED', 'REFUND_APPROVED', 'BANK_PROCESSING', 'REFUNDED'];
function refundLabel(state: RefundState, t: ReturnType<typeof useT>): string {
  return t(`refund.state.${state}.label` as Parameters<typeof t>[0]);
}
function refundMeaning(state: RefundState, t: ReturnType<typeof useT>): string {
  return t(`refund.state.${state}.meaning` as Parameters<typeof t>[0]);
}

function railStepState(index: number, currentIndex: number): RailStepState {
  if (index < currentIndex) return 'done';
  if (index === currentIndex) return 'current';
  return 'todo';
}

function stepSublabel(step: RefundTimelineStep, t: ReturnType<typeof useT>): string | undefined {
  if (step.at) return `${t('refund.done')} · ${formatTimeIST(step.at)}`;
  if (step.expectedBy) return `${t('refund.expectedBy')} ${step.expectedBy}`;
  return undefined;
}

function railStepsFor(refund: Refund, t: ReturnType<typeof useT>): readonly RailStep[] {
  const currentIndex = REFUND_ORDER.indexOf(refund.state);
  return refund.timeline.map((step, index) => ({
    key: step.state,
    label: refundLabel(step.state, t),
    sublabel: stepSublabel(step, t),
    state: railStepState(index, currentIndex),
  }));
}

function lastKnownAt(refund: Refund, fallback: IsoInstant): IsoInstant {
  for (let index = refund.timeline.length - 1; index >= 0; index -= 1) {
    const at = refund.timeline[index].at;
    if (at) return at;
  }
  return fallback;
}

export function RefundTimeline({ journeyId }: { journeyId: string }) {
  const t = useT();
  const {
    session,
    draft,
    savedPassengers,
    foodCart,
    serviceRequests,
    assistant,
    demoJourneyActive,
  } = useSessionStore(
    useShallow((s) => ({
      session: s.session,
      draft: s.draft,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      assistant: s.assistant,
      demoJourneyActive: s.demoJourneyActive,
    })),
  );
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
  const [escalated, setEscalated] = useState(false);

  // Invariant 5 (BUILD/NEXT_SESSION_PICKUP.md §4): `getDemoFrontendState`
  // derives a journey from the scenario alone and never consults
  // `demoJourneyActive`, so without this check a journey viewed earlier keeps
  // rendering the refund timeline here even after the user has returned to
  // "Continue as demo" (which sets `demoJourneyActive: false`) and has no
  // journey. Same gate as `journey/page.tsx`, `/account` and `/services`.
  if (!demoJourneyActive) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <EmptyState
          title={t('refund.noJourney')}
          body={t('refund.noJourneyBody')}
          action={{ label: t('refund.planJourney'), href: '/plan' }}
        />
      </div>
    );
  }

  if (frontend.kind === 'unavailable') {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <ErrorState
          title={t('refund.unavailable')}
          body={frontend.error.message}
          preserved={frontend.error.preserved ?? []}
          altAction={{ label: t('refund.backToTrips'), href: '/journey' }}
        />
      </div>
    );
  }

  if (!frontend.refund) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <EmptyState
          title={t('refund.none')}
          body={t('refund.noneBody')}
          action={{ label: t('refund.goCancellation'), href: `/journey/${journeyId}/cancel` }}
        />
      </div>
    );
  }

  const refund = frontend.refund;
  const steps = railStepsFor(refund, t);
  const finalExpectedBy = refund.timeline.find((step) => step.state === 'REFUNDED')?.expectedBy ?? null;
  const freshnessAt = lastKnownAt(refund, frontend.now);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('refund.heading')}</h1>
        <p className="mt-2 text-sm text-slate">{refundLabel(refund.state, t)} · {refundMeaning(refund.state, t)}</p>
      </div>

      <section className="rounded-xl border border-divider bg-white p-4" aria-label={t('refund.amount')}>
        <dl className="grid grid-cols-2 gap-y-2 text-sm text-slate">
          <dt className="font-semibold text-navy">{t('refund.amount')}</dt>
          <dd className="text-right tabular-nums font-semibold text-navy">{formatINR(refund.amountP)}</dd>
          <dt>{t('refund.destination')}</dt>
          <dd className="text-right tabular-nums text-navy">{refund.destinationMasked}</dd>
          {finalExpectedBy ? (
            <>
            <dt>{t('refund.expectedByLabel')}</dt>
              <dd className="text-right text-navy">{finalExpectedBy}</dd>
            </>
          ) : null}
        </dl>
        <Freshness observed={observed(refund.state, freshnessAt)} now={frontend.now} className="mt-3" />
      </section>

      <section className="rounded-xl border border-divider bg-white p-4" aria-label={t('refund.progress')}>
        <h2 className="text-lg font-semibold text-navy">{t('refund.progress')}</h2>
        <RailProgress orientation="vertical" steps={steps} className="mt-4" />
      </section>

      {escalated ? (
        <p role="status" className="rounded-lg bg-[var(--bg-info)] px-3 py-2 text-sm leading-5 text-info-text">
          {t('refund.supportRecorded')}
        </p>
      ) : (
        <Button variant="primary" fullWidth onClick={() => setEscalated(true)}>
          {t('refund.recordSupport')}
        </Button>
      )}

      <Link
        href={`/journey/${journeyId}/cancel`}
        className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        {t('refund.backCancellation')}
      </Link>
    </div>
  );
}
