'use client';

import { useState } from 'react';
import Link from 'next/link';

import { Freshness, RailProgress, type RailStep, type RailStepState } from '@/components/rail';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import type { RefundState } from '@/domain/resolve/machine';
import type { Refund, RefundTimelineStep } from '@/domain/resolve/types';
import { formatINR, formatTimeIST, observed, type IsoInstant } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

const REFUND_ORDER: readonly RefundState[] = ['REFUND_REQUESTED', 'REFUND_APPROVED', 'BANK_PROCESSING', 'REFUNDED'];
const REFUND_LABEL: Record<RefundState, string> = {
  NONE: 'Not started',
  REFUND_REQUESTED: 'Requested',
  REFUND_APPROVED: 'Approved',
  BANK_PROCESSING: 'Bank processing',
  REFUNDED: 'Refunded',
};
const REFUND_MEANING: Record<RefundState, string> = {
  NONE: 'No refund has been requested.',
  REFUND_REQUESTED: 'Your cancellation has been recorded and the refund has been requested.',
  REFUND_APPROVED: 'The refund has been approved and is queued to be sent to your bank.',
  BANK_PROCESSING: 'Your bank is processing the refund. This step commonly takes the longest.',
  REFUNDED: 'The refund has reached your account.',
};

function railStepState(index: number, currentIndex: number): RailStepState {
  if (index < currentIndex) return 'done';
  if (index === currentIndex) return 'current';
  return 'todo';
}

function stepSublabel(step: RefundTimelineStep): string | undefined {
  if (step.at) return `Done · ${formatTimeIST(step.at)}`;
  if (step.expectedBy) return `Expected by ${step.expectedBy}`;
  return undefined;
}

function railStepsFor(refund: Refund): readonly RailStep[] {
  const currentIndex = REFUND_ORDER.indexOf(refund.state);
  return refund.timeline.map((step, index) => ({
    key: step.state,
    label: REFUND_LABEL[step.state],
    sublabel: stepSublabel(step),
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
  const store = useSessionStore();
  const frontend = getDemoFrontendState({
    session: store.session,
    draft: store.draft,
    savedPassengers: store.savedPassengers,
    foodCart: store.foodCart,
    serviceRequests: store.serviceRequests,
    assistant: store.assistant,
  });
  const [escalated, setEscalated] = useState(false);

  // Invariant 5 (BUILD/NEXT_SESSION_PICKUP.md §4): `getDemoFrontendState`
  // derives a journey from the scenario alone and never consults
  // `demoJourneyActive`, so without this check a journey viewed earlier keeps
  // rendering the refund timeline here even after the user has returned to
  // "Continue as demo" (which sets `demoJourneyActive: false`) and has no
  // journey. Same gate as `journey/page.tsx`, `/account` and `/services`.
  if (!store.demoJourneyActive) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <EmptyState
          title="No active journey"
          body="Refund tracking is available once you have a journey. Search and book a train to see it here."
          action={{ label: 'Plan a journey', href: '/plan' }}
        />
      </div>
    );
  }

  if (frontend.kind === 'unavailable') {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <ErrorState
          title="This journey is unavailable"
          body={frontend.error.message}
          preserved={frontend.error.preserved ?? []}
          altAction={{ label: 'Back to trips', href: '/journey' }}
        />
      </div>
    );
  }

  if (!frontend.refund) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <EmptyState
          title="No refund in progress"
          body="Nothing is being refunded for this booking right now. Cancelling a passenger starts a refund you can track here."
          action={{ label: 'Go to cancellation', href: `/journey/${journeyId}/cancel` }}
        />
      </div>
    );
  }

  const refund = frontend.refund;
  const steps = railStepsFor(refund);
  const finalExpectedBy = refund.timeline.find((step) => step.state === 'REFUNDED')?.expectedBy ?? null;
  const freshnessAt = lastKnownAt(refund, frontend.now);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Refund status</h1>
        <p className="mt-2 text-sm text-slate">{REFUND_LABEL[refund.state]} · {REFUND_MEANING[refund.state]}</p>
      </div>

      <section className="rounded-xl border border-divider bg-white p-4" aria-label="Refund amount">
        <dl className="grid grid-cols-2 gap-y-2 text-sm text-slate">
          <dt className="font-semibold text-navy">Refund amount</dt>
          <dd className="text-right tabular-nums font-semibold text-navy">{formatINR(refund.amountP)}</dd>
          <dt>Refunding to</dt>
          <dd className="text-right tabular-nums text-navy">{refund.destinationMasked}</dd>
          {finalExpectedBy ? (
            <>
              <dt>Expected by</dt>
              <dd className="text-right text-navy">{finalExpectedBy}</dd>
            </>
          ) : null}
        </dl>
        <Freshness observed={observed(refund.state, freshnessAt)} now={frontend.now} className="mt-3" />
      </section>

      <section className="rounded-xl border border-divider bg-white p-4" aria-label="Refund progress">
        <h2 className="text-lg font-semibold text-navy">Refund progress</h2>
        <RailProgress orientation="vertical" steps={steps} className="mt-4" />
      </section>

      {escalated ? (
        <p role="status" className="rounded-lg bg-[var(--bg-info)] px-3 py-2 text-sm leading-5 text-info-text">
          Escalation noted. Our team will follow up on this refund. Simulated.
        </p>
      ) : (
        <Button variant="primary" fullWidth onClick={() => setEscalated(true)}>
          Escalate this refund
        </Button>
      )}

      <Link
        href={`/journey/${journeyId}/cancel`}
        className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        Back to cancellation details
      </Link>
    </div>
  );
}
