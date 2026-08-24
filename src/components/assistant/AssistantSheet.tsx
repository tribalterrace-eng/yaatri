'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';

import { BottomSheet, Chip } from '@/components/ui';
import type { AssistantContext, AssistantResponse, NavigationIntent } from '@/domain/assistant/types';
import { formatINR, formatTimeIST } from '@/domain/shared/primitives';
import { getDemoFrontendState, type DemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

export interface AssistantSheetProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

type PreparedQuestionId = 'rac' | 'late' | 'food' | 'payment' | 'refund';

interface PreparedQuestion {
  readonly id: PreparedQuestionId;
  readonly question: string;
}

/**
 * BUILD/02_SPEC.md "Signature 5" — these five must work with the AI key
 * removed. In this build phase they are the ONLY thing that answers: there
 * is no live model to fall back from.
 */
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

/**
 * The deterministic matcher. Five fixed questions, five pure functions of
 * the CURRENT simulated state — no randomness, no network call, no model.
 *
 * `fallback` is always `true`: this build phase never calls a live
 * assistant, so the Trust panel can say that truthfully rather than only
 * when a key happens to be missing (`assistant_fallback` scenario).
 *
 * The response carries `kind` + ids, never a URL — `routeFor` below is the
 * client-side mapping the domain header describes: "the assistant can open
 * the interface but can never BE the interface."
 */
function respond(
  id: PreparedQuestionId,
  context: AssistantContext,
  frontend: DemoFrontendState,
  hasJourney: boolean,
): AssistantResponse {
  const isHindi = context.locale === 'hi';

  // What RAC means is a definition, not a fact about this user's trip, so it
  // answers whether or not a journey exists.
  if (id === 'rac') {
    return {
      text: isHindi
        ? 'आप ट्रेन में यात्रा कर सकते हैं। चार्ट बनने तक सीट या बर्थ बदल सकती है।'
        : 'Aap board kar sakte hain. Chart banne tak berth badal sakti hai.',
      actions: [],
      fallback: true,
    };
  }

  // Every remaining question is a claim about a specific trip. With no active
  // journey the honest answer is that there is nothing to report — never a
  // train number and an ETA read out of a scenario the user never started.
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
      const cutoff = frontend.activeJourney.snapshot.foodCutoffMin;
      const text = isHindi
        ? cutoff !== null
          ? `हाँ, खाना ऑर्डर करने के लिए ${cutoff} मिनट शेष हैं।`
          : 'अभी खाना ऑर्डर करने की सुविधा उपलब्ध नहीं है। फूड स्क्रीन खोलें और विकल्प देखें।'
        : cutoff !== null
          ? `Haan. Order karne ke liye ${cutoff} minutes bache hain.`
          : 'Abhi khana order karne ka eligible stop nahi hai. Food screen kholo aur eligibility dekho.';
      const action: NavigationIntent = {
        kind: 'food',
        label: isHindi ? 'भोजन के विकल्प देखें' : 'See food options',
        journeyId: context.journeyId ?? undefined,
      };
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

/**
 * The ONLY place a `NavigationIntent.kind` becomes a URL. The assistant
 * itself never sees or emits one (domain/assistant/types.ts).
 */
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
  const pathname = usePathname();
  const session = useSessionStore((state) => state.session);
  const draft = useSessionStore((state) => state.draft);
  const savedPassengers = useSessionStore((state) => state.savedPassengers);
  const foodCart = useSessionStore((state) => state.foodCart);
  const serviceRequests = useSessionStore((state) => state.serviceRequests);
  // `getDemoFrontendState` derives a journey from the scenario alone and never
  // consults this flag, so a surface that reads only `frontend.kind` will
  // happily report live train status to someone who has not started the demo —
  // while /home and /journey, which do gate on it, say "No journey yet". Same
  // gate as `journey/page.tsx` so every surface tells one story.
  const demoJourneyActive = useSessionStore((state) => state.demoJourneyActive);
  const locale = useSessionStore((state) => state.locale);

  const [selectedId, setSelectedId] = useState<PreparedQuestionId | null>(null);

  const frontend = getDemoFrontendState({ session, draft, savedPassengers, foodCart, serviceRequests, assistant: null });
  const hasJourney = demoJourneyActive && frontend.kind === 'ready';

  const context: AssistantContext = {
    // The prepared QUESTIONS stay Hindi/Hinglish whatever this is set to —
    // that is what "Hinglish-aware" means for a matcher with no model. The
    // ANSWER strings are still English-only, so switching the UI language
    // does not yet translate them.
    locale,
    route: pathname ?? '/',
    journeyId: hasJourney && frontend.kind === 'ready' ? frontend.activeJourney.id : null,
    draftId: draft?.id ?? null,
    // Closed set of tools this page allows a model to call. Nothing calls a
    // tool in this build phase — the matcher is pure UI code, not an agent —
    // so the allowlist is empty rather than aspirational.
    allowedTools: [],
  };

  const selected = PREPARED_QUESTIONS.find((question) => question.id === selectedId) ?? null;
  const response = selected ? respond(selected.id, context, frontend, hasJourney) : null;

  return (
    <BottomSheet open={open} onClose={onClose} title="Ask Yaatri">
      <div className="flex flex-col gap-4">
        {/* Screen 7: Assistant Header with 3D Mascot Avatar */}
        <div className="flex items-center gap-3 rounded-xl bg-canvas p-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-action/20 bg-white shadow-xs">
            <img
              src="/images/assistant/assistant_avatar.jpg"
              alt="Rail AI Assistant"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-navy">Journey Assistant</h3>
              <span className="flex items-center gap-1 rounded-full bg-cnf/15 px-2 py-0.2 text-[10px] font-semibold text-cnf">
                <span className="h-1.5 w-1.5 rounded-full bg-cnf" /> Online
              </span>
            </div>
            <p className="text-xs text-slate">Ask me anything in English or Hinglish</p>
          </div>
        </div>

        <p className="text-xs text-slate">
          Five prepared questions, answered from your current simulated journey. No live model, no network call.
        </p>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Prepared questions">
          {PREPARED_QUESTIONS.map((question) => (
            <Chip key={question.id} selected={selectedId === question.id} onClick={() => setSelectedId(question.id)}>
              {question.question}
            </Chip>
          ))}
        </div>

        {selected && response ? (
          <section className="flex flex-col gap-3 rounded-xl border border-divider bg-white p-4" aria-live="polite">
            {/* User message bubble */}
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-none bg-action px-3.5 py-2.5 text-sm text-white">
                {selected.question}
              </div>
            </div>

            {/* Assistant response bubble */}
            <div className="flex items-start gap-2.5">
              <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-divider bg-canvas">
                <img
                  src="/images/assistant/assistant_avatar.jpg"
                  alt="Assistant"
                  className="h-full w-full object-cover"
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
                      className="mt-2 inline-flex min-h-10 items-center justify-center rounded-lg bg-action px-4 text-xs font-semibold text-white transition-colors hover:bg-action/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      {action.label}
                    </a>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="mt-2 block min-h-9 text-left text-xs font-medium text-action hover:underline"
            >
              Ask another question
            </button>
          </section>
        ) : null}
      </div>
    </BottomSheet>
  );
}
