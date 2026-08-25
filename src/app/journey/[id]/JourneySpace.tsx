'use client';

import { useState, type ReactNode } from 'react';

import Link from 'next/link';

import { CoachPositionVisualizer, InTransitFoodCard, JourneyLiveHeader, JourneyPhaseGuide, ServiceRequestCard, StationNavigator, StationTimeline, TicketCard, WakeUpAlertCard } from '@/components/journey';
import { FoodIcon, RefundIcon, SupportIcon } from '@/components/icons';
import { Freshness, RailProgress } from '@/components/rail';
import { buttonClasses } from '@/components/ui/Button';
import { EmptyState, ErrorState } from '@/components/ui';
import type { LegState } from '@/domain/assistant/journey-case';
import { journeyCaseView, resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import type { JourneyPhase } from '@/domain/journey/machine';
import { isRefundOpen } from '@/domain/resolve/machine';
import { formatTimeIST, iso, observed } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { resolveFoodEligibility, type FoodEligibilityCode } from '@/lib/food-eligibility';
import { resolveServiceEligibility } from '@/lib/service-eligibility';
import { SERVICE_CAPABILITIES } from '@/mocks/fixtures/service-capabilities';
import { useSessionStore } from '@/store/session';
import { useT } from '@/lib/use-t';
import type { MessageKey } from '@/lib/i18n';

/** The same word choice `JourneyControl` uses for a leg's state — kept in
 * sync deliberately so the same fact reads identically wherever it appears. */
function legStateLabel(state: LegState): MessageKey {
  if (state === 'DELAYED') return 'journeySpace.leg.delayed';
  if (state === 'AFFECTED') return 'journeySpace.leg.affected';
  if (state === 'ON_TIME') return 'journeySpace.leg.onTime';
  return 'journeySpace.unknown';
}

export interface JourneySpaceProps {
  readonly journeyId: string;
}

/**
 * The canonical demo journey date whenever no booking draft supplies one —
 * the same literal `src/lib/demo-view-models.ts`'s frozen `bookingContext`
 * falls back to for this exact case, not a new invented value.
 */
const DEFAULT_JOURNEY_DATE = '2026-08-24';

/**
 * The phase name shown to a passenger — matching `JourneySummaryCard`'s own
 * label so the same phase reads identically wherever it appears on this
 * page (recognition rather than recall).
 */
const PHASE_TITLE: Record<JourneyPhase, MessageKey> = {
  UPCOMING: 'journeySpace.phase.upcoming.title',
  PREPARING: 'journeySpace.phase.preparing.title',
  AT_STATION: 'journeySpace.phase.station.title',
  ONBOARD: 'journeySpace.phase.onboard.title',
  ARRIVING: 'journeySpace.phase.arriving.title',
  COMPLETED: 'journeySpace.phase.completed.title',
  CANCELLED: 'journeySpace.phase.cancelled.title',
};

const PHASE_MEANING: Record<JourneyPhase, MessageKey> = {
  UPCOMING: 'journeySpace.phase.upcoming.body',
  PREPARING: 'journeySpace.phase.preparing.body',
  AT_STATION: 'journeySpace.phase.station.body',
  ONBOARD: 'journeySpace.phase.onboard.body',
  ARRIVING: 'journeySpace.phase.arriving.body',
  COMPLETED: 'journeySpace.phase.completed.body',
  CANCELLED: 'journeySpace.phase.cancelled.body',
};

const NO_ACTION_TEXT: Record<JourneyPhase, MessageKey> = {
  UPCOMING: 'journeySpace.action.upcoming',
  PREPARING: 'journeySpace.action.preparing',
  AT_STATION: 'journeySpace.action.station',
  ONBOARD: 'journeySpace.action.onboard',
  ARRIVING: 'journeySpace.action.arriving',
  COMPLETED: 'journeySpace.action.completed',
  CANCELLED: 'journeySpace.action.cancelled',
};

type PrimaryActionKey = 'refund' | 'food' | 'services';

interface PrimaryAction {
  readonly key: PrimaryActionKey;
  readonly label: string;
  readonly href: string;
  readonly reason: string;
}

interface SecondaryItem {
  readonly key: string;
  readonly icon: ReactNode;
  readonly label: string;
  readonly note: string;
  readonly href: string | null;
}

/**
 * Exactly one prominent next action for the current phase — never a grid of
 * equally-weighted tiles. Priority: an open refund always needs resolving
 * first; otherwise the phase-relevant onboard action (food while eligible,
 * else general onboard services); otherwise no action is forced.
 */
function resolvePrimaryAction(params: {
  readonly journeyId: string;
  readonly refundOpen: boolean;
  readonly foodCutoffActive: boolean;
  readonly foodReason: string;
  readonly servicesEligible: boolean;
  readonly servicesLabel: string;
  readonly servicesReason: string;
}): PrimaryAction | null {
  const { journeyId, refundOpen, foodCutoffActive, foodReason, servicesEligible, servicesLabel, servicesReason } = params;

  if (refundOpen) {
    return { key: 'refund', label: 'View refund timeline', href: `/journey/${journeyId}/refund`, reason: 'Your refund is still processing.' };
  }
  // Food only takes the one prominent slot while a real cutoff is running
  // (onboard, window still open) — that is genuinely the most urgent thing
  // right now. Routine, non-urgent browsing belongs in the secondary list.
  if (foodCutoffActive) {
    return { key: 'food', label: 'Order food', href: `/journey/${journeyId}/food`, reason: foodReason };
  }
  if (servicesEligible) {
    return {
      key: 'services',
      label: servicesLabel,
      href: `/journey/${journeyId}/services`,
      reason: servicesReason,
    };
  }
  return null;
}

function Shell({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">{children}</div>;
}

function foodReasonFor(code: FoodEligibilityCode): MessageKey {
  switch (code) {
    case 'CASE_CAPABILITY_UNKNOWN': return 'journeySpace.food.caseUnknown';
    case 'TICKET_REQUIRED': return 'journeySpace.food.ticketRequired';
    case 'SEAT_REQUIRED': return 'journeySpace.food.seatRequired';
    case 'OFFLINE': return 'journeySpace.food.offline';
    case 'PHASE_UNAVAILABLE': return 'journeySpace.food.phaseUnavailable';
    case 'STOP_UNKNOWN': return 'journeySpace.food.stopUnknown';
    case 'CUTOFF_UNKNOWN': return 'journeySpace.food.cutoffUnknown';
    case 'CUTOFF_PASSED': return 'journeySpace.food.cutoffPassed';
    case 'OUTLET_UNAVAILABLE': return 'journeySpace.food.outletUnavailable';
    case 'ELIGIBLE': return 'journeySpace.food.eligible';
  }
}

export function JourneySpace({ journeyId }: JourneySpaceProps) {
  const t = useT();
  const [planBOpen, setPlanBOpen] = useState(false);
  const state = useSessionStore();
  const frontend = getDemoFrontendState({
    session: state.session,
    draft: state.draft,
    savedPassengers: state.savedPassengers,
    foodCart: state.foodCart,
    serviceRequests: state.serviceRequests,
    assistant: state.assistant,
  });

  // Invariant 5 (BUILD/NEXT_SESSION_PICKUP.md §4): `getDemoFrontendState`
  // derives a journey from the scenario alone and never consults
  // `demoJourneyActive`, so without this check a journey viewed earlier keeps
  // rendering full live status, PNR and route here even after the user has
  // returned to "Continue as demo" (which sets `demoJourneyActive: false`) and
  // has no journey. Same gate as `journey/page.tsx`, `/account` and `/services`.
  if (!state.demoJourneyActive) {
    return (
      <Shell>
        <EmptyState
          title={t('journeySpace.noJourney')}
          body={t('journeySpace.noJourneyBody')}
          action={{ label: t('journeySpace.planJourney'), href: '/plan' }}
        />
      </Shell>
    );
  }

  if (frontend.kind === 'unavailable') {
    return (
      <Shell>
        <ErrorState
          title={t('journeySpace.unavailable')}
          body={frontend.error.message}
          preserved={frontend.error.preserved ?? []}
          altAction={{ label: t('journeySpace.backTrips'), href: '/journey' }}
        />
      </Shell>
    );
  }

  if (frontend.activeJourney.id !== journeyId) {
    return (
      <Shell>
        <ErrorState
          title={t('journeySpace.unavailable')}
          body={t('journeySpace.resetBody')}
          preserved={['saved passengers', 'saved trips']}
          altAction={{ label: t('journeySpace.backTrips'), href: '/journey' }}
        />
      </Shell>
    );
  }

  const { activeJourney, ticket, now, refund, serviceRequests, chart } = frontend;

  // Resolved through the one sanctioned selector (see
  // src/domain/assistant/journey-case-selector.ts). By this point
  // `state.demoJourneyActive` and `frontend.kind === 'ready'` are both
  // already guaranteed by the guards above. When a case resolves, it is the
  // authority for route, legs, PNR, coach/berth and disruption below — the
  // frontend's own single-leg fixture (trainNumber 12951 etc.) is never
  // shown alongside it, so the two never contradict each other on this page.
  const caseResolution = resolveJourneyCase({ scenarioId: state.session.scenarioId, journeyActive: true });
  const journeyCase = caseResolution.kind === 'CASE' ? caseResolution.case : null;
  const caseView = journeyCase ? journeyCaseView(journeyCase) : null;
  const caseFirstLeg = journeyCase?.legs[0] ?? null;
  const caseTransfer = journeyCase?.transfers[0] ?? null;

  const phase = activeJourney.snapshot.phase;
  const waitlistedPassenger = ticket.kind === 'available'
    ? ticket.value.passengers.find((passenger) => passenger.status.kind === 'WL')
    : undefined;
  const nextStop = activeJourney.snapshot.nextStop.value;
  const delayMin = activeJourney.snapshot.delayMin.value;
  const cutoffMin = activeJourney.snapshot.foodCutoffMin;
  const refundOpen = Boolean(refund && isRefundOpen(refund.state));
  const journeyServiceRequests = serviceRequests.filter((request) => request.journeyId === activeJourney.id);

  // A confirmed ticket is necessary but not sufficient for food ordering.
  // The canonical Journey Case explicitly carries no eligible outlet, cutoff
  // or connectivity fact, so every food action must remain unavailable there
  // (not only the richer outlet card below). Non-case scenarios keep the
  // existing confirmed-ticket behavior.
  const seat = ticket.kind === 'available' ? ticket.value.passengers[0]?.status : null;
  const hasConfirmedSeat = Boolean(seat && (seat.kind === 'CNF' || seat.kind === 'RAC'));
  const foodEligibility = resolveFoodEligibility({
    hasJourneyCase: Boolean(journeyCase),
    hasConfirmedTicket: ticket.kind === 'available',
    hasConfirmedSeat,
    offline: activeJourney.offline,
    phase,
    nextStop,
    cutoffMin,
  });
  const foodEligible = foodEligibility.eligible;
  // The right-column ordering card (InTransitFoodCard) is a stronger claim
  // than `foodEligible` above — it names a real outlet, a cutoff and prices.
  // Per BUILD/demo-case.md's "Phase-aware service eligibility" table, food is
  // `UNKNOWN` for a resolved Journey Case until a fixture supplies a
  // confirmed ticket, an eligible stop/outlet, a valid cutoff and
  // connectivity — `JourneyCase` carries none of that today, so whenever a
  // case has resolved the card must not render (it would be exactly the
  // "cafe/provider promise" the case forbids, and would contradict the
  // phase gate above it). This only narrows the card itself: the rest of
  // this page's food links and card now share the same eligibility decision.
  const foodCardEligible = foodEligible;
  const foodCutoffActive = foodEligible;
  const foodReason = foodEligible
    ? `${foodEligibility.cutoffMin} minutes left to order · to ${foodEligibility.nextStop?.stationName}.`
    : t(foodReasonFor(foodEligibility.code));
  const servicesEligible = SERVICE_CAPABILITIES.some((capability) =>
    resolveServiceEligibility({ capability, phase, journeyCase }).eligible,
  );
  const servicesLabel = phase === 'PREPARING' || phase === 'ARRIVING' ? 'Review journey support' : 'Journey services';
  const servicesReason = phase === 'PREPARING'
    ? 'Porter and mobility support may be available. Price and meeting point remain unknown until a supported capability confirms them.'
    : servicesEligible
      ? 'Cleaning, water, comfort and assistance requests.'
    : 'Opens once you reach the station or board the train.';

  const primary = resolvePrimaryAction({
    journeyId: activeJourney.id,
    refundOpen,
    foodCutoffActive,
    foodReason,
    servicesEligible,
    servicesLabel,
    servicesReason,
  });

  const canCancel = ticket.kind === 'available' && (phase === 'UPCOMING' || phase === 'PREPARING' || phase === 'AT_STATION');

  const secondaryItems: SecondaryItem[] = [];
  if (primary?.key !== 'food') {
    secondaryItems.push({
      key: 'food',
      icon: <FoodIcon className="h-4 w-4" aria-hidden="true" />,
      label: 'Order food',
      note: foodReason,
      href: foodEligible ? `/journey/${activeJourney.id}/food` : null,
    });
  }
  if (primary?.key !== 'services') {
    secondaryItems.push({
      key: 'services',
      icon: <SupportIcon className="h-4 w-4" aria-hidden="true" />,
      label: 'Journey services',
      note: servicesReason,
      href: servicesEligible ? `/journey/${activeJourney.id}/services` : null,
    });
  }
  if (canCancel) {
    secondaryItems.push({
      key: 'cancel',
      icon: <RefundIcon className="h-4 w-4" aria-hidden="true" />,
      label: 'Cancel your booking',
      note: 'Review the refund and cancellation charge before confirming.',
      href: `/journey/${activeJourney.id}/cancel`,
    });
  }
  secondaryItems.push({
    key: 'tdr',
    icon: <RefundIcon className="h-4 w-4" aria-hidden="true" />,
    label: 'File TDR claim',
    note: 'Claim a refund for a disrupted, delayed or cancelled journey, or a chart prepared before cancellation.',
    href: `/journey/${activeJourney.id}/tdr`,
  });

  const ticketPanel = caseView ? (
    // The case's own PNR and coach/berth — never the frontend's unrelated
    // single-leg ticket, which would show a conflicting PNR and seat.
    <section className="rounded-xl border border-divider bg-white p-4" aria-label={`Ticket ${caseView.pnr ?? 'Unknown'}`}>
      <h2 className="text-lg font-semibold text-navy">Ticket</h2>
      <dl className="mt-2 flex flex-col gap-1.5 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-slate">PNR</dt>
          <dd className="tabular-nums font-semibold text-navy">{caseView.pnr ?? 'Unknown'}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate">Coach · Berth</dt>
          <dd className="tabular-nums font-semibold text-navy">{caseView.seatLabel ?? 'Unknown'}</dd>
        </div>
      </dl>
      {activeJourney.offline ? (
        <p role="status" className="mt-3 rounded-lg bg-[var(--bg-info)] px-3 py-2 text-sm leading-5 text-info-text">
          Offline · Live position, delay and platform may not reflect the latest update.
        </p>
      ) : null}
      <p className="mt-2 text-xs text-slate">Simulated Journey Case · a demo-only reference, not a lookup key.</p>
    </section>
  ) : ticket.kind === 'available' ? (
    <TicketCard ticket={ticket.value} now={now} cachedAt={ticket.cachedAt} offline={activeJourney.offline} />
  ) : (
    <section className="rounded-xl border border-divider bg-white p-4" aria-label="Ticket">
      <h2 className="text-lg font-semibold text-navy">Ticket</h2>
      <p className="mt-2 text-sm leading-5 text-slate">{ticket.meaning}</p>
    </section>
  );

  return (
    <Shell>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('journeySpace.heading')}</h1>
          <p className="text-sm text-slate">{t('journeySpace.subtitle')}</p>
        </div>
      </div>

      {/* Desktop keeps the richer live context beside the ticket. On mobile,
          the actual ticket is deliberately the first announced content. */}
      <div className="hidden lg:block">
      {caseView && journeyCase ? (
        // A Journey Case has resolved for this scenario — this panel is the
        // case's own two legs and PNR, never the frontend's unrelated
        // single-leg train (see resolveJourneyCase in
        // src/domain/assistant/journey-case-selector.ts).
        <section
          className="flex flex-col gap-3.5 rounded-xl bg-navy p-4 text-white sm:p-5"
          aria-labelledby="case-live-heading"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <div className="flex min-w-0 flex-col gap-0.5">
              <h2 id="case-live-heading" className="text-base font-semibold text-white sm:text-lg">
                Journey Case
              </h2>
              <p className="text-xs text-[#9DB2C9]">
                {caseView.routeLabel} · Case <span className="tabular-nums">{caseView.caseId}</span>
              </p>
            </div>
            <span className="max-w-full rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-white uppercase break-words">
              {caseView.attention === 'DISRUPTED' ? 'Needs attention' : caseView.attention}
            </span>
          </div>
          <p className="text-sm leading-5 text-white/85">
            Impact: {caseView.impact ?? 'No disruption is recorded for this case.'}
          </p>
          <ol className="divide-y divide-white/15 border-y border-white/15">
            {journeyCase.legs.map((leg) => (
              <li key={leg.id} className="py-3 text-xs first:pt-0 last:pb-0">
                <p className="font-semibold text-white">
                  {leg.fromStation} → {leg.toStation}
                </p>
                <p className="mt-0.5 text-[#9DB2C9]">
                  <span className="tabular-nums">{leg.trainNumber}</span> · {leg.trainName} ·{' '}
                  {t(legStateLabel(leg.state))}
                </p>
                <p className="mt-0.5 text-[#9DB2C9]">
                  Coach {leg.coach.value ?? 'Unknown'} · Berth {leg.berth.value ?? 'Unknown'} · Platform{' '}
                  {leg.platform.value ?? 'Unknown'}
                </p>
              </li>
            ))}
          </ol>
          <section aria-labelledby="case-route-rail-heading" className="border-t border-white/15 pt-3">
            <h3 id="case-route-rail-heading" className="mb-3 text-xs font-semibold text-white">Journey route</h3>
            <RailProgress
              orientation="horizontal"
              className="text-white"
              steps={[
                {
                  key: `${journeyCase.legs[0]?.id ?? 'origin'}-origin`,
                  label: journeyCase.legs[0]?.fromStation ?? 'Origin',
                  sublabel: journeyCase.legs[0]?.state === 'DELAYED' ? 'Delayed' : journeyCase.legs[0]?.state ?? 'Unknown',
                  state: phase === 'COMPLETED' || phase === 'ARRIVING' ? 'done' : 'current',
                },
                {
                  key: caseTransfer?.id ?? 'transfer',
                  label: caseTransfer ? `${caseTransfer.station} transfer` : 'Transfer',
                  sublabel:
                    caseTransfer?.revisedWindowMin.value !== null && caseTransfer?.revisedWindowMin.value !== undefined
                      ? `${caseTransfer.revisedWindowMin.value} min · uncertain`
                      : 'Unknown window',
                  state: phase === 'COMPLETED' || phase === 'ARRIVING' ? 'done' : 'todo',
                },
                {
                  key: `${journeyCase.legs[journeyCase.legs.length - 1]?.id ?? 'destination'}-destination`,
                  label: journeyCase.legs[journeyCase.legs.length - 1]?.toStation ?? 'Destination',
                  sublabel: 'Original plan',
                  state: phase === 'COMPLETED' ? 'done' : phase === 'ARRIVING' ? 'current' : 'todo',
                },
              ]}
            />
          </section>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/70">
            <span>
              PNR <span className="tabular-nums font-semibold text-white">{caseView.pnr ?? 'Unknown'}</span>
            </span>
            <span>
              Source: <span className="font-semibold text-white">Simulated Journey Case</span>
            </span>
            <Freshness observed={observed(null, iso(caseView.updatedAt))} now={now} className="text-white/85" />
          </div>
        </section>
      ) : (
        <JourneyLiveHeader journey={activeJourney} />
      )}

      </div>

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Ticket is first in the mobile reading order. Desktop places it in
            the right companion column while retaining the status context at left. */}
        <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8 lg:row-start-1">{ticketPanel}</div>

        {/* Left Column (7 cols): current status and next action, then route. */}
        <div className="order-2 flex flex-col gap-5 lg:order-1 lg:col-span-7 lg:row-span-2">

          {/* One current-state decision panel: phase, platform and a single safe action. */}
          <section className="rounded-xl border border-divider bg-white p-5" aria-labelledby="now-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h2 id="now-heading" className="text-lg font-semibold text-navy">Now</h2>
              <p className="text-sm font-medium text-ink">{t(PHASE_TITLE[phase])}</p>
            </div>
            <p className="mt-2 text-sm leading-5 text-slate">{t(PHASE_MEANING[phase])}</p>
            {waitlistedPassenger && activeJourney.availability.confidence && activeJourney.availability.basis ? (
              <div className="mt-3 rounded-lg bg-warm-context px-3 py-2">
                <p className="text-sm font-medium text-ink">{activeJourney.availability.basis}</p>
                <p className="mt-1 text-xs text-slate">{t('journeySpace.waitlist.disclaimer')}</p>
              </div>
            ) : null}
            {waitlistedPassenger ? (
              <section className="mt-3 rounded-lg border border-action/30 bg-warm-context px-3 py-3" aria-labelledby="chart-status-heading">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 id="chart-status-heading" className="text-sm font-semibold text-navy">
                      {chart.state === 'CHART_PREPARING'
                        ? t('journeySpace.chart.preparing.title')
                        : chart.state === 'CHART_WAITLISTED'
                          ? t('journeySpace.chart.waitlisted.title')
                          : chart.state === 'CHART_CONFIRMED'
                            ? t('journeySpace.chart.confirmed.title')
                            : chart.state === 'CHART_RAC'
                              ? t('journeySpace.chart.rac.title')
                              : t('journeySpace.chart.pending.title')}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate">
                      {chart.state === 'CHART_PREPARING'
                        ? t('journeySpace.chart.preparing.body')
                        : chart.state === 'CHART_WAITLISTED'
                          ? t('journeySpace.chart.waitlisted.body')
                          : chart.state === 'CHART_CONFIRMED'
                            ? t('journeySpace.chart.confirmed.body')
                            : chart.state === 'CHART_RAC'
                              ? t('journeySpace.chart.rac.body')
                              : t('journeySpace.chart.pending.body')}
                    </p>
                  </div>
                  {chart.countdownMin !== null ? (
                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold tabular-nums text-navy">
                      {t('journeySpace.chart.outcomeIn')} {chart.countdownMin} {t('journeySpace.minutes')}
                    </span>
                  ) : null}
                </div>
                {chart.planBReady ? (
                  <div className="mt-3 border-t border-action/20 pt-3">
                    <p className="text-xs font-semibold text-navy">
                      {chart.state === 'CHART_WAITLISTED' ? t('journeySpace.chart.planB.remainsReady') : t('journeySpace.chart.planB.ready')}
                    </p>
                    {planBOpen ? (
                      <div className="mt-2 rounded-md bg-white p-3 text-xs leading-5 text-slate">
                        <p>{t('journeySpace.chart.planB.unchanged')}</p>
                        <p className="mt-1">{t('journeySpace.chart.planB.nextStep')}</p>
                        <button
                          type="button"
                          onClick={() => setPlanBOpen(false)}
                          className="mt-3 min-h-11 text-xs font-semibold text-link underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                        >
                          {t('journeySpace.chart.planB.hide')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPlanBOpen(true)}
                        className="mt-2 min-h-11 text-xs font-semibold text-link underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                      >
                        {t('journeySpace.chart.planB.review')}
                      </button>
                    )}
                  </div>
                ) : null}
              </section>
            ) : null}
            {caseView?.impact ? <p className="mt-3 rounded-lg bg-canvas px-3 py-2 text-sm leading-5 text-ink">{caseView.impact}</p> : null}
            <div className="mt-4 border-t border-divider pt-4">
              <p className="text-xs font-semibold tracking-wider text-slate uppercase">Platform</p>
              <p className="mt-1 text-sm font-medium text-ink">
                {caseFirstLeg?.platform.value ? `Platform ${caseFirstLeg.platform.value}` : activeJourney.platform.title}
              </p>
              <p className="mt-1 text-sm leading-5 text-slate">
                {caseFirstLeg
                  ? caseFirstLeg.platform.value
                    ? 'This simulated case records a platform value for the first leg.'
                    : caseFirstLeg.platform.limitations[0] ?? 'Platform is not confirmed for this simulated case.'
                  : activeJourney.platform.meaning}
              </p>
            </div>
            <Freshness
              observed={caseFirstLeg ? observed(caseFirstLeg.platform.value, iso(caseFirstLeg.platform.updatedAt)) : activeJourney.platform}
              now={now}
              className="mt-3"
            />
            {primary ? (
              <div className="mt-4 flex flex-col gap-1.5">
                <Link href={primary.href} className={`${buttonClasses('primary')} w-full sm:w-fit`}>
                  {primary.label}
                </Link>
                <p className="text-xs text-slate">{primary.reason}</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate">{t(NO_ACTION_TEXT[phase])}</p>
            )}
          </section>

          <JourneyPhaseGuide />

          <section className="rounded-xl border border-divider bg-white p-5" aria-labelledby="route-heading">
            <h2 id="route-heading" className="text-lg font-semibold text-navy">Route</h2>
            {caseView && caseTransfer && journeyCase ? (
              <>
                {/* The case's own transfer, never the frontend's single-leg
                    station timeline. On mobile the route rail lives here,
                    after the ticket and Now panel rather than in a duplicate
                    status banner. */}
                <div className="mt-3 rounded-lg border border-dashed border-divider bg-canvas p-3 text-sm">
                  <p className="font-semibold text-navy">
                    Transfer at {caseTransfer.station} ·{' '}
                    {caseTransfer.kind === 'SELF_TRANSFER' ? 'Self-transfer' : 'Unknown type'}
                  </p>
                  <p className="mt-1 text-sm text-slate">
                    Planned window <span className="tabular-nums font-semibold">{caseTransfer.plannedWindowMin} min</span>
                    {' → '}now{' '}
                    {caseTransfer.revisedWindowMin.value !== null ? (
                      <span className="tabular-nums font-semibold text-orange">
                        {caseTransfer.revisedWindowMin.value} min
                      </span>
                    ) : (
                      'Unknown'
                    )}
                    .
                  </p>
                </div>
                <RailProgress
                  orientation="horizontal"
                  className="mt-4 lg:hidden"
                  steps={[
                    {
                      key: `${journeyCase.legs[0]?.id ?? 'origin'}-origin`,
                      label: journeyCase.legs[0]?.fromStation ?? 'Origin',
                      sublabel: journeyCase.legs[0]?.state === 'DELAYED' ? 'Delayed' : journeyCase.legs[0]?.state ?? 'Unknown',
                      state: phase === 'COMPLETED' || phase === 'ARRIVING' ? 'done' : 'current',
                    },
                    {
                      key: caseTransfer.id,
                      label: `${caseTransfer.station} transfer`,
                      sublabel:
                        caseTransfer.revisedWindowMin.value !== null && caseTransfer.revisedWindowMin.value !== undefined
                          ? `${caseTransfer.revisedWindowMin.value} min · uncertain`
                          : 'Unknown window',
                      state: phase === 'COMPLETED' || phase === 'ARRIVING' ? 'done' : 'todo',
                    },
                    {
                      key: `${journeyCase.legs[journeyCase.legs.length - 1]?.id ?? 'destination'}-destination`,
                      label: journeyCase.legs[journeyCase.legs.length - 1]?.toStation ?? 'Destination',
                      sublabel: 'Original plan',
                      state: phase === 'COMPLETED' ? 'done' : phase === 'ARRIVING' ? 'current' : 'todo',
                    },
                  ]}
                />
              </>
            ) : (
              <p className="mt-2 text-sm leading-5 text-slate">
                {delayMin > 0 ? `Running ${delayMin} minutes late. ` : 'Running on the simulated schedule. '}
                {nextStop ? `Next station: ${nextStop.stationName}, expected ${formatTimeIST(nextStop.expected)}.` : 'No further stop is tracked for this journey.'}
              </p>
            )}
            {!caseView ? (
              <StationTimeline
                trainNumber={activeJourney.trainNumber}
                from={activeJourney.from}
                to={activeJourney.to}
                journeyDate={state.draft?.selection.date ?? DEFAULT_JOURNEY_DATE}
                delayMin={delayMin}
                nextStationCode={nextStop?.stationCode ?? null}
                className="mt-4"
              />
            ) : null}
          </section>

          {/* Station & Coach Positioning Experience */}
          {!caseView ? (
            <>
              <CoachPositionVisualizer
                trainNumber={activeJourney.trainNumber}
                trainName={activeJourney.trainName}
                platform={activeJourney.platform.value ?? null}
                targetCoach={ticket.kind === 'available' && ticket.value.passengers[0]?.status.kind === 'CNF' ? ticket.value.passengers[0].status.coach : (state.draft?.coachPreference ?? 'B1')}
                targetBerth={ticket.kind === 'available' && ticket.value.passengers[0]?.status.kind === 'CNF' ? ticket.value.passengers[0].status.berth : undefined}
                stationName={activeJourney.from}
              />

              <StationNavigator
                stationCode={activeJourney.from}
                stationName={activeJourney.from}
                platform={activeJourney.platform.value ?? null}
              />
            </>
          ) : null}





          {/* Secondary continuations of this one journey — never a marketplace grid.
              Each row either opens its native flow or plainly states why it is not
              available in the current phase; an ineligible row is never a live link. */}
          <section className="rounded-xl border border-divider bg-white p-2" aria-labelledby="more-heading">
            <h2 id="more-heading" className="px-3 pt-3 pb-1 text-sm font-semibold text-navy">More for this journey</h2>
            <ul className="flex flex-col divide-y divide-divider">
              {secondaryItems.map((item) => (
                <li key={item.key}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-3 text-sm hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-info)] text-navy">
                        {item.icon}
                      </span>
                      <span className="flex flex-1 flex-col">
                        <span className="font-medium text-ink">{item.label}</span>
                        <span className="text-xs text-slate">{item.note}</span>
                      </span>
                      <span aria-hidden="true" className="text-action">→</span>
                    </Link>
                  ) : (
                    <div className="flex min-h-11 items-center gap-3 px-3 py-3 text-sm">
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-canvas text-slate">
                        {item.icon}
                      </span>
                      <span className="flex flex-1 flex-col">
                        <span className="font-medium text-slate">{item.label} · Not open right now</span>
                        <span className="text-xs text-slate">{item.note}</span>
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <p className="text-sm leading-5 text-slate">
            Need help with this journey? Use <strong className="font-medium text-navy">Ask</strong> in the corner for prepared questions.
          </p>
        </div>

        {/* Desktop companion column; on mobile these follow the route and its
            single next action, never competing with the ticket. */}
        <div className="order-3 flex flex-col gap-5 lg:col-span-5 lg:col-start-8 lg:row-start-2">
          {/* In-transit dining is shown only when the /food flow it opens is
              actually usable — a confirmed ticket to attach the order to,
              the same real gate `FoodOrdering.tsx` enforces itself. Without
              a ticket, "Order food" in the secondary list above explains why
              instead of an enabled-looking tile leading to an honest error.
              `foodCardEligible` is `false` whenever a case has resolved, so
              the card (and its named outlet/cutoff/price) never renders
              alongside — or in contradiction of — the case panel above; the
              honest Unknown state below takes its place instead. */}
          {foodCardEligible ? (
            <InTransitFoodCard journey={activeJourney} ticket={ticket} eligibility={foodEligibility} />
          ) : journeyCase ? (
            <section className="rounded-xl border border-divider bg-white p-4" aria-labelledby="food-unknown-heading">
              <h2 id="food-unknown-heading" className="text-lg font-semibold text-navy">Food</h2>
              <p className="mt-2 text-sm leading-5 text-slate">
                No menu is shown for this Journey Case until a confirmed ticket, eligible stop or outlet, valid ordering
                cutoff and connection are established.
              </p>
            </section>
          ) : null}

          {journeyServiceRequests.length > 0 ? (
            <div className="flex flex-col gap-3" aria-label="Your onboard service requests">
              {journeyServiceRequests.map((request) => (
                <ServiceRequestCard key={request.id} request={request} now={now} actionHref={`/journey/${activeJourney.id}/services`} />
              ))}
            </div>
          ) : null}

          <WakeUpAlertCard
            journeyId={activeJourney.id}
            // The case's own final destination when one has resolved — never
            // the frontend's unrelated single-leg terminus, which would
            // otherwise disagree with "Journey Case" above about where this
            // journey actually ends.
            destinationStation={journeyCase ? journeyCase.legs[journeyCase.legs.length - 1].toStation : activeJourney.to}
            arrivalOffsetMin={180}
            currentClockMin={state.session.clockMin}
            now={now}
          />
        </div>
      </div>
    </Shell>
  );
}
