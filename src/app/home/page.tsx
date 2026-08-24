'use client';

import type { ReactElement } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { PnrIcon, SafetyIcon, SupportIcon, TrainIcon } from '@/components/icons';
import { Freshness } from '@/components/rail/Freshness';
import { Button } from '@/components/ui/Button';
import { useT } from '@/lib/use-t';
import { type MessageKey } from '@/lib/i18n';
import { clockInstant } from '@/domain/rail/service';
import { iso, observed } from '@/domain/shared/primitives';
import { phaseAt } from '@/mocks/scenarios/derive';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { getDemoFrontendState, type DemoTicketState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

function phaseCopy(phase: string, delayMin: number, t: (key: MessageKey) => string) {
  if (phase === 'COMPLETED') return { title: t('home.journeyCompletedTitle'), detail: t('home.journeyCompletedDetail') };
  if (delayMin > 0) return { title: t('home.trainLateTitle'), detail: `${delayMin} minutes late. Platform will be confirmed closer to arrival.` };
  if (phase === 'ONBOARD') return { title: t('home.onboardTitle'), detail: t('home.onboardDetail') };
  if (phase === 'AT_STATION') return { title: t('home.atStationTitle'), detail: t('home.atStationDetail') };
  if (phase === 'ARRIVING') return { title: t('home.arrivingTitle'), detail: t('home.arrivingDetail') };
  return { title: t('home.upcomingTitle'), detail: t('home.upcomingDetail') };
}

function renderHomeTicketStatus(
  ticket: DemoTicketState,
  t: (key: MessageKey) => string
): ReactElement {
  if (ticket.kind === 'unknown' || ticket.kind === 'none') {
    return <p className="text-xs text-white/80">{ticket.meaning}</p>;
  }

  const passengers = ticket.value.passengers;
  const wlPax = passengers.find((p) => p.status.kind === 'WL');
  const racPax = passengers.find((p) => p.status.kind === 'RAC');

  let codeText = 'CNF';
  let meaningText = t('status.available');
  let marker = <span data-marker="CNF" aria-hidden="true" className="block h-2.5 w-2.5 rounded-full bg-cnf" />;

  if (wlPax && wlPax.status.kind === 'WL') {
    codeText = `WL ${wlPax.status.position}`;
    meaningText = t('status.wl');
    marker = (
      <span
        data-marker="WL"
        aria-hidden="true"
        className="box-border block h-2.5 w-2.5 rounded-full border-2 border-wl bg-white"
      />
    );
  } else if (racPax && racPax.status.kind === 'RAC') {
    codeText = `RAC ${racPax.status.position}`;
    meaningText = t('status.rac');
    marker = (
      <span
        data-marker="RAC"
        aria-hidden="true"
        className="box-border block h-2.5 w-2.5 rounded-full border-[1.5px] border-rac"
        style={{ background: 'linear-gradient(90deg, var(--rac) 50%, #FFFFFF 50%)' }}
      />
    );
  } else {
    const firstCnf = passengers.find((p) => p.status.kind === 'CNF');
    if (passengers.length === 1 && firstCnf && firstCnf.status.kind === 'CNF') {
      codeText = `CNF · ${firstCnf.status.coach}-${firstCnf.status.berth}`;
    } else {
      codeText = 'CNF';
    }
    meaningText = t('status.available');
    marker = <span data-marker="CNF" aria-hidden="true" className="block h-2.5 w-2.5 rounded-full bg-cnf" />;
  }

  return (
    <div className="flex items-start gap-2.5 text-white">
      <span className="mt-1 flex-shrink-0">{marker}</span>
      <div>
        <p className="text-sm font-semibold text-white">{codeText}</p>
        <p className="text-xs text-white/80">{meaningText}</p>
      </div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const t = useT();
  const store = useSessionStore();
  const session = store.session;
  const demoJourneyActive = store.demoJourneyActive;
  const recentSearches = store.recentSearches;
  const scenario = SCENARIOS[session.scenarioId];
  const phase = phaseAt(scenario, session.clockMin);
  const copy = phaseCopy(phase, scenario.journey.delayMin, t);
  const now = clockInstant(session);
  const updatedAt = iso('2026-08-24T14:30:00+05:30');
  const hasOpenRefund = phase === 'COMPLETED' && (session.scenarioId === 'partial_cancel_refund' || session.scenarioId === 'payment_unknown_refund_pending');

  const frontend = getDemoFrontendState({
    session: store.session,
    draft: store.draft,
    savedPassengers: store.savedPassengers,
    foodCart: store.foodCart,
    serviceRequests: store.serviceRequests,
    assistant: store.assistant,
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('home.greeting')}</h1>
        <p className="text-sm text-slate">{t('home.subheading')}</p>
      </div>

      {demoJourneyActive && frontend.kind === 'ready' ? (
        <section className="rounded-xl bg-navy p-5 text-white" aria-labelledby="journey-summary">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="tabular-nums text-[11px] tracking-[0.04em] text-white/70">
                {frontend.ticket.kind === 'available'
                  ? `${frontend.activeJourney.trainNumber} · PNR ${frontend.ticket.value.pnr}`
                  : frontend.activeJourney.trainNumber}
              </p>
              <h2 id="journey-summary" className="mt-2 text-xl font-semibold">{frontend.activeJourney.trainName}</h2>
              <p className="mt-1 text-sm leading-5 text-white/85">{copy.detail}</p>
            </div>
            {renderHomeTicketStatus(frontend.ticket, t)}
          </div>
          <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-end gap-3">
            <div><p className="tabular-nums text-2xl font-semibold">16:50</p><p className="text-xs text-white/70">{frontend.activeJourney.from}</p></div>
            <div aria-hidden="true" className="mb-3 h-px w-10 bg-white/50" />
            <div className="text-right"><p className="tabular-nums text-2xl font-semibold">06:50</p><p className="text-xs text-white/70">{frontend.activeJourney.to}</p></div>
          </div>
          <p className="mt-5 text-sm font-medium text-white/85">{copy.title} · {Math.max(0, 180 - session.clockMin)} min in demo</p>
          <Freshness observed={observed('journey summary', updatedAt)} now={now} className="mt-2 text-white/85" />
          <Button variant="primary" fullWidth className="mt-5 bg-white text-navy hover:bg-canvas" onClick={() => router.push('/journey')}>
            {t('action.openJourney')}
          </Button>
        </section>
      ) : (
        <section className="rounded-xl border border-divider bg-white p-5" aria-labelledby="no-journey-summary">
          <h2 id="no-journey-summary" className="text-xl font-semibold text-navy">{t('home.noJourneyHeading')}</h2>
          <p className="mt-2 text-sm leading-5 text-slate">{t('home.noJourneyDescription')}</p>
          <Button variant="primary" fullWidth className="mt-5" onClick={() => router.push('/plan')}>{t('home.planJourney')}</Button>
        </section>
      )}

      {hasOpenRefund ? (
        <Link href="/journey" className="rounded-xl border border-divider bg-white p-4 text-sm text-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">
          <span className="font-semibold text-navy">{t('home.refundUpdate')}</span><br />₹1,240 is being processed by your bank. Expected by 29 Aug · Simulated.
        </Link>
      ) : null}

      <section aria-labelledby="quick-tools-heading" className="flex flex-col gap-3">
        <h2 id="quick-tools-heading" className="text-xl font-semibold text-navy">
          {t('home.quickToolsHeading')}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link
            href="/pnr"
            className="flex min-h-20 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-slate/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <PnrIcon className="h-6 w-6 text-navy" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-navy">{t('home.pnrStatus')}</p>
              <p className="text-xs text-slate">{t('home.liveChartBerth')}</p>
            </div>
          </Link>

          <Link
            href="/plan"
            className="flex min-h-20 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-slate/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <TrainIcon className="h-6 w-6 text-navy" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-navy">{t('home.bookTrains')}</p>
              <p className="text-xs text-slate">{t('home.returnMultiCity')}</p>
            </div>
          </Link>

          <Link
            href="/services"
            className="flex min-h-20 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-slate/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <SupportIcon className="h-6 w-6 text-navy" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-navy">{t('home.onboardHelp')}</p>
              <p className="text-xs text-slate">{t('home.foodCleaning')}</p>
            </div>
          </Link>

          <Link
            href="/account/grievances"
            className="flex min-h-20 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-slate/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <SafetyIcon className="h-6 w-6 text-navy" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-navy">{t('home.railMadad')}</p>
              <p className="text-xs text-slate">{t('home.grievancesSafety')}</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="plan-heading">
        <div><h2 id="plan-heading" className="text-xl font-semibold text-navy">{t('home.planAnotherJourney')}</h2><p className="mt-1 text-sm text-slate">{t('home.planDescription')}</p></div>
        <Button variant="secondary" fullWidth onClick={() => router.push('/plan')}>{t('action.search')}</Button>
      </section>

      {recentSearches.length > 0 ? (
        <section className="flex flex-col gap-3" aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="text-xl font-semibold text-navy">{t('home.recentSearches')}</h2>
          {recentSearches.map((search) => <Link key={`${search.from}-${search.to}-${search.date}-${search.trainClass}`} href="/plan" className="rounded-xl border border-divider bg-white p-4 text-sm text-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">{search.from} to {search.to} · {search.date} · {search.trainClass}</Link>)}
        </section>
      ) : null}

      <Link href="/trust" className="rounded-xl border border-divider bg-canvas p-4 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">{t('home.trustNote')}</Link>
    </div>
  );
}
