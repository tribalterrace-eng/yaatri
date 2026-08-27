'use client';

import { useMemo, useState, type ComponentType, type ReactNode, type SVGProps } from 'react';
import Link from 'next/link';
import { ArrowRight, Info } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';

import {
  CleaningIcon,
  ElderlyAssistanceIcon,
  FoodIcon,
  LinenIcon,
  MedicalIcon,
  PorterIcon,
  SafetyIcon,
  SecurityIcon,
  TemperatureIcon,
  ToiletIcon,
  WaterIcon,
  WheelchairIcon,
} from '@/components/icons';
import { ServiceRequestCard } from '@/components/journey';
import { Freshness } from '@/components/rail/Freshness';
import { BottomSheet, Button, EmptyState, ErrorState } from '@/components/ui';
import { journeyCaseView, resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import type { JourneyPhase } from '@/domain/journey/machine';
import { isServiceOpen, type ServiceKind } from '@/domain/services/machine';
import type { ServiceRequest } from '@/domain/services/types';
import { demoId, iso, observed } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { resolveFoodEligibility } from '@/lib/food-eligibility';
import { resolveServiceEligibility } from '@/lib/service-eligibility';
import {
  GROUP_LABEL,
  SERVICE_CAPABILITIES,
  capabilityFor,
  pricingLabel,
  type ServiceCapabilityRecord,
} from '@/mocks/fixtures/service-capabilities';
import { useSessionStore } from '@/store/session';
import { useT } from '@/lib/use-t';
import type { MessageKey } from '@/lib/i18n';

export interface ServiceRequestGridProps {
  readonly journeyId: string;
}

const ICON: Record<ServiceKind, ComponentType<SVGProps<SVGSVGElement>>> = {
  food: FoodIcon,
  cleaning: CleaningIcon,
  toilet: ToiletIcon,
  water: WaterIcon,
  linen: LinenIcon,
  blanket: LinenIcon,
  pillow: LinenIcon,
  temperature: TemperatureIcon,
  porter: PorterIcon,
  wheelchair: WheelchairIcon,
  'elderly-assistance': ElderlyAssistanceIcon,
  medical: MedicalIcon,
  security: SecurityIcon,
  'women-safety': SafetyIcon,
};

const PHASE_LABEL: Record<string, MessageKey> = {
  PREPARING: 'services.phaseLabel.preparing',
  AT_STATION: 'services.phaseLabel.station',
  ONBOARD: 'services.phaseLabel.onboard',
  ARRIVING: 'services.phaseLabel.arriving',
  COMPLETED: 'services.phaseLabel.completed',
  CANCELLED: 'services.phaseLabel.cancelled',
};

const PHASE_COPY: Record<JourneyPhase, { readonly title: MessageKey; readonly body: MessageKey }> = {
  UPCOMING: { title: 'services.phase.upcoming.title', body: 'services.phase.upcoming.body' },
  PREPARING: { title: 'services.phase.preparing.title', body: 'services.phase.preparing.body' },
  AT_STATION: { title: 'services.phase.station.title', body: 'services.phase.station.body' },
  ONBOARD: { title: 'services.phase.onboard.title', body: 'services.phase.onboard.body' },
  ARRIVING: { title: 'services.phase.arriving.title', body: 'services.phase.arriving.body' },
  COMPLETED: { title: 'services.phase.completed.title', body: 'services.phase.completed.body' },
  CANCELLED: { title: 'services.phase.completed.title', body: 'services.phase.completed.body' },
};

function Shell({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">{children}</div>;
}

/** A value the prototype does not have. Said plainly, never filled in. */
function Unknown({ label }: { label: string }) {
  const t = useT();
  return (
    <span className="text-slate">
      {label}: <span className="font-semibold">{t('services.unknown')}</span>
    </span>
  );
}

function CapabilityFacts({ capability }: { capability: ServiceCapabilityRecord }) {
  const t = useT();
  return (
    <dl className="flex flex-col gap-1.5 text-xs">
      <div className="flex justify-between gap-3">
        <dt className="text-slate">{t('services.fact.price')}</dt>
        <dd className="font-semibold text-navy">{pricingLabel(capability.pricing)}</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-slate">{t('services.fact.availability')}</dt>
        <dd className="font-semibold text-navy">
          {capability.availability.kind === 'available'
            ? t('services.fact.supported')
            : capability.availability.kind === 'unavailable'
              ? capability.availability.reason
              : t('services.fact.unknownNotConfirmed')}
        </dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-slate">{t('services.fact.wait')}</dt>
        <dd className="font-semibold text-navy">
          {capability.etaMin === null ? t('services.fact.unknownNotSupplied') : `${t('services.about')} ${capability.etaMin} ${t('services.min')}`}
        </dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-slate">{t('services.fact.meetingPoint')}</dt>
        <dd className="font-semibold text-navy">
          {capability.meetingPoint ?? t('services.fact.unconfirmed')}
        </dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-slate">{t('services.fact.cancellation')}</dt>
        <dd className="text-right font-semibold text-navy">
          {capability.cancellation ?? t('services.fact.cancellationUnavailable')}
        </dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-slate">{t('services.fact.provider')}</dt>
        <dd className="font-semibold text-navy">{capability.provider ?? t('services.fact.noProvider')}</dd>
      </div>
    </dl>
  );
}

export function ServiceRequestGrid({ journeyId }: ServiceRequestGridProps) {
  const t = useT();
  const {
    session,
    draft,
    savedPassengers,
    foodCart,
    serviceRequests: storeServiceRequests,
    assistant,
    demoJourneyActive,
    upsertServiceRequest,
  } = useSessionStore(
    useShallow((s) => ({
      session: s.session,
      draft: s.draft,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      assistant: s.assistant,
      demoJourneyActive: s.demoJourneyActive,
      upsertServiceRequest: s.upsertServiceRequest,
    })),
  );
  const [openKind, setOpenKind] = useState<ServiceKind | null>(null);
  const [reviewingRequest, setReviewingRequest] = useState(false);
  const [confirmingUrgent, setConfirmingUrgent] = useState(false);

  const frontend = useMemo(
    () =>
      getDemoFrontendState({
        session,
        draft,
        savedPassengers,
        foodCart,
        serviceRequests: storeServiceRequests,
        assistant,
      }),
    [session, draft, savedPassengers, foodCart, storeServiceRequests, assistant],
  );

  // Resolved through the one sanctioned selector (see
  // src/domain/assistant/journey-case-selector.ts). Where a case resolves,
  // it is the authority for PNR and coach/berth below — a request raised on
  // this scenario carries the case's own D2/31, never a value invented from
  // the frontend's unrelated single-leg ticket.
  const caseResolution = useMemo(
    () => resolveJourneyCase({ scenarioId: session.scenarioId, journeyActive: demoJourneyActive }),
    [session.scenarioId, demoJourneyActive],
  );
  const journeyCase = caseResolution.kind === 'CASE' ? caseResolution.case : null;
  const caseView = useMemo(() => (journeyCase ? journeyCaseView(journeyCase) : null), [journeyCase]);

  if (!demoJourneyActive) {
    return (
      <Shell>
        <EmptyState
          title={t('services.noJourney')}
          body={t('services.noJourneyBody')}
          action={{ label: t('services.planJourney'), href: '/plan' }}
        />
      </Shell>
    );
  }

  if (frontend.kind === 'unavailable') {
    return (
      <Shell>
        <ErrorState
          title={t('services.unavailable')}
          body={frontend.error.message}
          preserved={frontend.error.preserved ?? []}
          altAction={{ label: t('services.backTrips'), href: '/journey' }}
        />
      </Shell>
    );
  }

  if (frontend.activeJourney.id !== journeyId) {
    return (
      <Shell>
        <ErrorState
          title={t('services.journeyUnavailable')}
          body={t('services.resetBody')}
          preserved={['saved trips']}
          altAction={{ label: t('services.backTrips'), href: '/journey' }}
        />
      </Shell>
    );
  }

  const { activeJourney, ticket, now, serviceRequests } = frontend;
  const backHref = `/journey/${activeJourney.id}`;
  const phaseDemoHref = `${backHref}#journey-phase-demo`;

  const currentLeg = journeyCase?.legs[0] ?? null;

  const seat = ticket.kind === 'available' ? ticket.value.passengers[0]?.status : null;
  const frontendBerthInfo = seat && (seat.kind === 'CNF' || seat.kind === 'RAC') ? { coach: seat.coach, berth: seat.berth } : null;
  const berthInfo = caseView
    ? caseView.coach !== null && caseView.berth !== null
      ? { coach: caseView.coach, berth: caseView.berth }
      : null
    : frontendBerthInfo;
  const pnr = caseView ? (caseView.pnr ?? '') : ticket.kind === 'available' ? ticket.value.pnr : '';
  const phase = activeJourney.snapshot.phase;
  const offline = activeJourney.offline;
  const completed = phase === 'COMPLETED';
  const stationContext = journeyCase
    ? phase === 'ARRIVING'
      ? journeyCase.legs[journeyCase.legs.length - 1]?.toStation ?? null
      : currentLeg?.fromStation ?? null
    : null;

  const journeyRequests = serviceRequests.filter((request) => request.journeyId === activeJourney.id);
  const activeRequests = journeyRequests.filter((request) => isServiceOpen(request.state));
  const pastRequests = journeyRequests.filter((request) => !isServiceOpen(request.state));

  function existingOpenRequest(kind: ServiceKind): ServiceRequest | null {
    return journeyRequests.find((request) => request.kind === kind && isServiceOpen(request.state)) ?? null;
  }

  function submit(kind: ServiceKind) {
    if (!berthInfo) return;
    const capability = capabilityFor(kind);
    if (!capability || !resolveServiceEligibility({ capability, phase, journeyCase }).eligible) return;
    const request: ServiceRequest = {
      id: demoId('service', `${activeJourney.id}-${kind}`),
      // Same key for the same journey and need: a repeat tap reopens the
      // active request rather than creating a second one.
      idempotencyKey: `demo_service_${activeJourney.id}_${kind}`,
      kind,
      state: 'REQUESTED',
      journeyId: activeJourney.id,
      pnr,
      coach: berthInfo.coach,
      berth: berthInfo.berth,
      requestedAt: now,
      // Only a capability record may supply an ETA. Never invented here.
      etaMin: capability.etaMin,
    };
    upsertServiceRequest(request);
    setOpenKind(null);
    setReviewingRequest(false);
    setConfirmingUrgent(false);
  }

  const requestable = completed
    ? []
    : SERVICE_CAPABILITIES.filter(
        (capability) =>
          !capability.urgent && resolveServiceEligibility({ capability, phase, journeyCase }).eligible,
      );
  const urgent = completed
    ? []
    : SERVICE_CAPABILITIES.filter(
        (capability) =>
          capability.urgent && resolveServiceEligibility({ capability, phase, journeyCase }).eligible,
      );
  const groups = ['hygiene-comfort', 'mobility-companion', 'boarding-arrival'] as const;
  const phasePreview = completed
    ? []
    : SERVICE_CAPABILITIES.filter(
        (capability) =>
          !capability.urgent &&
          capability.phases.includes(phase) &&
          !resolveServiceEligibility({ capability, phase, journeyCase }).eligible,
      );
  const phaseCopy = PHASE_COPY[phase];
  const previewTitle = phase === 'AT_STATION' ? t('services.stationPreview') : t('services.phasePreview');
  // Recommendation pairs with active requests in row 1 (both are typically
  // short), and urgent assistance always stays in row 2 — beside whichever
  // left-column card actually lands there (the phase preview when it's
  // shown, otherwise the catalogue directly). Pairing similarly-short cards
  // and letting the catalogue (usually the tallest card on the page) run
  // into its own row afterward means any leftover empty space trails at the
  // bottom of a column instead of splitting two visible cards apart.
  const catalogueRowClass = phasePreview.length > 0 ? 'lg:row-start-3' : 'lg:row-start-2';

  // One recommendation, and only when the capability actually supports it.
  const foodEligible = resolveFoodEligibility({
    hasJourneyCase: Boolean(journeyCase),
    hasConfirmedTicket: ticket.kind === 'available',
    hasConfirmedSeat: berthInfo !== null,
    offline,
    phase,
    nextStop: activeJourney.snapshot.nextStop.value,
    cutoffMin: activeJourney.snapshot.foodCutoffMin,
  }).eligible;

  const recommendation = foodEligible
    ? {
        title: t('services.recommendation.foodTitle'),
        desc: `Ordering for ${activeJourney.snapshot.nextStop.value?.stationName ?? 'the next stop'} closes in ${activeJourney.snapshot.foodCutoffMin} minutes in this simulation.`,
        actionLabel: t('services.recommendation.openFood'),
        href: `/journey/${activeJourney.id}/food`,
      }
    : requestable.find((record) => record.kind === 'porter')
      ? {
          title: phase === 'ARRIVING' ? t('services.recommendation.arrivalPorter') : t('services.recommendation.porter'),
          desc: stationContext
            ? `Support is only a simulated capability at ${stationContext}. Price, meeting point and approximate wait are not confirmed.`
            : 'Price, meeting point and approximate wait are not confirmed for this simulated capability.',
          actionLabel: t('services.recommendation.reviewPorter'),
          kind: 'porter' as const,
        }
      : null;

  // Whatever is already promoted to the one recommendation card above must
  // not also appear in the catalogue below it — otherwise porter support
  // (or any future recommended capability) shows up twice on the same page.
  const catalogueItems = recommendation && 'kind' in recommendation
    ? requestable.filter((record) => record.kind !== recommendation.kind)
    : requestable;

  const openCapability = openKind ? capabilityFor(openKind) : null;
  const openCapabilityEligibility = openCapability
    ? resolveServiceEligibility({ capability: openCapability, phase, journeyCase }).eligible
    : null;
  const openCapabilityEligible = openCapabilityEligibility === true;

  return (
    <Shell>
      {/* ——— 1. Journey context, freshness and the simulation boundary. */}
      <section aria-labelledby="journey-context-heading" className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 id="journey-context-heading" className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
                {t('services.concierge.heading')}
              </h1>
              <p className="text-sm leading-5 text-slate">
                {t('services.concierge.subtitle')}
              </p>
              <h2 className="mt-3 text-base font-bold text-navy">{t(phaseCopy.title)}</h2>
              <p className="mt-1 text-xs leading-5 text-slate">{t(phaseCopy.body)}</p>
            </div>
          <span className="w-fit shrink-0 rounded-full bg-canvas px-3 py-1 text-[11px] font-semibold text-navy">
            {t('services.simulated')}
          </span>
        </div>

        <div className="rounded-xl border border-divider bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-navy">
              {/* The case's own current leg identity when one has resolved —
                  never the frontend's unrelated single-leg train, which would
                  otherwise disagree with the case-sourced PNR/coach/berth
                  directly below it. */}
              <span className="tabular-nums">{currentLeg ? currentLeg.trainNumber : activeJourney.trainNumber}</span>{' '}
              · {currentLeg ? currentLeg.trainName : activeJourney.trainName}
            </p>
            <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-navy">
              {PHASE_LABEL[phase] ? t(PHASE_LABEL[phase]) : phase}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate">
            {berthInfo ? (
              <>
                {t('services.pnr')} <span className="tabular-nums">{pnr || t('services.unknown')}</span> · {t('services.coach')}{' '}
                <span className="tabular-nums">{berthInfo.coach}</span> · Berth{' '}
                <span className="tabular-nums">{berthInfo.berth}</span>
              </>
            ) : (
              <Unknown label="Coach and berth" />
            )}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate">
            <Freshness
              observed={caseView ? observed(null, iso(caseView.updatedAt)) : activeJourney.snapshot.delayMin}
              now={now}
            />
            <span>
              Source: <span className="font-semibold">{caseView ? 'Simulated Journey Case' : 'Simulated journey'}</span>
            </span>
            {caseView ? (
              <span>
                {t('services.case')} <span className="tabular-nums">{caseView.caseId}</span>
              </span>
            ) : null}
          </div>
          {offline ? (
            <p className="mt-2 rounded-lg bg-canvas p-2 text-[11px] text-navy">
              {t('services.offlineBody')}
            </p>
          ) : null}
        </div>
      </section>

      {!berthInfo ? (
        <EmptyState
          title={t('services.seatNeeded.title')}
          body={t('services.seatNeeded.body')}
          action={{ label: t('services.backJourney'), href: backHref }}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          {/* ——— 2. One truthful, phase-aware recommendation. */}
          <section aria-labelledby="recommendation-heading" className="order-1 lg:col-span-7 lg:row-start-1">
            <h2 id="recommendation-heading" className="sr-only">
              {t('services.recommendation.heading')}
            </h2>
            {recommendation ? (
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-action-saffron/30 bg-warm-context p-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-semibold text-navy">{recommendation.title}</h3>
                  <p className="mt-1 text-sm leading-5 text-slate">{recommendation.desc}</p>
                </div>
                {'href' in recommendation && recommendation.href ? (
                  <Link
                    href={recommendation.href}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-action-saffron px-4 text-xs font-semibold text-white hover:bg-action-saffron/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    {foodEligible ? t('services.orderFood') : recommendation.actionLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenKind(recommendation.kind ?? 'porter');
                      setReviewingRequest(false);
                    }}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-action-saffron px-4 text-xs font-semibold text-white hover:bg-action-saffron/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    {recommendation.actionLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-xl border border-divider bg-white p-4 text-xs text-slate">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
                <p>
                  {completed
                    ? 'This journey is complete. No new onboard request can be raised.'
                    : offline
                      ? 'No recommendation while offline — eligibility depends on data this prototype cannot read right now.'
                    : t('services.recommendation.none')}
                </p>
              </div>
            )}
          </section>

          {phasePreview.length > 0 ? (
            <section aria-labelledby="phase-preview-heading" className="order-2 rounded-xl border border-divider bg-white p-4 lg:col-span-7 lg:row-start-2">
              <h2 id="phase-preview-heading" className="text-base font-bold text-navy">
                {previewTitle}
              </h2>
              <p className="mt-1 text-xs leading-5 text-slate">{t('services.phasePreviewBody')}</p>
              <ul className="mt-3 divide-y divide-divider border-y border-divider">
                {phasePreview.map((capability) => {
                  const Icon = ICON[capability.kind];
                  return (
                    <li key={capability.kind} className="flex min-h-11 items-center gap-3 py-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-canvas text-navy">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="flex flex-1 flex-col">
                        <span className="text-sm font-semibold text-navy">{capability.title}</span>
                        <span className="text-xs text-slate">{t('services.availabilityUnknown')}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <Link
                href={phaseDemoHref}
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-link underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                {t('services.previewAnotherPhase')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </section>
          ) : null}

          {/* ——— 3. Active requests, before the general catalogue. */}
          <section aria-labelledby="active-requests-heading" className="order-3 flex flex-col gap-3 lg:col-start-8 lg:row-start-1 lg:col-span-5">
            <h2 id="active-requests-heading" className="text-base font-bold text-navy">
              {t('services.activeRequests')}{activeRequests.length > 0 ? ` (${activeRequests.length})` : ''}
            </h2>
            {activeRequests.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {activeRequests.map((request) => (
                  <li key={request.id}>
                    <ServiceRequestCard request={request} now={now} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-divider bg-white p-4 text-xs text-slate">
                {t('services.noActiveRequests')}
              </p>
            )}
          </section>

          {/* ——— 4. Requestable practical assistance, grouped by need. */}
          <section aria-labelledby="practical-help-heading" className={`order-4 flex flex-col gap-4 lg:col-span-7 ${catalogueRowClass}`}>
            <h2 id="practical-help-heading" className="text-base font-bold text-navy">
              {t('services.practicalHelp')}
            </h2>
            {phase === 'ONBOARD' ? (
              <h3 className="-mt-2 text-xs font-bold uppercase tracking-wider text-slate">{t('services.availableOnboard')}</h3>
            ) : null}
            {catalogueItems.length === 0 ? (
              completed ? (
                <div className="flex flex-col gap-3">
                  <p className="rounded-xl border border-divider bg-white p-4 text-xs text-slate">
                    No onboard help is offered after a journey completes.
                  </p>
                  <div className="flex flex-col gap-3 rounded-xl border border-divider bg-white p-5">
                    <h3 className="text-sm font-bold text-navy">Onward Travel & Arrival Services</h3>
                    <p className="text-xs text-slate">Your train journey has concluded. Access station facilities, onward connections, or download your tax invoice below.</p>
                    <div className="mt-1 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Link href="/stay" className="flex items-center gap-3 rounded-lg border border-divider p-3 transition hover:border-navy hover:bg-canvas">
                      <span className="flex h-9 w-9 items-center justify-center rounded bg-warm-context text-base font-bold text-orange">🏨</span>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-navy">Station Retiring Rooms</span>
                        <span className="text-[11px] text-slate">Book AC pods & deluxe rooms</span>
                      </div>
                    </Link>
                    <Link href="/bus" className="flex items-center gap-3 rounded-lg border border-divider p-3 transition hover:border-navy hover:bg-canvas">
                      <span className="flex h-9 w-9 items-center justify-center rounded bg-warm-context text-base font-bold text-action">🚌</span>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-navy">Connecting Buses</span>
                        <span className="text-[11px] text-slate">Direct state transport routes</span>
                      </div>
                    </Link>
                    <Link href={`/journey/${journeyId}/tdr`} className="flex items-center gap-3 rounded-lg border border-divider p-3 transition hover:border-navy hover:bg-canvas">
                      <span className="flex h-9 w-9 items-center justify-center rounded bg-warm-context text-base font-bold text-slate">📑</span>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-navy">File TDR / Refund</span>
                        <span className="text-[11px] text-slate">Ticket deposit receipt claim</span>
                      </div>
                    </Link>
                    <Link href={`/account/history`} className="flex items-center gap-3 rounded-lg border border-divider p-3 transition hover:border-navy hover:bg-canvas">
                      <span className="flex h-9 w-9 items-center justify-center rounded bg-warm-context text-base font-bold text-cnf">🧾</span>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-navy">Download Tax Invoice</span>
                        <span className="text-[11px] text-slate">Official GST trip receipt</span>
                      </div>
                    </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="rounded-xl border border-divider bg-white p-4 text-xs text-slate">
                  {t('services.noSupportedOption')}
                </p>
              )
            ) : (

              groups.map((group) => {
                const items = catalogueItems.filter((record) => record.group === group);
                if (items.length === 0) return null;
                return (
                  <div key={group} className="flex flex-col gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate">
                      {GROUP_LABEL[group]}
                    </h3>
                    <ul className="flex flex-col gap-2">
                      {items.map((record) => {
                        const Icon = ICON[record.kind];
                        const open = existingOpenRequest(record.kind);
                        return (
                          <li key={record.kind}>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenKind(record.kind);
                                setReviewingRequest(false);
                              }}
                              className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-divider bg-white p-3 text-left transition-colors hover:border-slate/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                            >
                              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-canvas text-navy">
                                <Icon className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <span className="flex flex-1 flex-col">
                                <span className="text-sm font-semibold text-navy">{record.title}</span>
                                <span className="text-xs text-slate">
                                  {pricingLabel(record.pricing)} ·{' '}
                                  {record.etaMin === null ? t('services.noWaitProvided') : `${t('services.about')} ${record.etaMin} ${t('services.min')}`}
                                </span>
                              </span>
                              {open ? (
                                <span className="shrink-0 rounded-full bg-action/10 px-2 py-0.5 text-[11px] font-semibold text-action">
                                  {t('services.status.REQUESTED')}
                                </span>
                              ) : null}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })
            )}
          </section>

          {/* ——— 5. Urgent assistance. A separate region, never commerce. */}
          <section
            id="urgent-assistance"
            aria-labelledby="urgent-heading"
            className="order-5 flex flex-col gap-3 rounded-xl border-2 border-emergency/40 bg-emergency-surface p-4 lg:col-start-8 lg:row-start-2 lg:col-span-5"
          >
            <div>
              <h2 id="urgent-heading" className="text-base font-bold text-emergency">
                {t('services.urgent.heading')}
              </h2>
              <p className="mt-1 text-xs text-navy">
                These are kept separate from ordinary requests. In this prototype an urgent request is
                <strong> simulated</strong>: it is recorded locally and cannot guarantee, dispatch or contact a
                real responder. In a real emergency, use the help available to you on the train or at the
                station.
              </p>
            </div>
            {urgent.length === 0 ? (
              <p className="text-xs text-navy">
                {t('services.urgent.none')}
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {urgent.map((record) => {
                  const Icon = ICON[record.kind];
                  const open = existingOpenRequest(record.kind);
                  return (
                    <li key={record.kind}>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenKind(record.kind);
                          setReviewingRequest(false);
                          setConfirmingUrgent(false);
                        }}
                        className="flex min-h-11 w-full items-center gap-3 rounded-lg border border-emergency/30 p-3 text-left transition-colors hover:border-emergency/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emergency-tint text-emergency">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="flex flex-1 flex-col">
                          <span className="text-sm font-semibold text-navy">{record.title}</span>
                          <span className="text-xs text-slate">{t('services.urgent.requestNote')}</span>
                        </span>
                        {open ? (
                          <span className="shrink-0 rounded-full bg-emergency/10 px-2 py-0.5 text-[11px] font-semibold text-emergency">
                            {t('services.status.REQUESTED')}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Past requests remain readable after completion. */}
          {pastRequests.length > 0 ? (
            <section aria-labelledby="past-requests-heading" className="order-6 flex flex-col gap-3 lg:col-span-7">
              <h2 id="past-requests-heading" className="text-base font-bold text-navy">
                {t('services.pastRequests')}
              </h2>
              <ul className="flex flex-col gap-3">
                {pastRequests.map((request) => (
                  <li key={request.id}>
                    <ServiceRequestCard request={request} now={now} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}

      {/* ——— One reusable request sheet for every non-food need. */}
      {openKind && openCapability && openCapabilityEligible ? (
        <BottomSheet
          open
          onClose={() => {
            setOpenKind(null);
            setReviewingRequest(false);
            setConfirmingUrgent(false);
          }}
          title={
            openCapability.kind === 'porter'
              ? phase === 'ARRIVING'
              ? t('services.sheet.porterArrival')
                : t('services.sheet.porterBoarding')
              : openCapability.title
          }
        >
          {(() => {
            const existing = existingOpenRequest(openKind);
            if (existing) {
              return (
                <div className="flex flex-col gap-3 pb-2">
                  <p className="text-sm text-slate">
                    {t('services.sheet.existingRequest')}
                  </p>
                  <ServiceRequestCard request={existing} now={now} />
                </div>
              );
            }

            if (offline) {
              return (
                <p className="pb-2 text-sm text-slate">
                  {t('services.sheet.offline')}
                </p>
              );
            }

            return (
              <div className="flex flex-col gap-4 pb-2">
                <p className="text-sm leading-5 text-slate">{openCapability.meaning}</p>

                {/* Read-only journey context, never re-asked of the passenger. */}
                <section className="rounded-lg bg-canvas p-3 text-sm" aria-labelledby="attached-context-heading">
                  <h3 id="attached-context-heading" className="text-xs font-bold uppercase tracking-wider text-slate">
                    {t('services.sheet.attachedContext')}
                  </h3>
                  <dl className="mt-2 flex flex-col gap-1.5 text-xs">
                    <div className="flex justify-between gap-3">
                        <dt className="text-slate">{t('services.sheet.train')}</dt>
                      <dd className="text-right font-semibold text-navy">
                        <span className="tabular-nums">{currentLeg ? currentLeg.trainNumber : activeJourney.trainNumber}</span>{' '}
                        · {currentLeg ? currentLeg.trainName : activeJourney.trainName}
                      </dd>
                    </div>
                    {currentLeg ? (
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate">{t('services.sheet.journeyLeg')}</dt>
                        <dd className="text-right font-semibold text-navy">
                          {currentLeg.fromStation} → {currentLeg.toStation}
                        </dd>
                      </div>
                    ) : null}
                    <div className="flex justify-between gap-3">
                        <dt className="text-slate">{t('services.pnr')}</dt>
                        <dd className="tabular-nums font-semibold text-navy">{pnr || t('services.unknown')}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-slate">{t('services.sheet.journeyPhase')}</dt>
                        <dd className="font-semibold text-navy">{PHASE_LABEL[phase] ? t(PHASE_LABEL[phase]) : phase}</dd>
                    </div>
                    {berthInfo ? (
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate">{t('services.sheet.coachBerth')}</dt>
                        <dd className="tabular-nums font-semibold text-navy">
                          {berthInfo.coach} · {berthInfo.berth}
                        </dd>
                      </div>
                    ) : null}
                    {stationContext ? (
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate">{t('services.sheet.relevantStation')}</dt>
                        <dd className="text-right font-semibold text-navy">{stationContext}</dd>
                      </div>
                    ) : null}
                    {journeyCase ? (
                      <div className="flex justify-between gap-3">
                        <dt className="text-slate">{t('services.sheet.journeyCase')}</dt>
                        <dd className="tabular-nums text-right font-semibold text-navy">{journeyCase.id}</dd>
                      </div>
                    ) : null}
                  </dl>
                </section>

                <CapabilityFacts capability={openCapability} />

                {openCapability.kind === 'porter' && journeyCase ? (
                  <p className="rounded-lg bg-canvas p-3 text-xs leading-5 text-slate">
                    {t('services.sheet.casePorterNote')}
                  </p>
                ) : null}

                <p className="text-[11px] text-slate">
                  Simulated service record · source {openCapability.source.toLowerCase()} · updated{' '}
                  <span className="tabular-nums">{openCapability.updatedAt.slice(0, 10)}</span>
                </p>

                {openCapability.urgent ? (
                  confirmingUrgent ? (
                    <div className="flex flex-col gap-3 rounded-lg border border-emergency/40 bg-emergency-surface p-3">
                      <p className="text-sm font-semibold text-emergency">
                        {t('services.sheet.urgentConfirmTitle')}
                      </p>
                      <p className="text-xs text-navy">
                        {t('services.sheet.urgentConfirmBody')} {berthInfo?.coach} · {berthInfo?.berth}.
                      </p>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Button variant="primary" fullWidth onClick={() => submit(openKind)}>
                          {t('services.sheet.yesRecord')}
                        </Button>
                        <Button variant="secondary" fullWidth onClick={() => setConfirmingUrgent(false)}>
                          {t('services.sheet.cancel')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button variant="primary" fullWidth onClick={() => setConfirmingUrgent(true)}>
                      Request urgent help
                    </Button>
                  )
                ) : reviewingRequest ? (
                  <div className="flex flex-col gap-3 rounded-lg border border-action/30 bg-warm-context p-3">
                    <div>
                      <p className="text-sm font-semibold text-navy">{t('services.sheet.reviewTitle')}</p>
                      <p className="mt-1 text-xs leading-5 text-slate">
                        {t('services.sheet.reviewBody')}
                      </p>
                    </div>
                    <p className="text-xs text-slate">{t('services.sheet.notSent')}</p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Button variant="primary" fullWidth onClick={() => submit(openKind)}>
                        {t('services.sheet.confirmRecord')}
                      </Button>
                      <Button variant="secondary" fullWidth onClick={() => setReviewingRequest(false)}>
                        {t('services.sheet.edit')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button variant="primary" fullWidth onClick={() => setReviewingRequest(true)}>
                    {t('services.sheet.continueReview')}
                  </Button>
                )}
              </div>
            );
          })()}
        </BottomSheet>
      ) : null}
    </Shell>
  );
}
