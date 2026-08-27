'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Info, Send } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';

import { BottomSheet, Chip } from '@/components/ui';
import { JourneyControl } from '@/components/assistant/JourneyControl';
import type { DecisionRecord } from '@/domain/assistant/journey-case';
import { resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import { INTENT_KINDS, type AssistantContext, type AssistantResponse, type NavigationIntent } from '@/domain/assistant/types';
import { formatINR, formatTimeIST, iso } from '@/domain/shared/primitives';
import { getDemoFrontendState, type DemoFrontendState } from '@/lib/demo-view-models';
import { resolveFoodEligibility, type FoodEligibilityCode } from '@/lib/food-eligibility';
import { useT } from '@/lib/use-t';
import { useSessionStore } from '@/store/session';

/**
 * A non-null fallback for `DecisionRecord.at` in the (practically
 * unreachable) case a decision is recorded with no resolved Journey Case —
 * `recordDecision` is only ever passed to `<JourneyControl>`, which only
 * renders once a case has resolved. Same literal epoch `src/app/home/page.tsx`
 * and `src/domain/rail/service.ts`'s `SCENARIO_EPOCH` use as this demo's zero
 * point, not a new invented timestamp.
 */
const FALLBACK_DECISION_AT = iso('2026-08-24T14:30:00+05:30');

export interface AssistantSheetProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

type PreparedQuestionId = 'rac' | 'late' | 'food' | 'payment' | 'refund';

interface PreparedQuestion {
  readonly id: PreparedQuestionId;
  readonly question: string;
}

const PREPARED_QUESTIONS: readonly PreparedQuestion[] = [
  { id: 'rac', question: 'RAC ka matlab kya hai?' },
  { id: 'late', question: 'Mera train late hai kya?' },
  { id: 'food', question: 'Khana order kar sakta hoon?' },
  { id: 'payment', question: 'Payment kat gaya ticket nahi bana.' },
  { id: 'refund', question: 'Mera refund kahan hai?' },
];


const REFUND_STATE_LABEL: Record<string, string> = {
  REFUND_REQUESTED: 'Requested',
  REFUND_APPROVED: 'Approved',
  BANK_PROCESSING: 'Bank processing',
  REFUNDED: 'Refunded',
};

interface AssistantChatMessage {
  readonly question: string;
  readonly response: AssistantResponse;
}

function isAssistantResponse(value: unknown): value is AssistantResponse {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as { text?: unknown; actions?: unknown; fallback?: unknown };
  if (typeof candidate.text !== 'string' || typeof candidate.fallback !== 'boolean' || !Array.isArray(candidate.actions)) return false;

  return candidate.actions.every((action) => {
    if (!action || typeof action !== 'object') return false;
    const candidateAction = action as { kind?: unknown; label?: unknown; journeyId?: unknown; draftId?: unknown };
    return (
      typeof candidateAction.kind === 'string' &&
      INTENT_KINDS.includes(candidateAction.kind as (typeof INTENT_KINDS)[number]) &&
      typeof candidateAction.label === 'string' &&
      (candidateAction.journeyId === undefined || typeof candidateAction.journeyId === 'string') &&
      (candidateAction.draftId === undefined || typeof candidateAction.draftId === 'string')
    );
  });
}

function respond(
  id: PreparedQuestionId,
  context: AssistantContext,
  frontend: DemoFrontendState,
  hasJourney: boolean,
  hasJourneyCase: boolean,
): AssistantResponse {
  const isHindi = context.locale === 'hi';

  if (id === 'rac') {
    return {
      text: isHindi
        ? 'आप ट्रेन में यात्रा कर सकते हैं। चार्ट बनने तक सीट या बर्थ बदल सकती है।'
        : 'Aap board kar sakte hain. Chart banne tak berth badal sakti hai.',
      actions: [],
      fallback: true,
    };
  }

  if (!hasJourney) {
    return {
      text: isHindi
        ? 'अभी कोई सक्रिय यात्रा नहीं है। प्लान से एक यात्रा शुरू करें, फिर लाइव स्थिति, खाना और रिफंड के जवाब यहाँ मिलेंगे।'
        : 'Abhi koi active journey nahi hai. Plan se ek journey shuru kijiye, phir live status, khana aur refund ke jawab yahan milenge.',
      actions: [],
      fallback: true,
    };
  }

  if (frontend.kind !== 'ready') {
    return {
      text: isHindi
        ? 'आपकी यात्रा का विवरण अभी उपलब्ध नहीं है। यात्रा लोड होने के बाद पुनः प्रयास करें।'
        : 'Your journey details are not available right now. Try again once your journey loads.',
      actions: [],
      fallback: true,
    };
  }

  switch (id) {
    case 'late': {
      const { trainNumber, snapshot } = frontend.activeJourney;
      const delay = snapshot.delayMin.value;
      const nextStop = snapshot.nextStop.value;
      const delayText = isHindi
        ? delay > 0
          ? `${trainNumber} ट्रेन ${delay} मिनट देरी से चल रही है।`
          : `${trainNumber} ट्रेन समय पर चल रही है।`
        : delay > 0
          ? `${trainNumber} is running ${delay} minutes late.`
          : `${trainNumber} is on time.`;
      const stopText = nextStop
        ? isHindi
          ? ` अगला स्टेशन ${nextStop.stationName}, संभावित समय ${formatTimeIST(nextStop.expected)}।`
          : ` Next stop ${nextStop.stationName}, ETA ${formatTimeIST(nextStop.expected)}.`
        : '';
      const action: NavigationIntent = {
        kind: 'live',
        label: isHindi ? 'लाइव स्थिति देखें' : 'View live status',
        journeyId: context.journeyId ?? undefined,
      };
      return { text: `${delayText}${stopText}`, actions: [action], fallback: true };
    }

    case 'food': {
      const seat = frontend.ticket.kind === 'available' ? frontend.ticket.value.passengers[0]?.status : null;
      const food = resolveFoodEligibility({
        hasJourneyCase,
        hasConfirmedTicket: frontend.ticket.kind === 'available',
        hasConfirmedSeat: Boolean(seat && (seat.kind === 'CNF' || seat.kind === 'RAC')),
        offline: frontend.activeJourney.offline,
        phase: frontend.activeJourney.snapshot.phase,
        nextStop: frontend.activeJourney.snapshot.nextStop.value,
        cutoffMin: frontend.activeJourney.snapshot.foodCutoffMin,
      });
      if (!food.eligible) {
        return {
          text: foodUnavailableAnswer(food.code, isHindi),
          actions: [],
          fallback: true,
        };
      }
      const action: NavigationIntent = {
        kind: 'food',
        label: isHindi ? 'भोजन के विकल्प देखें' : 'See food options',
        journeyId: context.journeyId ?? undefined,
      };
      const text = isHindi
        ? `हाँ। ${food.cutoffMin} मिनट बचे हैं और ${food.nextStop?.stationName} पर डिलीवरी उपलब्ध है।`
        : `Yes. ${food.cutoffMin} minutes remain, with delivery supported at ${food.nextStop?.stationName}.`;
      return { text, actions: [action], fallback: true };
    }

    case 'payment': {
      const { title, meaning, doNotPayAgain } = frontend.payment;
      const text = isHindi
        ? doNotPayAgain
          ? `${title}। ${meaning} कृपया दोबारा भुगतान न करें।`
          : `${title}। ${meaning}`
        : doNotPayAgain
          ? `${title}. ${meaning} Dobara pay mat kijiye.`
          : `${title}. ${meaning}`;
      const action: NavigationIntent = {
        kind: 'recovery',
        label: isHindi ? 'भुगतान स्थिति जांचें' : 'Check payment status',
        draftId: context.draftId ?? undefined,
      };
      return { text, actions: [action], fallback: true };
    }

    case 'refund': {
      const refund = frontend.refund;
      if (!refund) {
        return {
          text: isHindi ? 'अभी कोई रिफंड लंबित नहीं है।' : 'Abhi koi refund pending nahi hai.',
          actions: [],
          fallback: true,
        };
      }
      const expectedBy = refund.timeline.at(-1)?.expectedBy ?? (isHindi ? 'अपडेट लंबित' : 'update pending');
      const stateLabel = REFUND_STATE_LABEL[refund.state] ?? refund.state;
      const text = isHindi
        ? `${formatINR(refund.amountP)} का अनुरोध किया गया। ${stateLabel}। अपेक्षित तारीख: ${expectedBy}।`
        : `${formatINR(refund.amountP)} requested. ${stateLabel}. Expected by ${expectedBy}.`;
      const action: NavigationIntent = {
        kind: 'refund',
        label: isHindi ? 'रिफंड टाइमलाइन देखें' : 'See refund timeline',
        journeyId: context.journeyId ?? undefined,
      };
      return { text, actions: [action], fallback: true };
    }
  }
}

function foodUnavailableAnswer(code: FoodEligibilityCode, isHindi: boolean): string {
  const english: Record<Exclude<FoodEligibilityCode, 'ELIGIBLE'>, string> = {
    CASE_CAPABILITY_UNKNOWN: 'Food availability is unknown for this Journey Case: an eligible stop, outlet, cutoff and connection are not confirmed.',
    TICKET_REQUIRED: 'Food ordering needs a confirmed ticket.',
    SEAT_REQUIRED: 'Food ordering needs a confirmed coach and berth.',
    OFFLINE: 'New food orders cannot be placed or queued while you are offline.',
    PHASE_UNAVAILABLE: 'Food ordering opens only while you are onboard.',
    STOP_UNKNOWN: 'No eligible delivery stop is known yet.',
    CUTOFF_UNKNOWN: 'The food ordering cutoff is not confirmed.',
    CUTOFF_PASSED: 'The food ordering cutoff for the next stop has passed.',
    OUTLET_UNAVAILABLE: 'No supported food outlet is configured for the next stop.',
  };
  const hindi: Record<Exclude<FoodEligibilityCode, 'ELIGIBLE'>, string> = {
    CASE_CAPABILITY_UNKNOWN: 'इस यात्रा केस के लिए भोजन की उपलब्धता अज्ञात है: योग्य स्टॉप, आउटलेट, कटऑफ और कनेक्शन की पुष्टि नहीं है।',
    TICKET_REQUIRED: 'भोजन ऑर्डर करने के लिए कन्फर्म टिकट चाहिए।',
    SEAT_REQUIRED: 'भोजन ऑर्डर करने के लिए कन्फर्म कोच और बर्थ चाहिए।',
    OFFLINE: 'ऑफलाइन होने पर नया भोजन ऑर्डर नहीं किया जा सकता और न कतार में लगाया जा सकता है।',
    PHASE_UNAVAILABLE: 'भोजन ऑर्डर केवल ट्रेन में होने पर खुलता है।',
    STOP_UNKNOWN: 'अभी कोई योग्य डिलीवरी स्टॉप ज्ञात नहीं है।',
    CUTOFF_UNKNOWN: 'भोजन ऑर्डर करने का कटऑफ कन्फर्म नहीं है।',
    CUTOFF_PASSED: 'अगले स्टॉप के लिए भोजन ऑर्डर का कटऑफ निकल गया है।',
    OUTLET_UNAVAILABLE: 'अगले स्टॉप पर कोई समर्थित भोजन आउटलेट कॉन्फ़िगर नहीं है।',
  };
  if (code === 'ELIGIBLE') return isHindi ? 'भोजन की उपलब्धता अभी नहीं खोली जा सकती।' : 'Food availability cannot be opened right now.';
  return (isHindi ? hindi : english)[code];
}

function routeFor(action: NavigationIntent): string | null {
  switch (action.kind) {
    case 'food':
      return action.journeyId ? `/journey/${action.journeyId}/food` : null;
    case 'live':
    case 'ticket':
      return action.journeyId ? `/journey/${action.journeyId}` : null;
    case 'service':
      return action.journeyId ? `/journey/${action.journeyId}/services` : null;
    case 'refund':
      return action.journeyId ? `/journey/${action.journeyId}/refund` : null;
    case 'recovery':
      return action.draftId ? `/book/${action.draftId}/recovery` : null;
    case 'compare':
      return '/plan/results';
  }
}

export function AssistantSheet({ open, onClose }: AssistantSheetProps) {
  const t = useT();
  const pathname = usePathname();
  const {
    session,
    draft,
    savedPassengers,
    foodCart,
    serviceRequests,
    demoJourneyActive,
    locale,
  } = useSessionStore(
    useShallow((s) => ({
      session: s.session,
      draft: s.draft,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      demoJourneyActive: s.demoJourneyActive,
      locale: s.locale,
    })),
  );

  const [selectedId, setSelectedId] = useState<PreparedQuestionId | null>(null);
  const [question, setQuestion] = useState('');
  const [chatMessage, setChatMessage] = useState<AssistantChatMessage | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // The decision record lives with the sheet: declining a proposal must leave
  // a trace, and accepting one must not mutate the case.
  const [decisions, setDecisions] = useState<readonly DecisionRecord[]>([]);

  const frontend = useMemo(
    () =>
      getDemoFrontendState({
        session,
        draft,
        savedPassengers,
        foodCart,
        serviceRequests,
        assistant: null,
      }),
    [session, draft, savedPassengers, foodCart, serviceRequests],
  );
  const hasJourney = demoJourneyActive && frontend.kind === 'ready';

  const context: AssistantContext = useMemo(
    () => ({
      locale,
      route: pathname ?? '/',
      journeyId: hasJourney && frontend.kind === 'ready' ? frontend.activeJourney.id : null,
      draftId: draft?.id ?? null,
      allowedTools: [],
    }),
    [locale, pathname, hasJourney, frontend, draft?.id],
  );

  // The Journey Case is resolved through the single sanctioned selector, not
  // imported straight from the fixture: a case is only ever returned for the
  // one scenario it actually describes (CANONICAL_JOURNEY_CASE_SCENARIO). Any
  // other active journey resolves to UNAVAILABLE and renders its own honest
  // reason below — it is never handed the canonical case as a stand-in.
  const caseResolution = useMemo(
    () => resolveJourneyCase({ scenarioId: session.scenarioId, journeyActive: hasJourney }),
    [session.scenarioId, hasJourney],
  );
  const journeyCase = caseResolution.kind === 'CASE' ? caseResolution.case : null;
  const isOffline = frontend.kind === 'ready' ? frontend.activeJourney.offline : false;

  function recordDecision(record: Omit<DecisionRecord, 'id' | 'at'>) {
    setDecisions((previous) => [
      ...previous,
      { ...record, id: `demo_decision_${previous.length + 1}`, at: journeyCase?.updatedAt ?? FALLBACK_DECISION_AT },
    ]);
  }

  const selected = PREPARED_QUESTIONS.find((question) => question.id === selectedId) ?? null;
  const selectedResponse = selected ? respond(selected.id, context, frontend, hasJourney, Boolean(journeyCase)) : null;
  const response = selectedResponse ?? chatMessage?.response ?? null;
  const displayedQuestion = selected?.question ?? chatMessage?.question ?? null;

  async function submitFreeText(message: string) {
    if (!message || isSubmitting) return;

    setSelectedId(null);
    setChatMessage(null);
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const result = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          message,
          context,
          session: { scenarioId: session.scenarioId, clockMin: session.clockMin },
          demoJourneyActive,
        }),
      });
      const payload: unknown = await result.json();
      const envelope = payload && typeof payload === 'object' ? (payload as { ok?: unknown; data?: unknown }) : null;
      const data = envelope?.ok === true ? envelope.data : null;

      if (!result.ok || !isAssistantResponse(data)) throw new Error('Assistant response unavailable');

      setChatMessage({ question: message, response: data });
      setQuestion('');
    } catch {
      setSubmitError(t('journeyControl.chatError'));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitFreeText(question.trim());
  }

  return (
    <BottomSheet open={open} onClose={onClose} title={t('journeyControl.sheetTitle')}>
      <div className="flex flex-col gap-4">
        {/* Assistant Header with Rail Signal Glyph */}
        <div className="flex items-center gap-3 rounded-xl bg-canvas p-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-divider bg-white text-navy shadow-xs">
            <Image
              src="/images/assistant/yaatri-assistant-glyph.svg"
              alt=""
              aria-hidden="true"
              width={24}
              height={24}
              className="h-6 w-6"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-navy">{t('journeyControl.sheetHeading')}</h3>
              <span className="flex items-center gap-1 rounded-full bg-slate/10 px-2 py-0.5 text-[10px] font-semibold text-slate">
                <span className="h-1.5 w-1.5 rounded-full bg-slate" /> {t('journeyControl.sourceSimulated')}
              </span>
            </div>
            <p className="text-xs text-slate">{t('journeyControl.sheetSubtitle')}</p>
          </div>
        </div>

        {/* Journey Control — one shared case, not a set of bot personas. */}
        {journeyCase ? (
          <JourneyControl
            journeyCase={journeyCase}
            journeyId={context.journeyId}
            draftId={context.draftId}
            decisions={decisions}
            onDecision={recordDecision}
            onNavigate={onClose}
            offline={isOffline}
          />
        ) : caseResolution.kind === 'UNAVAILABLE' ? (
          <p className="rounded-xl border border-divider bg-white p-3 text-xs text-slate">
            {caseResolution.reason} {t('journeyControl.caseUnavailable')}
          </p>
        ) : (
          <p className="rounded-xl border border-divider bg-white p-3 text-xs text-slate">
            {t('journeyControl.noSelectedCase')}
          </p>
        )}

        <section className="rounded-xl border border-divider bg-white p-3">
          <h4 className="text-sm font-semibold text-navy">{t('journeyControl.chatHeading')}</h4>
          <p id="assistant-chat-help" className="mt-1 text-xs leading-relaxed text-slate">
            {t('journeyControl.chatBoundary')}
          </p>
          <form className="mt-3 flex gap-2" onSubmit={handleSubmit} noValidate>
            <label className="sr-only" htmlFor="assistant-question">
              {t('journeyControl.chatInputLabel')}
            </label>
            <input
              id="assistant-question"
              value={question}
              onChange={(event) => {
                setQuestion(event.target.value);
                if (submitError) setSubmitError(null);
              }}
              disabled={isSubmitting}
              aria-describedby={submitError ? 'assistant-chat-error' : 'assistant-chat-help'}
              aria-invalid={Boolean(submitError)}
              placeholder={t('journeyControl.chatPlaceholder')}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-divider bg-white px-3 text-sm text-navy outline-none placeholder:text-slate focus:border-action focus:ring-2 focus:ring-[var(--focus-ring)] disabled:cursor-not-allowed disabled:bg-canvas disabled:text-slate"
            />
            <button
              type="submit"
              disabled={isSubmitting || !question.trim()}
              aria-label={isSubmitting ? t('journeyControl.chatSending') : t('journeyControl.chatSendLabel')}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg bg-action px-3 text-xs font-semibold text-white transition-colors hover:bg-action/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? t('journeyControl.chatSending') : <Send className="h-4 w-4" aria-hidden="true" />}
            </button>
          </form>
          {submitError ? (
            <div className="mt-2 flex flex-wrap items-center gap-2" id="assistant-chat-error" role="alert">
              <p className="text-xs text-error">{submitError}</p>
              <button
                type="button"
                onClick={() => void submitFreeText(question.trim())}
                disabled={isSubmitting || !question.trim()}
                className="min-h-11 rounded-lg px-3 text-xs font-semibold text-action underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t('journeyControl.chatRetry')}
              </button>
            </div>
          ) : null}
        </section>

        <p className="text-xs text-slate">{t('journeyControl.preparedQuestionBoundary')}</p>

        <div className="flex flex-wrap gap-2" role="group" aria-label={t('journeyControl.preparedQuestions')}>
          {PREPARED_QUESTIONS.map((question) => (
            <Chip
              key={question.id}
              selected={selectedId === question.id}
              onClick={() => {
                setSelectedId(question.id);
                setChatMessage(null);
                setSubmitError(null);
              }}
            >
              {question.question}
            </Chip>
          ))}
        </div>

        {displayedQuestion && response ? (
          <section
            className="flex flex-col gap-3 rounded-xl border border-divider bg-white p-4"
            aria-live="polite"
            aria-label={t('journeyControl.response')}
          >
            {/* User message bubble */}
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-none bg-action px-3.5 py-2.5 text-sm text-white">
                {displayedQuestion}
              </div>
            </div>

            {/* Assistant response bubble */}
            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-divider bg-white text-navy">
                <Image
                  src="/images/assistant/yaatri-assistant-glyph.svg"
                  alt=""
                  aria-hidden="true"
                  width={16}
                  height={16}
                  className="h-4 w-4"
                />
              </div>
              <div className="flex max-w-[88%] flex-col gap-2 rounded-2xl rounded-tl-none bg-canvas p-3 text-sm text-navy">
                <p className="leading-relaxed">{response.text}</p>
                {response.actions.map((action) => {
                  const href = routeFor(action);
                  if (!href) return null;
                  return (
                    <a
                      key={action.kind}
                      href={href}
                      onClick={onClose}
                      className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg bg-action px-4 text-xs font-semibold text-white transition-colors hover:bg-action/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      {action.label}
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Truth / Provenance Note */}
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate">
              <Info className="h-3.5 w-3.5 text-slate" />
              <span>{t('journeyControl.preparedResponseEvidence')}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                setChatMessage(null);
                setSubmitError(null);
              }}
              className="mt-2 flex min-h-11 w-full items-center px-2 text-left text-xs font-medium text-action hover:underline"
            >
              {t('journeyControl.askAnotherQuestion')}
            </button>
          </section>
        ) : null}
      </div>
    </BottomSheet>
  );
}
