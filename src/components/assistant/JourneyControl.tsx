'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AlertTriangle, Check, ChevronDown, Info, Send } from 'lucide-react';

import {
  GOVERNED_CAPABILITIES,
  routeForIntent,
  type ActionProposal,
  type CapabilityId,
  type Confidence,
  type DecisionRecord,
  type Evidenced,
  type JourneyCase,
} from '@/domain/assistant/journey-case';
import type { MessageKey } from '@/lib/i18n';
import { useT } from '@/lib/use-t';

export interface JourneyControlProps {
  readonly journeyCase: JourneyCase;
  readonly journeyId?: string | null;
  readonly draftId?: string | null;
  readonly decisions: readonly DecisionRecord[];
  readonly onDecision: (record: Omit<DecisionRecord, 'id' | 'at'>) => void;
  readonly onNavigate?: () => void;
  readonly offline?: boolean;
}

/**
 * `CONFIDENCE_LABEL` in the domain module is the English source of truth for
 * anything that needs the raw label (it stays untouched, out of this
 * component's scope). This maps the same enum to a translation key so the
 * chrome around it can render the confidence word in the active locale.
 */
const CONFIDENCE_MESSAGE_KEY: Readonly<Record<Confidence, MessageKey>> = {
  KNOWN: 'journeyControl.confidenceKnown',
  UNCERTAIN: 'journeyControl.confidenceUncertain',
  UNKNOWN: 'journeyControl.confidenceUnknown',
  SIMULATED: 'journeyControl.confidenceSimulated',
};

const CAPABILITY_MESSAGE_KEY: Readonly<Record<CapabilityId, {
  readonly label: MessageKey;
  readonly may: MessageKey;
  readonly mustNot: MessageKey;
}>> = {
  planner: {
    label: 'journeyControl.rolePlanner',
    may: 'journeyControl.rolePlannerMay',
    mustNot: 'journeyControl.rolePlannerMustNot',
  },
  keeper: {
    label: 'journeyControl.roleKeeper',
    may: 'journeyControl.roleKeeperMay',
    mustNot: 'journeyControl.roleKeeperMustNot',
  },
  guardian: {
    label: 'journeyControl.roleGuardian',
    may: 'journeyControl.roleGuardianMay',
    mustNot: 'journeyControl.roleGuardianMustNot',
  },
  guide: {
    label: 'journeyControl.roleGuide',
    may: 'journeyControl.roleGuideMay',
    mustNot: 'journeyControl.roleGuideMustNot',
  },
  concierge: {
    label: 'journeyControl.roleConcierge',
    may: 'journeyControl.roleConciergeMay',
    mustNot: 'journeyControl.roleConciergeMustNot',
  },
};

/**
 * The provenance line that travels with every consequential fact. Rendering
 * one of these is the only sanctioned way to show an `Evidenced` value, so a
 * card cannot accidentally present a value without its confidence.
 */
function EvidenceLine<T>({ fact, label }: { fact: Evidenced<T>; label: string }) {
  const t = useT();
  return (
    <div className="flex flex-col gap-0.5 text-[11px] text-slate">
      <span>
        <span className="font-semibold text-navy">{label}</span> · {t('journeyControl.source')}{' '}
        {fact.source === 'SIMULATED'
          ? t('journeyControl.sourceSimulated')
          : fact.source === 'USER'
            ? t('journeyControl.sourceYou')
            : t('journeyControl.sourceProvider')}{' '}
        · {t('journeyControl.updated')}{' '}
        <span className="tabular-nums">{fact.updatedAt.slice(11, 16)}</span> ·{' '}
        <span className="font-semibold text-navy">
          {t('journeyControl.confidence')} {t(CONFIDENCE_MESSAGE_KEY[fact.confidence])}
        </span>
      </span>
      {fact.limitations.length > 0 ? (
        <ul className="flex list-disc flex-col gap-0.5 pl-4">
          {fact.limitations.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * Deterministically answers a free-text question from the case's own
 * evidenced facts — never invented copy. Recognises English, Hindi and
 * Hinglish keywords for the topics the case can actually speak to. A
 * question that matches nothing gets the same honest boundary as every
 * other unknown in this component, not a guess.
 */
function answerFromCase(question: string, journeyCase: JourneyCase, fallback: string): string {
  const q = question.toLowerCase();
  const transfer = journeyCase.transfers[0] ?? null;
  const leg = journeyCase.legs[0];

  if (/transfer|connect|miss|chhoot|chhoote/.test(q) && transfer) {
    const windowMin = transfer.revisedWindowMin.value ?? transfer.plannedWindowMin;
    const walkingMin = transfer.walkingMin.value;
    return (
      `Your transfer at ${transfer.station} currently has a ${windowMin} minute window` +
      (walkingMin !== null
        ? `, and the walk is about ${walkingMin} minutes.`
        : ', but the walking time at that station is not known yet.') +
      ' This case cannot promise you will make it — the connection stays unprotected either way, and your next leg seat is held until you decide.'
    );
  }

  if (/refund|money|paisa|vapas|charge/.test(q) && journeyCase.planB) {
    return `${journeyCase.planB.title}. ${journeyCase.planB.summary}`;
  }

  if (/platform|coach|berth|seat|coch/.test(q)) {
    const coachPart = leg.coach.value ? `Coach ${leg.coach.value}` : 'Coach is not known yet';
    const berthPart = leg.berth.value !== null ? `berth ${leg.berth.value}` : 'berth is not known yet';
    const platformLine = leg.platform.value
      ? `Platform ${leg.platform.value} is known.`
      : 'Platform is not published yet, so it is shown as unknown rather than guessed.';
    return `${coachPart}, ${berthPart}. ${platformLine}`;
  }

  if (/pnr|ticket|टिकट/.test(q)) {
    return journeyCase.pnr.value
      ? `Your PNR is ${journeyCase.pnr.value}.`
      : 'A PNR is not available for this case yet.';
  }

  return fallback;
}

/** Tappable shortcuts into the same real answer engine — every one of these
 * is guaranteed to match a branch in `answerFromCase` above, so a first-time
 * visitor sees what this box can actually do instead of facing a blank
 * input with no hint. */
const SUGGESTED_QUESTIONS = [
  'Will I miss my transfer?',
  'What platform, coach and berth do I have?',
  'What happens if I need a refund?',
  'What is my PNR?',
] as const;

function guideImageFor(askValue: string, askAnswer: string): string {
  if (askAnswer) return '/images/assistant/yaatri-guide-guidance.webp';
  if (askValue.trim().length > 0) return '/images/assistant/yaatri-guide-listening.webp';
  return '/images/assistant/yaatri-guide-thinking.webp';
}

/** A value the case does not have. Never rendered as an empty string. */
function UnknownValue() {
  const t = useT();
  return <span className="font-semibold text-slate">{t('journeyControl.unknown')}</span>;
}

function ActionButton({
  proposal,
  journeyId,
  draftId,
  onNavigate,
  disabled,
}: {
  proposal: ActionProposal;
  journeyId?: string | null;
  draftId?: string | null;
  onNavigate?: () => void;
  disabled?: boolean;
}) {
  const t = useT();
  // A read-only panel target never navigates anywhere.
  if (proposal.target.kind === 'READ_ONLY_PANEL') return null;

  const href = routeForIntent(proposal.target.intent, { journeyId, draftId });
  // No route means no button. The assistant never emits a raw URL.
  if (!href) return null;

  if (disabled) {
    return (
      <span className="inline-flex min-h-11 items-center justify-center rounded-lg bg-canvas px-4 text-xs font-semibold text-slate">
        {proposal.label} {t('journeyControl.unavailableOffline')}
      </span>
    );
  }

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-action px-4 text-xs font-semibold text-white transition-colors hover:bg-action/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
    >
      {proposal.label}
    </Link>
  );
}

export function JourneyControl({
  journeyCase,
  journeyId,
  draftId,
  decisions,
  onDecision,
  onNavigate,
  offline = false,
}: JourneyControlProps) {
  const t = useT();
  const [selectedLegId, setSelectedLegId] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [planBOutcome, setPlanBOutcome] = useState<'none' | 'accepted' | 'declined'>('none');
  const [askValue, setAskValue] = useState('');
  const [askAnswer, setAskAnswer] = useState('');

  const { disruption, planB, linkedReturn } = journeyCase;
  const affectedLeg = disruption
    ? journeyCase.legs.find((leg) => leg.id === disruption.affectedLegId) ?? null
    : null;
  const transfer = journeyCase.transfers[0] ?? null;
  const selectedLeg = journeyCase.legs.find((leg) => leg.id === selectedLegId) ?? null;
  const ticketHref = routeForIntent('ticket', { journeyId, draftId });
  const stationHelpHref = routeForIntent('service', { journeyId, draftId });

  function declinePlanB() {
    setPlanBOutcome('declined');
    onDecision({ what: `Declined: ${planB?.title ?? 'proposal'}`, outcome: 'DECLINED' });
  }

  function acceptPlanB() {
    setPlanBOutcome('accepted');
    onDecision({ what: `Opened comparison for: ${planB?.title ?? 'proposal'}`, outcome: 'ACCEPTED' });
  }

  function handleAskChange(value: string) {
    setAskValue(value);
    setAskAnswer(
      value.trim().length > 3 ? answerFromCase(value, journeyCase, t('journeyControl.askFallback')) : ''
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* ——— Case header: which case, what phase, and the simulation boundary. */}
      <section aria-labelledby="case-header-heading" className="rounded-xl bg-canvas p-3">
        <h3 id="case-header-heading" className="text-sm font-bold text-navy">
          {journeyCase.label}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-slate/10 px-2 py-0.5 text-[10px] font-semibold text-slate">
            {journeyCase.simulated ? t('journeyControl.simulatedForPrototype') : t('journeyControl.live')}
          </span>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-navy">
            {journeyCase.attention === 'DISRUPTED' ? t('journeyControl.needsAttention') : journeyCase.attention}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate">
          {t('journeyControl.case')} <span className="tabular-nums">{journeyCase.id}</span> ·{' '}
          {t('journeyControl.pnr')}{' '}
          {journeyCase.pnr.value ? (
            <span className="tabular-nums">{journeyCase.pnr.value}</span>
          ) : (
            <UnknownValue />
          )}
        </p>
        <ul aria-label={t('journeyControl.governedRoles')} className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {GOVERNED_CAPABILITIES.map((capability) => (
            <li key={capability.id} className="min-w-0 rounded-lg border border-divider bg-white px-2 py-1.5 text-[10px] font-semibold leading-4 text-navy">
              {t(CAPABILITY_MESSAGE_KEY[capability.id].label)}
            </li>
          ))}
        </ul>
      </section>

      {/* ——— The observed change comes before the graph so the passenger can
          read the cause, then trace its exact scope. */}
      {disruption ? (
        <section
          aria-labelledby="change-heading"
          className="flex flex-col gap-2 rounded-xl border-2 border-orange/40 bg-warm-context p-3"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
            <div>
              <h3 id="change-heading" className="text-sm font-bold text-navy">
                {t('journeyControl.whatChanged')}
              </h3>
              <p className="mt-0.5 text-sm leading-5 text-navy">{disruption.observedChange.value}</p>
            </div>
          </div>
          <EvidenceLine fact={disruption.observedChange} label={t('journeyControl.observedChangeLabel')} />
        </section>
      ) : null}

      {/* ——— The two-leg graph. Stacked cards with an explicit transfer node. */}
      <section aria-labelledby="graph-heading" className="flex flex-col gap-2">
        <h3 id="graph-heading" className="text-xs font-bold uppercase tracking-wider text-slate">
          {t('journeyControl.yourJourney')}
        </h3>
        <ol className="flex flex-col gap-2">
          {journeyCase.legs.map((leg, index) => (
            <li key={leg.id} className="flex flex-col gap-2">
              <button
                type="button"
                aria-expanded={selectedLegId === leg.id}
                onClick={() => setSelectedLegId(selectedLegId === leg.id ? null : leg.id)}
                className={`flex min-h-11 w-full flex-col rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                  affectedLeg?.id === leg.id
                    ? 'border-orange bg-white'
                    : 'border-divider bg-white hover:border-slate/40'
                }`}
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate">
                    {t('journeyControl.leg')} {index + 1}
                  </span>
                  {/* State is a word, never a colour alone. */}
                  <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold text-navy">
                    {leg.state === 'DELAYED'
                      ? t('journeyControl.stateDelayed')
                      : leg.state === 'AFFECTED'
                        ? t('journeyControl.stateMayBeAffected')
                        : leg.state === 'ON_TIME'
                          ? t('journeyControl.stateOnTime')
                          : t('journeyControl.unknown')}
                  </span>
                </span>
                <span className="mt-1 text-sm font-semibold text-navy">
                  {leg.fromStation} → {leg.toStation}
                </span>
                <span className="mt-0.5 text-xs text-slate">
                  <span className="tabular-nums">{leg.trainNumber}</span> · {leg.trainName}
                </span>
                <span className="mt-0.5 text-xs text-slate">
                  {t('journeyControl.planned')} <span className="tabular-nums">{leg.plannedDeparture}</span> →{' '}
                  <span className="tabular-nums">{leg.plannedArrival}</span>
                  {leg.observedArrival.value ? (
                    <>
                      {' '}· {t('journeyControl.nowExpected')}{' '}
                      <span className="tabular-nums font-semibold text-orange">
                        {leg.observedArrival.value}
                      </span>
                    </>
                  ) : null}
                </span>
              </button>

              {/* Scoped detail for the selected leg — only known facts. */}
              {selectedLeg?.id === leg.id ? (
                <div className="rounded-xl border border-divider bg-canvas p-3">
                  <dl className="flex flex-col gap-1 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate">{t('journeyControl.platform')}</dt>
                      <dd>{leg.platform.value ?? <UnknownValue />}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate">{t('journeyControl.coach')}</dt>
                      <dd className="tabular-nums">{leg.coach.value ?? <UnknownValue />}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate">{t('journeyControl.berth')}</dt>
                      <dd className="tabular-nums">{leg.berth.value ?? <UnknownValue />}</dd>
                    </div>
                  </dl>
                  <div className="mt-2">
                    <EvidenceLine fact={leg.platform} label={t('journeyControl.platform')} />
                  </div>
                </div>
              ) : null}

              {/* The transfer node sits between the legs it connects. A plain
                  dashed outline on the canvas token marks it as a connector
                  between the two leg cards, without the AI-generic coloured
                  side-tab accent bar this replaced. */}
              {index === 0 && transfer ? (
                <div className="ml-3 flex flex-col gap-1.5 rounded-xl border border-dashed border-divider bg-canvas p-3">
                  <p className="text-xs font-bold text-navy">
                    {t('journeyControl.transferAt')} {transfer.station} ·{' '}
                    {transfer.kind === 'SELF_TRANSFER' ? t('journeyControl.selfTransfer') : t('journeyControl.unknownType')}
                  </p>
                  <p className="text-xs text-slate">
                    {t('journeyControl.plannedWindow')}{' '}
                    <span className="tabular-nums font-semibold">
                      {transfer.plannedWindowMin} {t('journeyControl.min')}
                    </span>
                    {' → '}
                    {t('journeyControl.now')}{' '}
                    {transfer.revisedWindowMin.value !== null ? (
                      <span className="tabular-nums font-semibold text-orange">
                        {transfer.revisedWindowMin.value} {t('journeyControl.min')}
                      </span>
                    ) : (
                      <UnknownValue />
                    )}
                  </p>
                  {/* The confidence envelope, stated rather than implied. */}
                  <ul className="flex list-disc flex-col gap-0.5 pl-4 text-[11px] text-slate">
                    <li>
                      {t('journeyControl.walkingTime')}{' '}
                      {transfer.walkingMin.value !== null ? (
                        `${transfer.walkingMin.value} ${t('journeyControl.min')}`
                      ) : (
                        <UnknownValue />
                      )}
                    </li>
                    <li>
                      {t('journeyControl.stepFreeRoute')}{' '}
                      {transfer.stepFreeRoute.value === null ? (
                        <UnknownValue />
                      ) : transfer.stepFreeRoute.value ? (
                        t('journeyControl.available')
                      ) : (
                        t('journeyControl.notAvailable')
                      )}
                    </li>
                    <li>{t('journeyControl.connectionNotProtected')}</li>
                  </ul>
                  <EvidenceLine fact={transfer.revisedWindowMin} label={t('journeyControl.transferWindowLabel')} />
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      {/* ——— After the passenger has seen both legs and their transfer
          envelope, state the personal impact in one plain-language card. */}
      {disruption ? (
        <section aria-labelledby="impact-heading" className="rounded-xl border border-divider bg-white p-3">
          <h3 id="impact-heading" className="text-sm font-bold text-navy">
            {t('journeyControl.whatThisMeansForYou')}
          </h3>
          <p className="mt-1 text-sm leading-5 text-navy">{disruption.impact}</p>
          <p className="mt-2 text-[11px] text-slate">
            {t('journeyControl.impactBoundary')}
          </p>
        </section>
      ) : null}

      {/* ——— Reversible Plan B with trade-offs, accept and decline. */}
      {planB ? (
        <section
          aria-labelledby="planb-heading"
          className="flex flex-col gap-2 rounded-xl border border-divider bg-white p-3"
        >
          <h3 id="planb-heading" className="text-sm font-bold text-navy">
            {planB.title}
          </h3>
          <p className="text-xs leading-5 text-slate">{planB.summary}</p>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate">
              {t('journeyControl.tradeOffs')}
            </p>
            <ul className="mt-0.5 flex list-disc flex-col gap-0.5 pl-4 text-[11px] text-slate">
              {planB.tradeOffs.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate">
              {t('journeyControl.stillUnresolved')}
            </p>
            <ul className="mt-0.5 flex list-disc flex-col gap-0.5 pl-4 text-[11px] text-slate">
              {planB.unresolved.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {planBOutcome === 'declined' ? (
            <p
              className="flex items-start gap-1.5 rounded-lg bg-canvas p-2 text-xs text-navy"
              role="status"
            >
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('journeyControl.noChangeWasMade')}</span>
            </p>
          ) : (
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={declinePlanB}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-divider px-4 text-xs font-semibold text-navy hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                {t('journeyControl.keepMyOriginalPlan')}
              </button>
            </div>
          )}

          <p className="text-[11px] text-slate">
            {t('journeyControl.planBActionRailNote')}
          </p>
        </section>
      ) : null}

      {/* ——— Evidence is collected after the option, never hidden behind
          confident prose. The same provenance grammar also names its limits. */}
      <section aria-labelledby="evidence-heading" className="rounded-xl border border-divider bg-canvas p-3">
        <h3 id="evidence-heading" className="text-sm font-bold text-navy">
          {t('journeyControl.evidenceAndLimits')}
        </h3>
        <div className="mt-2 flex flex-col gap-2">
          {disruption ? (
            <EvidenceLine fact={disruption.observedChange} label={t('journeyControl.observedChangeLabel')} />
          ) : null}
          {planB ? <EvidenceLine fact={planB.evidence} label={t('journeyControl.basisForThisOption')} /> : null}
          <EvidenceLine fact={journeyCase.pnr} label={t('journeyControl.ticketReference')} />
        </div>
        <p className="mt-2 text-[11px] text-slate">{t('journeyControl.prototypeLimit')}</p>
      </section>

      {/* ——— Closed, native handoffs only. There are no generated URLs or
          protected-action controls in this rail. */}
      <section aria-labelledby="native-actions-heading" className="rounded-xl border border-divider bg-white p-3">
        <h3 id="native-actions-heading" className="text-sm font-bold text-navy">
          {t('journeyControl.nativeActions')}
        </h3>
        <p className="mt-1 text-[11px] text-slate">{t('journeyControl.nativeActionsBoundary')}</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {ticketHref ? (
            <Link
              href={ticketHref}
              onClick={onNavigate}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-divider px-4 text-xs font-semibold text-navy hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {t('journeyControl.viewTicket')}
            </Link>
          ) : null}
          {stationHelpHref && !offline ? (
            <Link
              href={stationHelpHref}
              onClick={onNavigate}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-divider px-4 text-xs font-semibold text-navy hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {t('journeyControl.openStationHelp')}
            </Link>
          ) : stationHelpHref ? (
            <span className="inline-flex min-h-11 items-center justify-center rounded-lg bg-canvas px-4 text-xs font-semibold text-slate">
              {t('journeyControl.openStationHelp')} {t('journeyControl.unavailableOffline')}
            </span>
          ) : null}
          {planB && planBOutcome !== 'declined' ? (
            <ActionButton
              proposal={planB.proposal}
              journeyId={journeyId}
              draftId={draftId}
              onNavigate={() => {
                acceptPlanB();
                onNavigate?.();
              }}
              disabled={offline}
            />
          ) : null}
        </div>
      </section>

      {/* ——— A real question box, not a demo control: it reads only this
          case's own evidenced facts and never invents an answer. */}
      <section aria-labelledby="ask-heading" className="rounded-xl border border-divider bg-white p-3">
        <div className="flex items-center gap-2.5">
          <Image
            src={guideImageFor(askValue, askAnswer)}
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
          <h3 id="ask-heading" className="text-sm font-bold text-navy">
            {t('journeyControl.askHeading')}
          </h3>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {SUGGESTED_QUESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => handleAskChange(question)}
              className="rounded-full border border-action/40 px-3 py-1.5 text-xs font-medium text-action hover:bg-action/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {question}
            </button>
          ))}
        </div>

        {askAnswer ? (
          <p role="status" className="mt-3 rounded-lg bg-canvas p-2.5 text-xs leading-5 text-navy">
            {askAnswer}
          </p>
        ) : null}

        <label className="mt-3 block">
          <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-wide text-slate">
            {t('journeyControl.askLabel')}
          </span>
          <span className="flex items-center gap-2 rounded-full border border-divider bg-white pl-4 pr-1.5 focus-within:ring-2 focus-within:ring-[var(--focus-ring)]">
            <input
              type="text"
              value={askValue}
              onChange={(event) => handleAskChange(event.target.value)}
              placeholder={t('journeyControl.askPlaceholder')}
              className="min-h-11 flex-1 bg-transparent text-sm text-ink focus-visible:outline-none"
            />
            <span
              aria-hidden="true"
              className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-action text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </span>
        </label>
        <p className="mt-2 text-[11px] text-slate">{t('journeyControl.askBoundary')}</p>
      </section>

      {/* ——— The original itinerary stays inspectable. */}
      <section className="rounded-xl border border-divider bg-white">
        <button
          type="button"
          aria-expanded={showOriginal}
          onClick={() => setShowOriginal(!showOriginal)}
          className="flex min-h-11 w-full items-center justify-between gap-2 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          <span className="text-sm font-bold text-navy">{t('journeyControl.yourOriginalPlan')}</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate transition-transform motion-reduce:transition-none ${showOriginal ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {showOriginal ? (
          <div className="border-t border-divider p-3">
            <p className="text-xs leading-5 text-slate">{journeyCase.originalPlanSummary}</p>
            <p className="mt-2 text-[11px] font-semibold text-navy">
              {t('journeyControl.retainedExactlyAsBooked')}
            </p>
          </div>
        ) : null}
      </section>

      {/* ——— Decision history. Small, but it is the record. */}
      <section aria-labelledby="decisions-heading" className="rounded-xl border border-divider bg-white p-3">
        <h3 id="decisions-heading" className="text-sm font-bold text-navy">
          {t('journeyControl.decisionHistory')}
        </h3>
        {decisions.length === 0 ? (
          <p className="mt-1 text-[11px] text-slate">{t('journeyControl.noDecisionsRecorded')}</p>
        ) : (
          <ol className="mt-1 flex flex-col gap-1">
            {decisions.map((record) => (
              <li key={record.id} className="text-[11px] text-slate">
                <span className="tabular-nums">{record.at.slice(11, 16)}</span> ·{' '}
                <span className="font-semibold text-navy">{record.outcome}</span> · {record.what}
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* ——— Linked return. Never silently changed, never assumed unaffected. */}
      {linkedReturn ? (
        <section className="rounded-xl bg-canvas p-3">
          <h3 className="text-sm font-bold text-navy">
            {t('journeyControl.linkedReturn')} · {linkedReturn.fromStation} → {linkedReturn.toStation}
          </h3>
          <p className="mt-0.5 text-[11px] text-slate">
            <span className="font-semibold text-navy">
              {linkedReturn.impact === 'NOT_ASSESSED'
                ? t('journeyControl.notAssessedYet')
                : linkedReturn.impact === 'NEEDS_REVIEW'
                  ? t('journeyControl.needsReview')
                  : t('journeyControl.noKnownImpact')}
            </span>{' '}
            — {linkedReturn.note}
          </p>
        </section>
      ) : null}

      {/* ——— Boarding and station handoff, from known facts only. */}
      <section aria-labelledby="handoff-heading" className="rounded-xl border border-divider bg-white p-3">
        <h3 id="handoff-heading" className="text-sm font-bold text-navy">
          {t('journeyControl.stationHandoff')}
        </h3>
        <dl className="mt-1 flex flex-col gap-1 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-slate">{t('journeyControl.ticketReference')}</dt>
            <dd className="tabular-nums">{journeyCase.pnr.value ?? <UnknownValue />}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-slate">{t('journeyControl.coachAndBerth')}</dt>
            <dd className="tabular-nums">
              {journeyCase.legs[0].coach.value && journeyCase.legs[0].berth.value ? (
                `${journeyCase.legs[0].coach.value} · ${journeyCase.legs[0].berth.value}`
              ) : (
                <UnknownValue />
              )}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-slate">{t('journeyControl.platform')}</dt>
            <dd>{journeyCase.legs[0].platform.value ?? <UnknownValue />}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-slate">{t('journeyControl.stepFreeTransferRoute')}</dt>
            <dd>
              {transfer?.stepFreeRoute.value === null || transfer?.stepFreeRoute.value === undefined ? (
                <UnknownValue />
              ) : transfer.stepFreeRoute.value ? (
                t('journeyControl.available')
              ) : (
                t('journeyControl.notAvailable')
              )}
            </dd>
          </div>
        </dl>
        <p className="mt-1.5 text-[11px] text-slate">{t('journeyControl.reducedWalkingRequestNote')}</p>
      </section>

      {/* ——— The five capabilities are visible above; their governed limits
          remain explicit here rather than pretending the assistant is a bot
          persona with open-ended authority. */}
      <section aria-labelledby="capabilities-heading" className="rounded-xl border border-divider bg-white p-3">
        <h3 id="capabilities-heading" className="text-sm font-bold text-navy">
          {t('journeyControl.whatThisAssistantMayAndMayNotDo')}
        </h3>
        <ul className="mt-2 flex flex-col gap-2">
          {GOVERNED_CAPABILITIES.map((capability) => (
            <li key={capability.id} className="text-[11px]">
              <p className="font-bold text-navy">{t(CAPABILITY_MESSAGE_KEY[capability.id].label)}</p>
              <p className="text-slate">
                <span className="font-semibold">{t('journeyControl.mayLabel')}</span> {t(CAPABILITY_MESSAGE_KEY[capability.id].may)}
              </p>
              <p className="text-slate">
                <span className="font-semibold">{t('journeyControl.mustNotLabel')}</span> {t(CAPABILITY_MESSAGE_KEY[capability.id].mustNot)}
              </p>
            </li>
          ))}
          <li className="flex items-start gap-1.5 rounded-lg bg-canvas p-2 text-[11px] text-navy">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('journeyControl.neverCompletedHere')}</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
