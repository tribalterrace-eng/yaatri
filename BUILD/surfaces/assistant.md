# Assistant surface brief — Journey Control Layer

**Status:** Approved planning brief for Rail Signal
**Product horizon:** 2030 interaction direction; the hackathon build remains a deterministic, independent prototype.

## Job and boundary

Yaatri's assistant is one **Journey Control Layer**: a governed companion that carries a passenger's Journey Case across planning, ticket context, station, onboard, disruption, service and recovery moments. Its job is to explain what matters now, expose what is known and unknown, prepare the right native action, and preserve decision context.

It conceptually redesigns a fragmented railway journey system; it does **not** replace, impersonate or claim a live integration with IRCTC or another operator. It is not an autonomous booking, payment, cancellation, refund, KYC, identity, safety or medical executor. Current case data and assistant responses are synthetic/deterministic unless explicitly stated otherwise.

## Core thesis

**One Journey Case, one assistant surface, visible permissions.** The passenger should never need to reconstruct their journey from separate booking, alert, service, refund and chat fragments. The assistant must not hide that integration behind confident prose: evidence, freshness, limitations and the next safe action remain visible.

## Governed capability roles

Expose roles as compact capability cards or chips within one surface. They are not separate personas and all read the same Journey Case.

| Role | May do | Must not do |
| --- | --- | --- |
| Journey Planner | Explain itinerary choices, compare a proposed leg or return consequence, prepare a native comparison/action. | Invent inventory, fares, connection protection or live availability. |
| Context Keeper | Summarise ticket/PNR evidence, prior choices, policy constraints and case limitations. | Assert verified identity, provider data or a live booking change. |
| Disruption Guardian | Explain affected leg/transfer, show confidence and a reversible Plan B. | Auto-rebook, cancel, refund, notify emergency contacts or suppress uncertainty. |
| Station & Accessibility Guide | Prepare known platform/coach/berth/transfer/access context and open native help. | Claim a route or station is accessible when evidence is missing. |
| Onboard & Resolution Concierge | Determine whether a supported service may be relevant and prefill/open the correct request or recovery surface. | Turn urgent help into commerce, submit a protected request without native confirmation or promise fulfilment. |

## Journey Case: shared context object

The assistant operates on a visible case, never an unscoped chat history. A case contains:

- case ID and **Simulated for prototype** label where appropriate;
- active passenger-selected journey, language and declared accessibility preferences;
- ticket/PNR reference only when present, plus `source`, `updatedAt`, `confidence` and `limitations`;
- a multi-leg graph: legs, planned/observed times, transfer windows, dependencies, known coach/berth/station facts and linked return;
- attention state: normal, needs attention, disrupted, station handoff, onboard, recovery pending or completed;
- selected Plan B/draft and explicit passenger confirmations; and
- phase-aware service eligibility and help context, with emergency/safety kept separate from commerce.

Every consequential fact is **Known**, **Uncertain**, **Unknown** or **Simulated**. Unknown is a valid answer and must ask the passenger to verify or use the appropriate native support route.

## Surface anatomy

### Desktop

The panel opens as a right-side control layer without obscuring the native task. It has six fixed regions:

1. **Case header:** journey/current phase, simulated/live-status boundary, local case switcher when applicable, and close control.
2. **Now / attention strip:** current leg, time-sensitive change, or calm confirmation that no known issue needs attention.
3. **Journey graph:** readable legs and transfer nodes; active, affected and unknown states use labels and shapes as well as colour. Selecting a node scopes the response.
4. **Capability row:** the five governed roles, each with a short bounded job statement.
5. **Contextual response cards:** impact, evidence, options, policy/eligibility, service or handoff. Expandable provenance shows source, freshness, confidence and limitation.
6. **Native action rail:** closed-set buttons such as “View ticket,” “Compare options,” “Open request sheet,” or “Contact support.” Protected actions state that confirmation occurs in the native flow.

### Mobile

Use a bottom sheet that expands in stages: launcher → compact “what matters now” → full case. Keep the active leg, disruption wording and primary safe action in the first viewport. The graph becomes stacked leg cards with an explicit transfer connector and no horizontal-only gesture dependency. Preserve an always-visible close control and restore focus to the invoking control.

## Contextual cards

Cards are short, scannable and task-specific; they never become a service icon grid.

| Card | Required content | Native handoff |
| --- | --- | --- |
| Now | Current leg/phase, next instruction, known time window and freshness. | Journey/ticket detail. |
| Disruption impact | What changed, affected leg, transfer/return consequence, certainty and when observed. | Compare/recovery detail. |
| Plan B | Reversible option, why it helps, trade-off, evidence and unresolved condition. | Native comparison or protected action screen. |
| Station handoff | Known ticket proof, platform/coach/berth, transfer/access note, time-to-leave and offline status. | Ticket, station help or accessibility support. |
| Service eligibility | Journey phase, availability/cutoff, price or free label, limitation and any preference needed. | One reusable request sheet. |
| Evidence | Source, update time, confidence, limitation and simulated/prototype status. | Detail source where the prototype has one; never a fabricated external link. |

## Multi-leg graph and disruption mode

The graph is a decision aid, not a decorative map. Each leg has origin/destination, planned time, observed time if known, state and evidence condition. Transfer nodes show scheduled buffer and whether a connection is explicitly known to be self-transfer or another status; absent evidence remains unknown.

Entering **disruption mode** changes the top of the surface to this sequence:

1. What changed and when it was observed.
2. Which current, next or return leg may be affected.
3. What the assistant knows, does not know, and why confidence has that level.
4. A reversible Plan B with trade-off, or an honest “no safe option can be prepared yet.”
5. A native next step and explicit confirmation boundary.

The original itinerary and selected option remain inspectable in a small decision record. Never silently rewrite the case.

## Station and onboard handoff

At pre-boarding, transfer and arrival phases, promote the Station Handoff card rather than chat prompts. It may include only known facts: ticket evidence, train/coach/berth, platform, exit side, transfer instruction, declared access need, station-help path and offline availability. Unknown information is labeled rather than inferred.

Onboard assistance follows the approved Services brief: food/catering/cafe only where capability and phase support it; cleaning, water, linen, temperature, wheelchair, elderly help, medical and safety use the same reusable request-sheet model but retain distinct urgency. A safety/medical card leads to urgent support guidance, not an order flow or paid-service upsell.

## Tools, action tiers and confirmation

Tool calls and routes are allowlisted and typed. Conversation text cannot select arbitrary tools, write arbitrary data or navigate to arbitrary URLs.

| Tier | Examples | Assistant behavior | Confirmation |
| --- | --- | --- | --- |
| 0 — explain | Status, policy, evidence, eligibility and route explanation. | Read only; include provenance and uncertainty. | None. |
| 1 — prepare | Open ticket/detail, highlight graph leg, save reversible local draft, prefill request sheet. | Closed native route/action only. | None, because no external or irreversible effect occurs. |
| 2 — propose | Supported non-emergency service request or selected recovery path. | Presents full request scope, price/free label, cutoff, consequence and limitation in native UI. | Passenger explicitly confirms in native sheet. |
| 3 — protected | Payment, ticket change, cancellation, refund, KYC/identity, safety/medical escalation. | Explain and hand off only; never execute in conversation. | Protected native flow owns consent, validation, confirmation and simulated outcome. |

The existing read-contract direction remains the baseline: `read_active_journey`, `read_ticket_pnr`, `read_booking_recovery`, `read_food_eligibility`, `read_service_capabilities`, `read_refund_timeline` and `read_railway_rule`. Each result contains `value`, `source` (`SIMULATED`, `PROVIDER`, or `USER`), `updatedAt`, `confidence` (`KNOWN`, `UNCERTAIN`, or `UNKNOWN`) and `limitations`. The prototype currently permits deterministic/local values only; a provider label cannot be displayed unless a future approved adapter supplies it.

An action proposal must be typed, have a closed target (`NATIVE_ROUTE` or `READ_ONLY_PANEL`), declare `requiresConfirmation`, and carry the case/draft parameters needed for the native flow. It must never include a generated URL, raw tool name or authority the UI cannot enforce.

## States and graceful failure

| State | Required response |
| --- | --- |
| No active case | Explain that there is no selected journey; offer a native journey picker, not invented context. |
| Empty question | Offer bounded prompts by current phase, with a clear “what can this do?” explanation. |
| Unknown or stale fact | State what is missing/outdated, show last known time if any, and offer verification/support. |
| No eligible service / missed cutoff | Explain why, keep price/free labels factual, and offer only supported alternatives. |
| Tool/data failure | Preserve visible case, say the assistant cannot verify the answer, and offer native detail/support. |
| Offline | Offer cached ticket/selected-case content with offline timestamp; disable refresh/protected submission with explanation. |
| Unsafe or unsupported request | State the boundary briefly and direct to the appropriate native or emergency support channel. |
| Confirmation declined | Keep original plan and reversible draft intact; acknowledge no change was made. |

## Accessibility, language and trust

- All controls, graph nodes, card expanders and native handoffs are keyboard reachable with visible focus; the sheet has a labelled dialog/bottom-sheet relationship and reliable focus return.
- Do not encode case, disruption, urgency, eligibility or confidence with colour alone. Use text, icon/shape and position; do not use decorative colours as status colours.
- Live updates are announced concisely without interrupting active reading; detailed changes remain in the decision record.
- Hindi and Hinglish use plain, respectful language. Preserve train numbers, times, amounts and key confirmation wording accurately; never make fluency look like data confidence.
- Screen-reader output begins with change/impact, then confidence and action. Touch targets meet mobile guidance and cards remain legible at 360px.
- Assistant prose makes no official/government affiliation claim, and “simulated” is never visually hidden from a consequence-bearing card.

## Demo hero: disruption continuity

Demonstrate one synthetic two-leg Journey Case. A delay on the first leg puts a self-transfer at risk. The assistant opens in disruption mode and shows the affected leg, observed change, transfer confidence envelope, a reversible Plan B with trade-off, and linked-return note. The passenger opens a native comparison/confirmation surface, retains the original plan if they decline, then sees an updated Boarding Handoff card with cached-ticket availability and only known station facts.

All demo facts must identify themselves as simulated. Do not imply a live PNR lookup, timetable, seat inventory, rebooking, station map, payment, KYC or operator action.

## Required companions and implementation boundary

Before a user-approved Assistant implementation task begins, read these companions in addition to this brief:

- `BUILD/demo-case.md` for the canonical synthetic cross-surface Journey Case;
- `BUILD/research/assistant-capability-map.md` for the current deterministic seams, known gaps and safety tests;
- `BUILD/research/future-rail-agentic-ux.md` for the evidence-backed product direction and prototype boundary; and
- `design/approved/IMPLEMENTATION_MAP.md` plus `design/approved/assistant-journey-control-mobile.png` for reference composition only.

Allowed implementation targets for that future scoped task are the existing assistant seam and matching tests: `src/components/assistant/**`, `src/components/shell/AssistantLauncher.tsx`, `src/domain/assistant/**`, `src/app/api/assistant/route.ts`, `src/lib/demo-view-models.ts`, `src/store/session.ts` only when the selected Journey Case state requires persistence, and `tests/unit/assistant-*.test.tsx` / matching scenario tests. Reuse `BottomSheet`, `Freshness`, `StatusExplained`, `ConfidenceNote`, `RailProgress`, `TicketCard`, `JourneySummaryCard`, and `ServiceRequestCard` rather than rebuilding their state grammar.

Do not create a parallel assistant application, assistant-only router, second session store, duplicated Journey Case model, free-form tool registry, arbitrary URL action, separate bot persona, or a microphone/audio interaction. The approved brand migration in `BUILD/surfaces/brand-migration.md` must complete first; until an audio capability is separately approved, assistant input remains the existing deterministic prepared-question interaction and truthful fallback.

## Acceptance criteria

- One visible assistant surface can inspect a Journey Case, graph legs and role/capability boundaries without separate bot personas.
- Every consequential response shows source/freshness/confidence/limitation, or plainly says it cannot be verified.
- Disruption mode leads with impact and preserves original plan plus decision history; it does not silently change an itinerary.
- Station handoff and service cards show only context supported by the case. Safety/medical stays separate from commerce.
- Tier 0–1 interactions remain safe/closed; Tier 2 requires native explicit confirmation; Tier 3 cannot be completed by assistant text.
- Empty, unknown, stale, unavailable, error, declined-confirmation and offline states have a useful recovery path.
- Mobile supports 360px with no horizontal-only critical information; desktop preserves the underlying native task.
- Hindi/Hinglish, keyboard, screen-reader and non-colour state tests cover primary flows.
- Tests assert session/case isolation, closed tool and route allowlists, no arbitrary URL/tool execution, no high-consequence assistant write, and simulated-data labeling.
- Before an implementation is complete, run `npm run typecheck && npm run lint && npm test && npm run build`; verify 360×800, 390×844 and desktop, keyboard focus trap/escape, 44px targets, reduced motion and Hindi expansion.
