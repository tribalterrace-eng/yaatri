'use client';

import { useState } from 'react';
import Link from 'next/link';

import { RefundIcon } from '@/components/icons';
import { Freshness } from '@/components/rail/Freshness';
import { RailProgress } from '@/components/rail/RailProgress';
import { Button, EmptyState, ErrorState, Pill, Select } from '@/components/ui';
import {
  TDR_REASON_LABELS,
  TDR_REASONS,
  type TdrReason,
  type TdrRecord,
  type TdrStatus,
} from '@/domain/tdr/types';
import {
  demoId,
  formatINR,
  iso,
  observed,
  type Paise,
} from '@/domain/shared/primitives';
import { clockInstant } from '@/domain/rail/service';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

export interface TdrRequestFormProps {
  readonly journeyId: string;
}

function progressSteps(status: TdrStatus) {
  const currentIndex =
    status === 'REFUNDED'
      ? 3
      : status === 'APPROVED'
        ? 2
        : status === 'UNDER_REVIEW'
          ? 1
          : 0;

  return [
    { key: 'filed', label: 'TDR Filed', state: currentIndex > 0 ? ('done' as const) : ('current' as const) },
    {
      key: 'review',
      label: 'Under review',
      state: currentIndex > 1 ? ('done' as const) : currentIndex === 1 ? ('current' as const) : ('todo' as const),
    },
    {
      key: 'approved',
      label: status === 'REJECTED' ? 'Rejected' : 'Approved',
      state: currentIndex > 2 ? ('done' as const) : currentIndex === 2 ? ('current' as const) : ('todo' as const),
    },
    {
      key: 'refunded',
      label: 'Refund Credited',
      state: currentIndex === 3 ? ('current' as const) : ('todo' as const),
    },
  ];
}

function estimateRefundP(totalFareP: Paise, reason: TdrReason): Paise {
  if (reason === 'train_cancelled' || reason === 'train_delayed_over_3hrs') {
    return totalFareP; // 100% refund
  }
  if (reason === 'ac_failure') {
    return Math.round(totalFareP * 0.35) as Paise; // AC difference
  }
  if (reason === 'passenger_not_travelled') {
    return Math.round(totalFareP * 0.5) as Paise; // 50% after clerkage
  }
  return Math.round(totalFareP * 0.5) as Paise;
}

export function TdrRequestForm({ journeyId }: TdrRequestFormProps) {
  const store = useSessionStore();
  const [reason, setReason] = useState<TdrReason>('train_cancelled');
  const [description, setDescription] = useState('');
  const [filedRecords, setFiledRecords] = useState<TdrRecord[]>([]);

  const frontend = getDemoFrontendState({
    session: store.session,
    draft: store.draft,
    savedPassengers: store.savedPassengers,
    foodCart: store.foodCart,
    serviceRequests: store.serviceRequests,
    assistant: store.assistant,
  });

  // Invariant 5 (BUILD/NEXT_SESSION_PICKUP.md §4): `getDemoFrontendState`
  // derives a journey from the scenario alone and never consults
  // `demoJourneyActive`, so without this check a journey viewed earlier keeps
  // rendering the TDR form here even after the user has returned to
  // "Continue as demo" (which sets `demoJourneyActive: false`) and has no
  // journey. Same gate as `journey/page.tsx`, `/account` and `/services`.
  if (!store.demoJourneyActive) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <EmptyState
          title="No active journey"
          body="TDR filing is available once you have a journey. Search and book a train to see it here."
          action={{ label: 'Plan a journey', href: '/plan' }}
        />
      </div>
    );
  }

  if (frontend.kind === 'unavailable') {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <ErrorState
          title="This journey isn't available"
          body={frontend.error.message}
          preserved={frontend.error.preserved ?? []}
          altAction={{ label: 'Go to trips', href: '/journey' }}
        />
      </div>
    );
  }

  const now = clockInstant(store.session);
  const updatedAt = iso('2026-08-24T14:30:00+05:30');

  const activeJourney = frontend.activeJourney;
  const activeTicket = frontend.ticket.kind === 'available' ? frontend.ticket.value : null;

  const totalFareP = frontend.paymentAttempt?.amountP ?? (0 as Paise);
  const estimatedRefund = estimateRefundP(totalFareP, reason);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTicket) return;

    const newRecord: TdrRecord = {
      id: demoId('tdr', `req_${store.session.clockMin}_${filedRecords.length + 1}`),
      pnr: activeTicket.pnr,
      trainNumber: activeJourney.trainNumber,
      reason,
      description: description.trim() || undefined,
      status: 'UNDER_REVIEW',
      filedAt: now,
      estimatedRefundP: estimatedRefund,
      timeline: [
        {
          at: now,
          message: 'TDR filed (simulated). In the real flow this is transmitted to the railway claims cell.',
          by: 'Yaatri Claims Engine',
        },
      ],
    };

    store.addTdrRequest({
      id: newRecord.id,
      pnr: newRecord.pnr,
      reason: newRecord.reason,
      reasonDetail: newRecord.description,
      status: newRecord.status,
      filingDate: newRecord.filedAt,
      refundEligibleP: newRecord.estimatedRefundP,
    });

    setFiledRecords([newRecord, ...filedRecords]);
    setDescription('');
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
            File TDR (Ticket Deposit Receipt)
          </h1>
          <p className="mt-1 text-sm text-slate">
            Claim refunds when a journey is disrupted, cancelled, or chart prepared before cancellation.
          </p>
        </div>
        <Link
          href={`/journey/${journeyId}`}
          className="rounded-lg border border-divider bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-canvas"
        >
          Back to Journey
        </Link>
      </div>

      {/* Ticket Context */}
      <section className="rounded-xl border border-divider bg-white p-5" aria-labelledby="ticket-heading">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate">Active Booking</span>
            <h2 id="ticket-heading" className="mt-1 text-lg font-bold text-navy">
              {activeJourney.trainNumber} · {activeJourney.trainName}
            </h2>
            {activeTicket ? (
              <p className="mt-0.5 font-mono text-xs text-slate">
                PNR: {activeTicket.pnr}
              </p>
            ) : null}
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy/5 text-navy">
            <RefundIcon className="h-6 w-6" />
          </span>
        </div>

        <Freshness observed={observed('ticket for TDR', updatedAt)} now={now} className="mt-3 text-slate" />
      </section>

      {/* Filing Form */}
      <section className="rounded-xl border border-divider bg-white p-5" aria-labelledby="form-heading">
        <h2 id="form-heading" className="text-lg font-semibold text-navy">
          Select Reason for TDR
        </h2>
        <p className="mb-4 text-xs text-slate">
          Refund approval is audited by railway claims officers under Indian Railways Refund Rules 2015.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Select
            label="Reason for claiming refund"
            value={reason}
            onChange={(e) => setReason(e.target.value as TdrReason)}
          >
            {TDR_REASONS.map((r) => (
              <option key={r} value={r}>
                {TDR_REASON_LABELS[r]}
              </option>
            ))}
          </Select>

          <div className="rounded-lg bg-canvas p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-navy">Estimated Refund:</span>
              <span className="text-sm font-bold text-action">{formatINR(estimatedRefund)}</span>
            </div>
            <p className="mt-1 text-slate">
              Actual credit depends on official verification of chart and train run records.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="tdr-desc" className="text-[13px] font-medium text-ink">
              Additional Details (Optional)
            </label>
            <textarea
              id="tdr-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. AC cooling failure reported to TTE at Surat station..."
              className="w-full rounded-lg border border-divider bg-canvas p-3 text-sm text-ink focus:border-action focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
            />
          </div>

          <Button variant="primary" type="submit" fullWidth disabled={!activeTicket}>
            File TDR for {formatINR(estimatedRefund)}
          </Button>
        </form>
      </section>

      {/* Tracked TDRs */}
      {filedRecords.length > 0 ? (
        <section className="flex flex-col gap-4" aria-labelledby="tdr-list-heading">
          <h2 id="tdr-list-heading" className="text-lg font-semibold text-navy">
            Tracked TDR Filings ({filedRecords.length})
          </h2>

          {filedRecords.map((rec) => (
            <div key={rec.id} className="rounded-xl border border-divider bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-semibold text-slate">REF: {rec.id}</span>
                  <h3 className="mt-0.5 text-base font-semibold text-navy">
                    {TDR_REASON_LABELS[rec.reason]}
                  </h3>
                </div>
                <Pill tone="info" label="Under Review" />
              </div>

              <RailProgress steps={progressSteps(rec.status)} orientation="horizontal" className="mt-4" />

              <div className="mt-4 border-t border-divider pt-3 text-xs text-slate">
                <p className="font-semibold text-ink">Latest Status:</p>
                <p className="mt-0.5">{rec.timeline[0]?.message}</p>
              </div>
            </div>
          ))}
        </section>
      ) : (
        <EmptyState
          title="No active TDR filings"
          body="Any TDR filed for this journey will appear here with live claims officer tracking."
        />
      )}
    </div>
  );
}
