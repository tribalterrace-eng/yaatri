'use client';

import { useState, type ReactElement } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { JourneyControl } from '@/components/assistant/JourneyControl';
import { PnrIcon, SafetyIcon, SupportIcon, TrainIcon } from '@/components/icons';
import { Freshness } from '@/components/rail/Freshness';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { useT } from '@/lib/use-t';
import { type MessageKey } from '@/lib/i18n';
import { type Confidence, type DecisionRecord } from '@/domain/assistant/journey-case';
import { journeyCaseView, resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import { clockInstant } from '@/domain/rail/service';
import { iso, observed } from '@/domain/shared/primitives';
import { phaseAt } from '@/mocks/scenarios/derive';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { getDemoFrontendState, type DemoTicketState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

function phaseCopy(phase: string, delayMin: number, t: (key: MessageKey) => string) {
  if (phase === 'COMPLETED') return { title: t('home.journeyCompletedTitle'), detail: t('home.journeyCompletedDetail') };
  if (delayMin > 0) return { title: t('home.trainLateTitle'), detail: `${delayMin} ${t('home.minutesLate')} ${t('home.platformConfirmedCloserToArrival')}` };
  if (phase === 'ONBOARD') return { title: t('home.onboardTitle'), detail: t('home.onboardDetail') };
  if (phase === 'AT_STATION') return { title: t('home.atStationTitle'), detail: t('home.atStationDetail') };
  if (phase === 'ARRIVING') return { title: t('home.arrivingTitle'), detail: t('home.arrivingDetail') };
  return { title: t('home.upcomingTitle'), detail: t('home.upcomingDetail') };
}

function confidenceLabel(confidence: string, t: (key: MessageKey) => string): string {
  const keys: Readonly<Record<Confidence, MessageKey>> = {
    KNOWN: 'journeyControl.confidenceKnown',
    UNCERTAIN: 'journeyControl.confidenceUncertain',
    UNKNOWN: 'journeyControl.confidenceUnknown',
    SIMULATED: 'journeyControl.confidenceSimulated',
  };
  return t(keys[confidence as Confidence] ?? 'journeyControl.confidenceUnknown');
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
  const [journeyControlOpen, setJourneyControlOpen] = useState(false);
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

  // Resolved through the one sanctioned selector (see
  // src/domain/assistant/journey-case-selector.ts) so this lead card only
  // ever shows the canonical Journey Case for the one scenario it actually
  // belongs to — never overlaid onto an unrelated seeded journey. `journeyId`
  // is unaffected: it keeps addressing the frontend-derived journey that
  // Route/Platform/PNR below and every /journey/[id] surface use.
  const journeyActive = demoJourneyActive && frontend.kind === 'ready';
  const caseResolution = resolveJourneyCase({ scenarioId: session.scenarioId, journeyActive });
  const journeyCase = caseResolution.kind === 'CASE' ? caseResolution.case : null;
  const caseView = journeyCase ? journeyCaseView(journeyCase) : null;

  const [decisions, setDecisions] = useState<readonly DecisionRecord[]>([]);
  function recordDecision(record: Omit<DecisionRecord, 'id' | 'at'>) {
    setDecisions((previous) => [
      ...previous,
      { ...record, id: `demo_decision_${previous.length + 1}`, at: journeyCase?.updatedAt ?? updatedAt },
    ]);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 sm:px-6 lg:gap-8 lg:px-8 lg:py-8">
      {/* Brand header */}
      <div className="flex items-center justify-between gap-3 border-b border-divider pb-4">
        <div className="flex items-center gap-3">
          <Image
            src="/images/brand/yaatri-app-icon.svg"
            alt="Yaatri"
            width={40}
            height={40}
            className="h-10 w-10 rounded-xl"
          />
          <div>
            <h2 className="text-base font-bold text-navy">Yaatri</h2>
            <p className="text-[11px] text-slate">{t('home.independentPrototype')}</p>
          </div>
        </div>
        <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-navy">
          {t('home.simulatedBadge')}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('home.greeting')}</h1>
        <p className="text-sm text-slate">{t('home.subheading')}</p>
      </div>

      <div data-home-layout className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
      {/* Lead decision area: current journey/context, freshness, exactly one primary action */}
      {demoJourneyActive && frontend.kind === 'unavailable' ? (
        <ErrorState
          title={t('home.journeyUnavailableTitle')}
          body={frontend.error.message}
          preserved={frontend.error.preserved ?? []}
          altAction={{ label: t('home.planNewJourney'), href: '/plan' }}
        />
      ) : caseView ? (
        // A Journey Case has resolved for this scenario (see
        // src/domain/assistant/journey-case-selector.ts) — this card is the
        // case's own route, delay, transfer and original plan, never the
        // unrelated single-leg train the frontend view models derive.
        <section className="overflow-hidden rounded-[20px] border border-divider bg-white" aria-labelledby="journey-summary">
          <div className="border-b border-divider bg-navy px-5 py-4 text-white sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
              <p className="tracking-[0.04em] text-white/75">
                <span>{t('journeyControl.title')}</span> · {t('home.simulatedCase')} · {t('journeyControl.case')}{' '}
                <span className="tabular-nums">{caseView.caseId}</span>
              </p>
              <Freshness observed={observed(null, iso(caseView.updatedAt))} now={now} className="text-white/85" />
            </div>
            <h2 id="journey-summary" className="mt-3 text-xl font-semibold sm:text-2xl">{caseView.routeLabel}</h2>
            <p className="mt-1 text-sm leading-5 text-white/85">{caseView.impact ? t('home.caseImpact') : t('home.noDisruptionRecorded')}</p>
          </div>

          <div className="p-5 sm:p-6">
            <div className="grid grid-cols-[auto_1fr] gap-x-4">
              <div aria-hidden="true" className="mt-1 flex flex-col items-center">
                <span className="h-3 w-3 rounded-full border-2 border-navy bg-white" />
                <span className="my-1 h-12 border-l-2 border-dashed border-navy/45" />
                <span className="h-3 w-3 rounded-full bg-action-saffron ring-4 ring-warm-context" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate">{t('home.transferJourney')}</p>
                <p className="mt-1 text-lg font-semibold text-navy sm:text-xl">{t('home.originalPlanRetained')}</p>
                <dl className="mt-4 grid gap-2 rounded-xl bg-canvas p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-slate">{t('home.firstLegDelay')}</dt>
                    <dd className="mt-0.5 tabular-nums font-semibold text-navy">
                      {caseView.firstLegDelayMin !== null ? `+${caseView.firstLegDelayMin} ${t('journeyControl.min')}` : t('journeyControl.unknown')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate">{t('journeyControl.transferWindowLabel')}{caseView.transferStation ? ` · ${caseView.transferStation}` : ''}</dt>
                    <dd className="mt-0.5 tabular-nums font-semibold text-navy">
                      {caseView.revisedTransferWindowMin !== null
                        ? `${caseView.revisedTransferWindowMin} ${t('journeyControl.min')} · ${confidenceLabel(caseView.transferConfidenceLabel, t)}`
                        : t('journeyControl.unknown')}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-5 grid gap-px overflow-hidden rounded-xl border border-divider bg-divider text-sm sm:grid-cols-2">
              <p className="bg-white p-3 tabular-nums text-navy">{t('journeyControl.pnr')}: {caseView.pnr ?? t('journeyControl.unknown')}</p>
              <p className="bg-white p-3 text-navy"><span className="text-slate">{t('home.seat')}: </span><span className="font-semibold">{caseView.seatLabel ?? t('journeyControl.unknown')}</span></p>
              <p className="bg-white p-3 text-navy">{t('journeyControl.platform')}: {t('journeyControl.unknown')}</p>
              <p className="bg-white p-3 text-navy">{t('home.stepFreeTransfer')}: {t('journeyControl.unknown')}</p>
            </div>

            <p className="mt-4 text-xs leading-5 text-slate"><span className="font-semibold text-navy">{t('journeyControl.yourOriginalPlan')}: </span>{t('home.originalPlanDetail')}</p>
            <p className="mt-2 text-xs text-slate">{t('home.caseSourceNote')}</p>
            <Button variant="primary" fullWidth className="mt-5" onClick={() => setJourneyControlOpen(true)}>
              {t('action.openJourneyControl')}
            </Button>
          </div>
        </section>
      ) : demoJourneyActive && frontend.kind === 'ready' ? (
        <section className="rounded-xl bg-navy p-5 text-white sm:p-6" aria-labelledby="journey-summary">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="tabular-nums text-[11px] tracking-[0.04em] text-white/70">
                {frontend.ticket.kind === 'available'
                  ? `${frontend.activeJourney.trainNumber} · PNR ${frontend.ticket.value.pnr}`
                  : frontend.activeJourney.trainNumber}
              </p>
              <h2 id="journey-summary" className="mt-2 text-xl font-semibold sm:text-2xl">{frontend.activeJourney.trainName}</h2>
              <p className="mt-1 text-sm leading-5 text-white/85">{copy.detail}</p>
            </div>
            {renderHomeTicketStatus(frontend.ticket, t)}
          </div>
          <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-end gap-3 rounded-lg bg-white/5 p-4">
            <div>
              <p className="tabular-nums text-2xl font-bold sm:text-3xl">16:50</p>
              <p className="text-xs text-white/70">{frontend.activeJourney.from}</p>
            </div>
            <div aria-hidden="true" className="mb-3 h-px w-12 bg-white/40" />
            <div className="text-right">
              <p className="tabular-nums text-2xl font-bold sm:text-3xl">06:50</p>
              <p className="text-xs text-white/70">{frontend.activeJourney.to}</p>
            </div>
          </div>
          <p className="mt-5 text-sm font-medium text-white/85">{copy.title} · {Math.max(0, 180 - session.clockMin)} {t('home.minutesInDemo')}</p>
          <Freshness observed={observed('journey summary', updatedAt)} now={now} className="mt-2 text-white/85" />
          <Button variant="primary" fullWidth className="mt-5" onClick={() => router.push('/journey')}>
            {t('action.openJourney')}
          </Button>
        </section>
      ) : (
        <section
          className="overflow-hidden rounded-[20px] border border-divider bg-white"
          aria-labelledby="no-journey-summary"
        >
          <div className="relative h-44 overflow-hidden sm:h-52 lg:h-56">
            <Image
              src="/images/hero/rail-signal-journey-desktop.webp"
              alt={t('home.heroAlt')}
              fill
              priority
              sizes="(max-width: 640px) calc(100vw - 32px), (max-width: 1024px) calc(100vw - 48px), 832px"
              className="object-cover object-center"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-navy/15" />
            <p className="absolute bottom-4 left-5 rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-white">
              {t('home.heroTagline')}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <div aria-hidden="true" className="mb-4 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border-2 border-navy bg-white" />
              <span className="h-px flex-1 border-t border-dashed border-navy/35" />
              <span className="h-3 w-3 rounded-full bg-action-saffron ring-4 ring-warm-context" />
            </div>
            <h2 id="no-journey-summary" className="text-2xl font-semibold tracking-[-0.02em] text-navy">
              {t('home.noJourneyHeading')}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate">{t('home.noJourneyDescription')}</p>
            <Button variant="primary" fullWidth className="mt-5" onClick={() => router.push('/plan')}>
              {t('home.planJourney')}
            </Button>
          </div>
        </section>
      )}

      {hasOpenRefund ? (
        <Link
          href="/journey"
          className="flex min-h-11 flex-col justify-center rounded-xl border border-divider bg-white p-4 text-sm text-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          <span className="font-semibold text-navy">{t('home.refundUpdate')}</span>
          <span>{t('home.refundProcessing')}</span>
        </Link>
      ) : null}

      {demoJourneyActive && frontend.kind === 'ready' ? (
        <section className="flex flex-col gap-3 rounded-xl border border-divider bg-white p-5" aria-labelledby="plan-heading">
          <div>
            <h2 id="plan-heading" className="text-xl font-semibold text-navy">{t('home.planAnotherJourney')}</h2>
            <p className="mt-1 text-sm text-slate">{t('home.planDescription')}</p>
          </div>
          <Button variant="secondary" fullWidth onClick={() => router.push('/plan')}>{t('action.search')}</Button>
        </section>
      ) : null}
        </div>

        <aside className="flex min-w-0 flex-col gap-6 lg:col-span-4" aria-label={t('home.journeySupport')}>

      {/* Secondary navigation */}
      <section aria-labelledby="quick-tools-heading" className="flex flex-col gap-3">
        <h2 id="quick-tools-heading" className="text-xl font-semibold text-navy">
          {t('home.quickToolsHeading')}
        </h2>
        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-2">
          <li>
            <Link
              href="/pnr"
              className="flex min-h-24 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-action/40 hover:bg-warm-context/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <PnrIcon className="h-6 w-6 text-action" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-navy">{t('home.pnrStatus')}</p>
                <p className="text-xs text-slate">{t('home.liveChartBerth')}</p>
              </div>
            </Link>
          </li>

          <li>
            <Link
              href="/plan"
              className="flex min-h-24 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-action/40 hover:bg-warm-context/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <TrainIcon className="h-6 w-6 text-action" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-navy">{t('home.bookTrains')}</p>
                <p className="text-xs text-slate">{t('home.returnMultiCity')}</p>
              </div>
            </Link>
          </li>

          <li>
            <Link
              href="/services"
              className="flex min-h-24 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-action/40 hover:bg-warm-context/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <SupportIcon className="h-6 w-6 text-action" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-navy">{t('home.onboardHelp')}</p>
                <p className="text-xs text-slate">{t('home.foodCleaning')}</p>
              </div>
            </Link>
          </li>

          <li>
            <Link
              href="/account/grievances"
              className="flex min-h-24 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-action/40 hover:bg-warm-context/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <SafetyIcon className="h-6 w-6 text-orange" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-navy">{t('home.railMadad')}</p>
                <p className="text-xs text-slate">{t('home.grievancesSafety')}</p>
              </div>
            </Link>
          </li>
        </ul>
      </section>

      {recentSearches.length > 0 ? (
        <section className="flex flex-col gap-3" aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="text-xl font-semibold text-navy">{t('home.recentSearches')}</h2>
          <ul className="m-0 grid list-none gap-2 p-0">
            {recentSearches.map((search) => (
              <li key={`${search.from}-${search.to}-${search.date}-${search.trainClass}`}>
                <Link
                  href="/plan"
                  className="flex min-h-11 flex-col justify-center rounded-xl border border-divider bg-white p-4 text-sm text-slate transition-colors hover:border-action/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                >
                  <span className="font-semibold text-navy">{search.from} → {search.to}</span> · {search.date} · Class {search.trainClass} · {search.quota}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Link
        href="/trust"
        className="flex min-h-11 items-center rounded-xl border border-divider bg-canvas p-4 text-sm text-navy transition-colors hover:border-slate/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        {t('home.trustNote')}
      </Link>
        </aside>
      </div>

      {/* Opened by "Open Journey Control" above, passed the exact same case
          object the lead card just resolved — never a re-resolution that
          could, even in principle, disagree or open something else. */}
      {journeyCase ? (
        <BottomSheet open={journeyControlOpen} onClose={() => setJourneyControlOpen(false)} title={t('journeyControl.title')}>
          <JourneyControl
            journeyCase={journeyCase}
            journeyId={frontend.kind === 'ready' ? frontend.activeJourney.id : null}
            draftId={store.draft?.id ?? null}
            decisions={decisions}
            onDecision={recordDecision}
            onNavigate={() => setJourneyControlOpen(false)}
            offline={frontend.kind === 'ready' ? frontend.activeJourney.offline : false}
          />
        </BottomSheet>
      ) : null}
    </div>
  );
}
