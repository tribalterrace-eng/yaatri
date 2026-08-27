'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useShallow } from 'zustand/react/shallow';

import { TicketCard } from '@/components/journey';
import { Freshness } from '@/components/rail';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pill, type PillTone } from '@/components/ui/Pill';
import { cancellationMachine, type CancellationState } from '@/domain/resolve/machine';
import type { PassengerStatus, Ticket, TicketPassenger } from '@/domain/booking/types';
import {
  formatINR,
  minutesBetween,
  observed,
  paise,
  type DemoId,
  type IsoInstant,
  type Paise,
} from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

interface CancellationEstimate {
  readonly deductionP: Paise;
  readonly refundP: Paise;
  readonly ruleApplied: string;
}

/**
 * A local, honestly-labelled cancellation rule for tickets that have not yet
 * been cancelled — demo-view-models.ts only pre-computes a charge for the
 * `partial_cancel_refund` scenario, so any other ticket needs its own
 * deterministic (no wall-clock, no randomness) estimate.
 */
function estimateFor(ticket: Ticket, now: IsoInstant, paidP: Paise, selectedCount: number): CancellationEstimate {
  const totalPassengers = Math.max(ticket.passengers.length, 1);
  const shareP = Math.round(paidP / totalPassengers);
  const basisP = shareP * selectedCount;
  const hoursToDeparture = minutesBetween(now, ticket.departure) / 60;
  const { pct, ruleApplied } =
    hoursToDeparture >= 48
      ? { pct: 25, ruleApplied: 'Simulated rule: 25% deduction — cancelled 48 hours or more before departure.' }
      : hoursToDeparture >= 12
        ? { pct: 50, ruleApplied: 'Simulated rule: 50% deduction — cancelled between 12 and 48 hours before departure.' }
        : { pct: 75, ruleApplied: 'Simulated rule: 75% deduction — cancelled less than 12 hours before departure.' };
  const deductionP = paise(Math.round((basisP * pct) / 100));
  const refundP = paise(basisP - deductionP);
  return { deductionP, refundP, ruleApplied };
}

function passengerBadge(status: PassengerStatus): { tone: PillTone; label: string } {
  switch (status.kind) {
    case 'CNF':
      return { tone: 'cnf', label: `CNF · ${status.coach}-${status.berth}` };
    case 'RAC':
      return { tone: 'rac', label: `RAC ${status.position}` };
    case 'WL':
      return { tone: 'wl', label: `WL ${status.position}` };
    case 'CANCELLED':
      return { tone: 'cancelled', label: 'Cancelled' };
  }
}

function EstimateBody({ estimate }: { estimate: CancellationEstimate }) {
  return (
    <>
      <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm text-slate">
        <dt>Deduction</dt>
        <dd className="text-right tabular-nums text-navy">{formatINR(estimate.deductionP)}</dd>
        <dt className="font-semibold text-navy">Refund amount</dt>
        <dd className="text-right tabular-nums font-semibold text-navy">{formatINR(estimate.refundP)}</dd>
      </dl>
      <p className="mt-3 text-sm text-slate">{estimate.ruleApplied}</p>
    </>
  );
}

export function CancellationForm({ journeyId }: { journeyId: string }) {
  const router = useRouter();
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
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<DemoId<'passenger'>>>(new Set());
  const [phase, setPhase] = useState<CancellationState>(cancellationMachine.initial);
  const [confirmedEstimate, setConfirmedEstimate] = useState<CancellationEstimate | null>(null);

  // Invariant 5 (BUILD/NEXT_SESSION_PICKUP.md §4): `getDemoFrontendState`
  // derives a journey from the scenario alone and never consults
  // `demoJourneyActive`, so without this check a journey viewed earlier keeps
  // rendering the cancellation form here even after the user has returned to
  // "Continue as demo" (which sets `demoJourneyActive: false`) and has no
  // journey. Same gate as `journey/page.tsx`, `/account` and `/services`.
  if (!demoJourneyActive) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <EmptyState
          title="No active journey"
          body="Cancellation is available once you have a journey. Search and book a train to see it here."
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

  if (frontend.ticket.kind !== 'available') {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <ErrorState
          title={frontend.ticket.kind === 'unknown' ? 'We are still checking your ticket' : 'There is no ticket to cancel'}
          body={frontend.ticket.meaning}
          preserved={['your journey selection']}
          altAction={{ label: 'Back to journey', href: '/journey' }}
        />
      </div>
    );
  }

  const ticket = frontend.ticket.value;

  // The scenario already carries a completed/in-progress cancellation
  // (only `partial_cancel_refund` does) — nothing left to select locally.
  if (frontend.cancellation) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Cancellation in progress</h1>
          <p className="mt-2 text-sm text-slate">Part of this booking has already been cancelled. The rest of your ticket stays exactly as it was.</p>
        </div>
        <section className="rounded-xl border border-divider bg-white p-4" aria-label="Refund estimate">
          <h2 className="text-lg font-semibold text-navy">What was charged</h2>
          <EstimateBody estimate={frontend.cancellation.charge} />
          <Freshness observed={observed(frontend.cancellation.state, frontend.cancellation.requestedAt)} now={frontend.now} className="mt-3" />
        </section>
        <div>
          <h2 className="text-lg font-semibold text-navy">Modified ticket</h2>
          <div className="mt-3">
            <TicketCard ticket={ticket} now={frontend.now} cachedAt={frontend.ticket.cachedAt} offline={frontend.activeJourney.offline} />
          </div>
        </div>
        <Button variant="primary" fullWidth onClick={() => router.push(`/journey/${journeyId}/refund`)}>
          View refund timeline
        </Button>
      </div>
    );
  }

  const allIds = ticket.passengers.map((passenger) => passenger.profile.id);
  const totalSelected = selectedIds.size;
  const allSelected = totalSelected > 0 && totalSelected === allIds.length;
  const estimate = totalSelected > 0 ? estimateFor(ticket, frontend.now, frontend.paymentAttempt.amountP, totalSelected) : null;

  const toggle = (id: DemoId<'passenger'>) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const toggleAll = (checked: boolean) => setSelectedIds(checked ? new Set(allIds) : new Set());

  const confirm = () => {
    if (totalSelected === 0 || !estimate) return;
    const mode = allSelected ? 'full' : 'partial';
    const requested = cancellationMachine.next('NONE', mode === 'full' ? 'requestFull' : 'requestPartial');
    const finalState = cancellationMachine.next(requested, mode === 'full' ? 'confirmFull' : 'confirmPartial');
    setConfirmedEstimate(estimate);
    setPhase(finalState);
  };

  if (phase !== 'NONE' && confirmedEstimate) {
    const modifiedTicket: Ticket = {
      ...ticket,
      passengers: ticket.passengers.map((passenger): TicketPassenger =>
        selectedIds.has(passenger.profile.id) ? { ...passenger, status: { kind: 'CANCELLED' } } : passenger,
      ),
    };
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
            {phase === 'CANCELLED' ? 'Booking cancelled' : 'Passengers cancelled'}
          </h1>
          <p className="mt-2 text-sm text-slate">
            {phase === 'CANCELLED'
              ? 'Every passenger on this booking is cancelled.'
              : 'The remaining passengers keep their exact ticket status — nothing about them changed.'}
          </p>
        </div>
        <section className="rounded-xl border border-divider bg-white p-4" aria-label="Refund estimate">
          <h2 className="text-lg font-semibold text-navy">What this cancellation cost</h2>
          <EstimateBody estimate={confirmedEstimate} />
          <Freshness observed={observed(phase, frontend.now)} now={frontend.now} className="mt-3" />
        </section>
        <div>
          <h2 className="text-lg font-semibold text-navy">Modified ticket</h2>
          <div className="mt-3">
            <TicketCard ticket={modifiedTicket} now={frontend.now} cachedAt={frontend.now} offline={frontend.activeJourney.offline} />
          </div>
        </div>
        <Button variant="primary" fullWidth onClick={() => router.push(`/journey/${journeyId}/refund`)}>
          View refund timeline
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Cancel your booking</h1>
        <p className="mt-2 text-sm text-slate">Cancellation and any refund are simulated. You will see the amount and rule before you confirm.</p>
      </div>

      <TicketCard ticket={ticket} now={frontend.now} cachedAt={frontend.ticket.cachedAt} offline={frontend.activeJourney.offline} />

      <section className="rounded-xl border border-divider bg-white p-4">
        <fieldset>
          <legend className="text-lg font-semibold text-navy">Select passengers to cancel</legend>
          <label className="mt-3 flex min-h-11 items-center gap-3 text-sm font-medium text-ink">
            <input
              type="checkbox"
              className="h-5 w-5"
              checked={allSelected}
              onChange={(event) => toggleAll(event.target.checked)}
            />
            Cancel the entire booking
          </label>
          <ul className="mt-2 divide-y divide-divider border-t border-divider">
            {ticket.passengers.map((passenger) => {
              const badge = passengerBadge(passenger.status);
              const checked = selectedIds.has(passenger.profile.id);
              const inputId = `cancel-${passenger.profile.id}`;
              const alreadyCancelled = passenger.status.kind === 'CANCELLED';
              return (
                <li key={passenger.profile.id} className="flex items-center justify-between gap-3">
                  <label htmlFor={inputId} className="flex min-h-11 flex-1 cursor-pointer items-center gap-3 py-2">
                    <input
                      id={inputId}
                      type="checkbox"
                      className="h-5 w-5 shrink-0"
                      checked={checked}
                      disabled={alreadyCancelled}
                      onChange={() => toggle(passenger.profile.id)}
                    />
                    <span className="text-sm font-medium text-ink">{passenger.profile.name}</span>
                  </label>
                  <Pill tone={badge.tone} label={badge.label} />
                </li>
              );
            })}
          </ul>
        </fieldset>
      </section>

      <section className="rounded-xl border border-divider bg-white p-4" aria-label="Refund estimate">
        <h2 className="text-lg font-semibold text-navy">Refund estimate</h2>
        {estimate ? (
          <>
            <EstimateBody estimate={estimate} />
            <Freshness observed={observed('estimate', frontend.now)} now={frontend.now} className="mt-3" />
          </>
        ) : (
          <p className="mt-3 text-sm text-slate">Select at least one passenger to see the deduction, refund amount, and rule — before you confirm anything.</p>
        )}
      </section>

      <Button variant="primary" fullWidth disabled={totalSelected === 0} onClick={confirm}>
        Confirm cancellation
      </Button>
    </div>
  );
}
