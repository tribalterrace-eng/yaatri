'use client';

import type { ReactElement } from 'react';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useShallow } from 'zustand/react/shallow';
import { Freshness } from '@/components/rail/Freshness';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { clockInstant } from '@/domain/rail/service';
import { formatINR, observed } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

/**
 * Yaatri — Tatkal Ready.
 *
 * A mode, not a filter: readiness before the window opens, then one tap once
 * it does. `tatkal_inventory_lost` is the scenario that proves the old bug
 * ("90 seconds of panic, then the form clears") is fixed — nothing entered
 * here is ever lost, and the Tatkal quota is never silently switched back to
 * General. This component never mutates the search selection's quota; the
 * guarantee holds because there is no code path that could change it.
 */

/** Demo-clock minutes since scenario start, NOT wall-clock time — advance it
 * with the `/__demo` clock controls, exactly like the rest of the demo. */
const WINDOW_OPENS_AT_MIN = 10;

interface ChecklistItem {
  readonly key: string;
  readonly label: string;
  readonly ready: boolean;
  readonly detail: string;
}

function CheckMark({ ready }: { ready: boolean }): ReactElement {
  return ready ? (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0 text-cnf">
      <path d="M5 13l4 4L19 7" />
    </svg>
  ) : (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0 text-slate">
      <circle cx="12" cy="12" r="8" />
    </svg>
  );
}

export function TatkalReady(): ReactElement {
  const router = useRouter();
  const {
    session,
    savedPassengers,
    foodCart,
    serviceRequests,
    assistant,
    searchSelection,
  } = useSessionStore(
    useShallow((s) => ({
      session: s.session,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      assistant: s.assistant,
      searchSelection: s.searchSelection,
    })),
  );
  const [attempted, setAttempted] = useState(false);
  const frontend = useMemo(
    () =>
      getDemoFrontendState({
        session,
        draft: null,
        savedPassengers,
        foodCart,
        serviceRequests,
        assistant,
      }),
    [session, savedPassengers, foodCart, serviceRequests, assistant],
  );

  if (frontend.kind === 'unavailable') {
    return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6"><ErrorState title="Tatkal readiness is unavailable" body={frontend.error.message} preserved={frontend.error.preserved ?? []} altAction={{ label: 'Back to comparison', href: '/plan/results' }} /></div>;
  }

  const now = clockInstant(session);
  const windowOpen = session.clockMin >= WINDOW_OPENS_AT_MIN;
  const countdownMin = Math.max(0, WINDOW_OPENS_AT_MIN - session.clockMin);
  const trainLabel = `${frontend.activeJourney.trainNumber} · ${frontend.activeJourney.trainName} · ${searchSelection.from} to ${searchSelection.to} · ${searchSelection.trainClass} · Quota TQ (Tatkal)`;

  const checklist: readonly ChecklistItem[] = [
    { key: 'signed-in', label: 'Signed in', ready: true, detail: 'Demo session active. Simulated.' },
    {
      key: 'passengers',
      label: 'Passengers saved',
      ready: savedPassengers.length > 0,
      detail: savedPassengers.length > 0
        ? `${savedPassengers.length} saved passenger${savedPassengers.length === 1 ? '' : 's'}.`
        : 'Add a saved passenger before the window opens.',
    },
    { key: 'identity', label: 'Identity ready', ready: true, detail: 'Mobile, Aadhaar and DigiLocker checks simulated ready.' },
    { key: 'train', label: 'Train and class chosen', ready: true, detail: trainLabel },
    { key: 'payment', label: 'Payment ready', ready: true, detail: `${formatINR(frontend.paymentAttempt.amountP)} simulated payment method on file.` },
  ];

  const paymentState = frontend.payment.state;
  const outcome: 'checklist' | 'inventory-lost' | 'booked' | 'unsettled' = !attempted
    ? 'checklist'
    : paymentState === 'INVENTORY_LOST'
      ? 'inventory-lost'
      : paymentState === 'CONFIRMED'
        ? 'booked'
        : 'unsettled';

  if (outcome === 'inventory-lost') {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <div>
          <p className="text-sm font-medium text-action">Tatkal</p>
          <h1 className="mt-1 text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">This berth is no longer available</h1>
        </div>
        <section className="rounded-xl border border-divider bg-white p-4">
          <p className="text-sm text-slate">Tatkal inventory can vanish between the window opening and payment. Nothing you entered was lost.</p>
          <p className="mt-2 text-sm text-slate">Your Tatkal quota selection has not changed. It is never switched back to General without telling you.</p>
        </section>
        <section aria-labelledby="preserved-heading" className="rounded-xl border border-divider bg-white p-4">
          <h2 id="preserved-heading" className="text-lg font-semibold text-navy">What is saved</h2>
          <p className="mt-2 text-sm text-slate">{savedPassengers.length > 0 ? `${savedPassengers.map((passenger) => passenger.name).join(', ')} — still saved.` : 'Your saved passengers remain available.'}</p>
          <p className="mt-1 text-sm text-slate">Train, class and boarding point are still {trainLabel}.</p>
        </section>
        <Button variant="primary" fullWidth onClick={() => router.push('/plan/results')}>Return to comparison</Button>
      </div>
    );
  }

  if (outcome === 'booked') {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <div>
          <p className="text-sm font-medium text-action">Tatkal</p>
          <h1 className="mt-1 text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Tatkal booking confirmed</h1>
        </div>
        <section className="rounded-xl border border-divider bg-white p-4">
          <p className="text-sm text-slate">Your simulated Tatkal ticket is ready.</p>
          <p className="mt-2 text-sm text-slate">Reference: {frontend.payment.transactionRef}</p>
          <Freshness className="mt-3" observed={observed(frontend.payment.state, frontend.paymentAttempt.at)} now={frontend.now} />
        </section>
        <Button variant="primary" fullWidth onClick={() => router.push('/journey')}>View ticket</Button>
      </div>
    );
  }

  if (outcome === 'unsettled') {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <div>
          <p className="text-sm font-medium text-action">Tatkal</p>
          <h1 className="mt-1 text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{frontend.payment.title}</h1>
        </div>
        <section className="rounded-xl border border-divider bg-white p-4"><p className="text-sm text-slate">{frontend.payment.meaning}</p></section>
        <Button variant="primary" fullWidth onClick={() => router.push('/plan/results')}>Return to comparison</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <p className="text-sm font-medium text-action">Tatkal</p>
        <h1 className="mt-1 text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Tatkal Ready</h1>
        <p className="mt-2 text-sm text-slate">A mode, not a filter. Inventory is never guaranteed, before or during the window.</p>
      </div>

      <section aria-labelledby="window-heading" className="rounded-xl border border-divider bg-white p-4">
        <h2 id="window-heading" className="text-lg font-semibold text-navy">{windowOpen ? 'Window open' : 'Opening soon'}</h2>
        <p className="mt-2 tabular-nums text-sm text-slate">{windowOpen ? 'The Tatkal window is open for this train and class.' : `Opens in ${countdownMin} min · Simulated clock`}</p>
      </section>

      <section aria-labelledby="checklist-heading" className="rounded-xl border border-divider bg-white p-4">
        <h2 id="checklist-heading" className="text-lg font-semibold text-navy">Readiness checklist</h2>
        <Freshness className="mt-2" observed={observed(true, now)} now={now} />
        <ul className="mt-3 flex flex-col gap-3">
          {checklist.map((item) => (
            <li key={item.key} className="flex items-start gap-3">
              <CheckMark ready={item.ready} />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-navy">{item.label} · {item.ready ? 'Ready' : 'Not yet'}</span>
                <span className="text-xs text-slate">{item.detail}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="rules-heading" className="rounded-xl border border-divider bg-white p-4">
        <h2 id="rules-heading" className="text-lg font-semibold text-navy">Before you book</h2>
        <p className="mt-2 text-sm text-slate">Tatkal inventory is not guaranteed, even once the window is open. If a berth is no longer available at payment, nothing you entered is lost and your quota is never changed without telling you.</p>
        <p className="mt-2 text-sm text-slate">Tatkal refunds follow railway rules and are more limited than General quota. Simulated.</p>
      </section>

      <Button variant="primary" fullWidth disabled={!windowOpen} onClick={() => setAttempted(true)}>Book now</Button>
    </div>
  );
}
