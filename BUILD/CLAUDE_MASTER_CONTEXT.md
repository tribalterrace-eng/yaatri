# Yaatri — Claude master context

**Purpose:** a single consolidated working reference for Claude sessions on Yaatri, assembled from the current authoritative documents listed below. This file does not create new product truth; it cites and organizes what the repository already says. Where the repository is silent on a required topic, that gap is stated explicitly rather than filled in.

## Authority order

When sources conflict, resolve in this order:

1. The active user prompt (this session's instruction).
2. This master context (`BUILD/CLAUDE_MASTER_CONTEXT.md`).
3. `PRODUCT.md`.
4. `DESIGN.md`.
5. The relevant `BUILD/surfaces/*.md` brief for the surface being touched.
6. `BUILD/demo-case.md`.
7. Current implementation (source/tests as they exist today).
8. Historical documents (numbered `BUILD/0*.md` docs, research notes, backlog).

`_archive/`, deprecated assets (per `public/images/MANIFEST.md`), and superseded prompts (`BUILD/CODEX_PROMPT_*`, `BUILD/CODEX_SESSION_HANDOFF.md`, `BUILD/NEXT_SESSION_PICKUP.md` where they conflict with current scope) are never current authority (AGENTS.md; GEMINI.md; CLAUDE.md). `GEMINI.md` states the same canonical reading order for the active workspace: user request → `GEMINI.md`/`.agents/rules/00-authority.md` → `BUILD/CURRENT.md` → `PRODUCT.md`/`DESIGN.md` → `BUILD/03_DESIGN.md` → one approved surface brief → `BUILD/04_ENGINEERING.md`/current Next.js docs → source/tests (GEMINI.md).

---

## Trophy verdict and design-health scores

Source: `.impeccable/critique/2026-08-24T18-39-17Z__src-app.md`, the only current product-design audit found in the repository (target: "whole Yaatri product design, Plan, assistant, product map, and archive").

**Design Health Score: 21/40** ("Acceptable foundation; major work remains.")

| # | Heuristic | Score | Key issue |
|---|---|---:|---|
| 1 | Visibility of system status | 2/4 | Compare and Journey show freshness well; Home obscures the current priority. |
| 2 | Match between system and real world | 3/4 | RAC/CNF/platform explanations speak passenger language. |
| 3 | User control and freedom | 2/4 | Search state survives, but fixed controls obstruct content and escape paths are uneven. |
| 4 | Consistency and standards | 1/4 | Yaatri and Bhartiya Rail AI identities coexisted; current and archived IA were mixed. |
| 5 | Error prevention | 2/4 | Payment recovery is strong; Plan adds avoidable choices and unsupported claims. |
| 6 | Recognition rather than recall | 3/4 | Status meanings and route context are visible. |
| 7 | Flexibility and efficiency | 2/4 | Date/class/quota controls work, but expert comparison and shortcuts remain shallow. |
| 8 | Aesthetic and minimalist design | 1/4 | Home and Plan carried portal-like density and weak desktop use of space. |
| 9 | Error recovery | 3/4 | Payment uncertainty and preserved state are unusually thoughtful. |
| 10 | Help and documentation | 2/4 | Trust and prepared help exist, but the assistant promise was misleading. |

**Trophy verdict (verbatim conclusion):** "The build can win attention for its thinking, especially payment recovery, honest uncertainty, and Journey Space. It will not yet win a product-design trophy because the first five minutes do not make those ideas feel inevitable. The single biggest opportunity is to turn every screen into one continuous, state-aware passenger journey and remove anything that reads like a portal, prototype menu, or archive remnant."

**What's working (verbatim list):**
1. Compare translates railway codes into meaning and next action without hiding the code.
2. Journey Space is the strongest surface: delay, platform uncertainty, route, ticket, food, and assistance share one truthful context.
3. Payment recovery treats uncertainty as a designed state, preserves entered data, discourages duplicate payment, and shows reconciliation progress.

The audit is dated 2026-08-24, before the brand-migration prerequisite (`BUILD/surfaces/brand-migration.md`) and subsequent planning briefs were written; some P0/P1 findings (notably the brand fracture) may already be addressed by later work — verify current source state before treating any finding as still-open.

---

## "Two products stitched together" diagnosis

No document in the current authority set uses the literal phrase "two products stitched together." The closest and most substantive matching diagnosis is in the design audit's "Design Specificity Verdict" (`.impeccable/critique/2026-08-24T18-39-17Z__src-app.md`):

> "Yaatri's truthful railway-state grammar is genuinely product-specific. Availability meanings, payment uncertainty, platform confidence, refund progress, and Journey Space feel authored for Indian railway passengers. The surrounding presentation is category-interchangeable: Home resembles a travel portal, Plan resembles a generic booking form, and the assistant resembles a chatbot demo. The product currently feels like a strong railway operating-system concept embedded inside a broader, less disciplined super-app shell."

The same document's P1 finding "Home is a portal instead of a journey-aware operating surface" describes Home exposing "demo entry, PNR, onboard help, grievances, Tatkal, tourism, stays, scenic rail, emergency help, another search entry, and recent searches" such that "the user cannot tell what matters now" (`.impeccable/critique/...`). The assistant capability map independently flags the same tension as a documentation conflict, not a UI finding: several backlog documents (`BUILD/backlog/00_MASTER_PLAN.md` wave 4, `BUILD/backlog/ALL_COMBINED.md`, `BUILD/backlog/W4_C2_tourism.md`, `W4_C3_hotels.md`, `W4_C4_buses.md`, `BUILD/NEXT_SESSION_PICKUP.md`) describe Discover/tourism/hotels/buses/loyalty/admin as parallel new domains, which "reads like a broad travel marketplace rather than a railway journey operating system," while `BUILD/05_BUILD_PLAN.md`, `BUILD/02_SPEC.md`, `BUILD/surfaces/services.md`, `BUILD/06_HANDOFF_AGENTS.md` and `PRODUCT.md` are aligned with the narrower, focused "one continuous journey" thesis and should be treated as the stronger active scope signal (`BUILD/research/assistant-capability-map.md`, "Documentation statements conflicting with the clarified thesis").

In short: the repository's own diagnosis is that Yaatri currently presents as a disciplined **railway journey operating-system concept** wrapped inside a less disciplined **broader travel super-app/portal shell**, and the resolution direction already declared in current docs is to cut the portal/marketplace surface, not to build it out.

---

## Complete 2030 product and experience vision

**Product purpose (PRODUCT.md):** "Yaatri is an independent Journey Control Layer that turns a railway booking into one continuous journey: planning, comparing, booking, payment recovery, ticket access, journey context, onboard services, cancellation, refund tracking, and assistance. Its Journey Case carries known facts, uncertainty, decisions and the next safe action across those moments. Success means a passenger can understand the current state, its meaning, and the next safe action without knowing railway jargon."

**Positioning (PRODUCT.md):** "Yaatri is a truthful, independent state system for rail journeys. It conceptually connects fragmented journey moments without replacing or impersonating an operator... Unknown information remains unknown, passenger-entered data survives failures, the Journey Case preserves evidence and decision context, and the ticket remains useful offline."

**Product principles (PRODUCT.md):**
1. Every state shows its code or name, plain-language meaning, and next safe action.
2. One Journey Case carries legs, transfers, returns, evidence and decisions without claiming unavailable integration.
3. Unknown stays unknown; provenance, freshness and confidence accompany time-sensitive information.
4. The passenger's correct information survives every interruption and failure.
5. The interface remains native and task-focused; the assistant explains, prepares and opens it rather than replacing it.
6. One continuous journey is more valuable than a collection of disconnected service tiles; services are phase- and eligibility-aware, and safety is never commerce.

**Visual/experience thesis (DESIGN.md):** "a passenger should be able to see their state, understand it, take the next safe action, and carry context through a handoff without learning railway jargon. The route rail is functional evidence of progress, never ornament."

**Assistant horizon (`BUILD/surfaces/assistant.md`, explicitly labeled "2030 interaction direction; the hackathon build remains a deterministic, independent prototype"):** Yaatri's assistant is a **Journey Control Layer** — "a governed companion that carries a passenger's Journey Case across planning, ticket context, station, onboard, disruption, service and recovery moments," which "explain[s] what matters now, expose[s] what is known and unknown, prepare[s] the right native action, and preserve[s] decision context." Core thesis: "One Journey Case, one assistant surface, visible permissions."

**Research-backed differentiating concepts for the wider vision (`BUILD/research/future-rail-agentic-ux.md`):**
1. Journey Case, not a chat transcript.
2. Transfer Confidence Envelope.
3. Disruption Flight Recorder.
4. Plan B before panic.
5. Boarding Handoff Card.
6. Return as linked promise.
7. Accessibility as journey validator.
8. Services find the passenger (phase/eligibility-driven, not an icon-grid marketplace).
9. Proof-carrying recommendations (source, freshness, confidence, limitations).
10. Permissioned roles, one surface.

**Explicit scope boundary for this vision:** the assistant "is not a generic chatbot or autonomous booking agent. It is a governed control layer that helps a passenger understand what changed, what is known, which action is safe, and when a native screen must obtain confirmation" (`BUILD/research/future-rail-agentic-ux.md`). The current contest build implements only the deterministic prototype slice of this vision; live model/provider integration, authentication, and write-capable tools are explicitly future/unbuilt (`BUILD/research/assistant-capability-map.md`, "Missing" section).

**"Trophy differentiators" identified by the audit as not-yet-built but aligned with this vision** (`.impeccable/critique/...`): Station Mode (one-handed, high-contrast platform confidence, coach/berth, route, assistance); Adaptive Plan B (alternate trains plus refund impact, transfer friction, appropriate fallback); Family Journey (passenger-level status, shared timeline, caregiver permissions); Voice/Hinglish rail explainer producing the same typed native intents as touch/text; Anticipatory journey state (Home transforms across planning → station arrival → onboard → disruption → arrival → unresolved refund without department navigation).

---

## Global railway-product research and applicable lessons

Source: `BUILD/research/future-rail-agentic-ux.md` ("Approved research direction for the Rail Signal prototype... Capability and interaction patterns, not visual imitation or a claim of operator integration"). All linked sources were "official operator, transport authority, research or standards sources consulted on 25 August 2026," used as "evidence for capability patterns only; Yaatri neither copies their visual systems nor claims their data or partnership."

| Capability pattern | Evidence | Yaatri implication |
| --- | --- | --- |
| A ticket can stay useful after purchase. | JR Central SmartEX (QR ticketing, mobile changes, defined cancellation conditions); China's official 12306 visitor guidance (booking, changes/refunds, ID verification/boarding). | Treat booking as the beginning of a Journey Case; keep ticket/PNR evidence, policy constraints and limitations attached to the trip. |
| A companion reduces station uncertainty with precise local context. | SBB Mobile (trip planning + tickets + notifications; platform/train-formation/walking info in its preview); SBB Inclusive (coach, next-stop, exit-side, assistance context). | Make platform, coach/berth, transfer walk, accessible route and station assistance contextual cards, showing only facts the case knows. |
| Disruption support needs scoped alerts and alternatives. | National Rail journey-specific alerts and Journey Planner (direct/connection/return/via/avoid). | Lead with impact: affected leg, transfer consequence, confidence, safe next action; preserve original plan and decision record. |
| Accessibility is a route constraint, not an afterthought. | Transport for NSW accessible planning/outage info; Amtrak station accessibility (wheelchair/staff assistance, support channels). | Validate each leg/transfer against declared needs; missing evidence stays unknown, never inferred. |
| Assistance can begin with the next instruction. | Metlink (foregrounds next instruction, alerts, stop details, walking distance). | Default answer is "what matters now," not a dashboard of every possible service. |
| A trip can span modes without becoming a marketplace. | Dubai RTA S'hail (multimodal planning, saved journeys, real-time updates). | Model first/last-mile or station handoff context while keeping the primary object a railway journey and labeling simulated data. |
| Human-AI trust needs boundaries and recovery. | Microsoft Human-AI Interaction Guidelines; Google PAIR explainability guidance; NIST AI RMF (validity, reliability, safety, transparency, human oversight). | Every decision-relevant answer exposes provenance, freshness, confidence and limitation; native confirmations govern protected action. |

**Journey Case model derived from this research** (`BUILD/research/future-rail-agentic-ux.md`): synthetic case ID, passenger-selected language and declared accessibility preferences; ticket/PNR reference (with source, freshness, confidence, limitations) where present; a multi-leg graph (planned/observed times, transfer windows, dependencies, known coach/berth/station facts, return linkage); attention state (normal, needs attention, disrupted, station handoff, onboard, recovery pending, complete); decision record (suggestions shown, passenger choice, explicit confirmations); phase-aware service eligibility with emergency/safety kept separate from commerce. **Known**, **Uncertain**, **Unknown**, and **Simulated** are first-class states.

**Guardrail:** "For the hackathon, all tool results are deterministic mock/synthetic data. There is no live timetable, PNR, payment, KYC, railway-provider or emergency integration" and any fact that could otherwise imply a real operator connection must visibly say "Simulated for prototype" (`BUILD/research/future-rail-agentic-ux.md`).

---

## Home, Planning, Search, Journey Space and navigation problems

There is no separate "Search" surface brief; station/route search lives inside the Plan brief (autocomplete, date, class/quota) and its results live in the Compare brief. Both are covered below alongside Home and Journey.

### Home

**Brief (`BUILD/surfaces/home.md`):** "orient a passenger and offer one clear next action. Hierarchy: current journey/context → freshness/confidence → primary action → secondary navigation." Required states: no journey, upcoming, travel day/onboard, disruption, completed/open refund, loading, empty, error. Allowed files: `src/app/page.tsx`, `src/app/home/**`, shared components only by explicit approval, matching tests.

**Diagnosed problems (`.impeccable/critique/...`):** Home "obscures the current priority" (visibility of system status, 2/4) and was found exposing "demo entry, PNR, onboard help, grievances, Tatkal, tourism, stays, scenic rail, emergency help, another search entry, and recent searches" — a portal, not a state-aware surface. Suggested fix direction: "Replace this with one dominant state card: current problem, active/upcoming journey, or plan-a-trip. Reveal services inside the active journey and move secondary enquiries behind clear destinations." Cognitive-load check: "Five of eight checks fail on Home/Plan: single focus, chunking, visual hierarchy, minimal choices, and progressive disclosure." Persona flag: "Jordan, first-timer: Home asks them to choose among too many institutional tasks before establishing their current journey state."

### Planning / Search (Plan surface)

**Brief (`BUILD/surfaces/plan.md`):** "search and compare journeys without losing entered data. Hierarchy: origin/destination/date → class/quota → freshness/results → one primary continuation." Allowed files: `src/app/plan/**`, `src/app/plan/results/**`, matching tests; shared primitives only. (Full advanced-date/ARP contract is covered in its own section below.)

**Diagnosed problems (`.impeccable/critique/...`):** "The core From/To/Date flow competes with return and multi-city tabs, six classes, four quotas, passenger count, popular corridors outside the fixture scope, rule prose, and a marketing image. Desktop leaves important canvas unused while the form remains a card stack." Recommended direction: "Remove cut-list trip types from the judge path, lead with route/date, progressively reveal class/quota, and use the desktop side area for contextual comparison or assistant guidance." A proposed progressive-disclosure sequence for a "2030-grade Plan experience": (1) Intent — where and when; (2) Traveller context — passengers and accessibility/family needs; (3) Preference — fastest, best confirmation chance, lowest total cost, overnight, accessible boarding; (4) Consequence preview — class/quota changes, refund implications, availability freshness; (5) Compare — recommended result first, alternatives visible, no restart. "`Popular Corridors` and `Transparent Fare Policy` are generic merchandising rather than decision support."

### Compare (search results)

**Brief (`BUILD/surfaces/compare.md`):** "make train choice legible. Hierarchy: route/date context → freshness → comparable TrainRows → one selected continuation." Required: departure/arrival, duration, class/quota, availability meaning, fare and freshness; selected/unselected, loading, no-result and error states. "Never imply a berth/platform guarantee." Allowed files: `src/app/plan/results/**`, relevant shared compare components and tests.

**Audit assessment:** Compare is called out as one of the three things "working" — "Compare translates railway codes into meaning and next action without hiding the code" — and scores well on visibility of system status and recognition rather than recall (`.impeccable/critique/...`).

### Journey Space

**Brief (`BUILD/surfaces/journey.md`):** "provide one truthful trip space from ticket through service and recovery. Hierarchy: ticket/PNR → route rail and next event → freshness/confidence → food/services/assistant actions." Required: upcoming/active/completed, delay, platform unknown, offline-readable ticket, open refund, food eligibility/cart, service request, loading/empty/stale/error. Allowed files: `src/app/journey/**`, `src/app/services/**`, journey components and tests.

**Audit assessment:** Journey Space is explicitly named as the strongest surface — "delay, platform uncertainty, route, ticket, food, and assistance share one truthful context" (`.impeccable/critique/...`).

### Navigation problems

**Fixed-control collision (P1, `.impeccable/critique/...`):** "At 390px, the Ask launcher and bottom navigation intrude on train-result and Journey timeline regions." Recommended fix: "Establish one mobile safe-area contract, reserve bottom-nav height in every scroll container, and dock or collapse the assistant without covering fare, availability, or actions." Persona flag: "Casey, distracted mobile traveller: fixed controls obscure results; key actions are not always protected in the thumb zone."

**Other navigation-adjacent findings:** "User control and freedom" scored 2/4 because "Search state survives, but fixed controls obstruct content and escape paths are uneven." "Several routes listed as cut are nevertheless visible, creating scope and story drift" (Minor Observations). "Simple Mode is buried and only increases text/buttons; it does not simplify the task flow" (Persona Red Flags, Sam).

---

## Missing service journeys

Two sources enumerate gaps; neither is a promise of what will be built, only a truthful inventory.

**From the design audit's "Missing Capabilities" (`.impeccable/critique/...`), "Needed for a credible real railway product":**
- Disruption centre for cancellation, diversion, reschedule, boarding-point changes, and recovery.
- Notification preferences and delivery states for charting, refunds, platforms, and disruptions.
- ERS download/share/calendar plus durable offline manage-ticket access.
- Chart/vacancy, fare, and train-schedule enquiry surfaces.
- Real account/authentication, saved passenger consent, and identity readiness.
- Passenger-level infant, concession, insurance, GST, and conditional validation coverage.
- Accessible safety and escalation flows, not only an emergency link.

The audit adds: "These are not all appropriate for the current contest deadline. The submission should protect Compare, Recovery, Journey Space, and assistant-to-native handoff before expanding breadth."

**From `BUILD/research/service-capability-map.md`, "Missing capabilities" (implementation-level, current prototype):**
- Service API routes/provider adapters for create, status, cancel, retry, assignment, SLA, escalation and audit history.
- Live train position, coach/berth validation, station platform, onboard staff dispatch, station vendor inventory and delivery confirmation.
- Real eligibility policy by train, class, coach, station, journey phase, berth and service hours.
- Provider-backed food ordering, menus, allergen data, tax/fee calculation, stock, refund and delivery-partner reconciliation.
- KYC/identity verification, consent, document handling, IRCTC account linking, DigiLocker/UIDAI integration and secure credential storage.
- Wallet funding, withdrawal, bank reconciliation, payment-provider webhooks, refunds and fraud/risk controls.
- Kiosk mode, station-device authentication, offline queueing, printer/receipt, accessibility hardware and operator handoff.
- Cross-device/session persistence and server-side idempotency; current keys are demo-local.

Both lists are consistent with `PRODUCT.md`'s "Capabilities and Constraints": "Support the routes and states in `BUILD/02_SPEC.md`; do not add cut-list surfaces," and with `GEMINI.md`'s instruction not to "scaffold a second frontend, duplicate a route, replace the shell, rewrite the whole application, or fork an existing state machine."

---

## Journey-phase-aware Services Concierge

Source: `BUILD/surfaces/services.md` ("approved planning brief... defines the intended service experience; it does not authorize a change to frozen domain contracts or application code without a scoped implementation task").

**Thesis:** "Yaatri is a **journey-phase-aware concierge**, not a generic grid of service icons or a directory of railway departments. The passenger chooses a need; the journey supplies the train, PNR, coach, berth, phase, and relevant stop automatically." Hierarchy: "current journey context and freshness → phase-relevant recommendation → active requests → requestable practical help → separate urgent safety path. Never open the surface with a tile grid."

**Routes:** `/services` (contextual entry — opens active journey's concierge or an honest no-active-journey state); `/journey/[id]/services` (canonical journey-bound concierge/tracking); `/journey/[id]/food` (separate food/catering commerce, linked only when eligibility is supported); `/journey/[id]` (Journey Space entry with next relevant food/services action). Wallet, identity/KYC, and station/kiosk mode are "contextual enablers elsewhere; never service categories or tiles." No general marketplace, new wallet/KYC route, kiosk flow, or unsupported-provider directory.

**Information architecture:** (1) journey context strip — train/phase, ticket/coach/berth when known, next eligible stop, freshness, simulated boundary; (2) now/next recommendation — at most one prominent, phase-relevant action; (3) active requests — each its own rail with state, meaning, approximate ETA only when known, context, next action; (4) practical help — grouped by need (hygiene/comfort, mobility/companion, arrival/boarding), secondary navigation not the initial screen; (5) emergency & safety — visually and behaviorally separate from commerce, "never a promotional card, price comparison, or ordinary tile category."

**Phase → eligibility table:**

| Phase | Relevant help | Eligibility rule |
|---|---|---|
| `PREPARING` | Wheelchair, elderly support, porter for boarding | Show only when catalog supports the boarding station/time; no platform/provider claim before known. |
| `AT_STATION` | Wheelchair, elderly support, porter, safety assistance | Attach meeting point only when known; otherwise state it is unconfirmed. |
| `ONBOARD` | Cleaning, toilet cleaning, water, linen/blanket/pillow, temperature, wheelchair/elderly help, medical, safety/security, supported food | Coach/berth confirmed or requestable context explicit; food requires confirmed ticket, upcoming eligible stop, supported outlet, valid cutoff, connection. |
| `ARRIVING` | Porter at arrival, wheelchair, elderly assistance, safety | Offer only before the last catalog-defined cutoff and only when destination support is supplied. |
| `COMPLETED` | Existing request history and linked refund/cancellation info | No new onboard services; explain no-further-action or route to existing record. |

**One reusable request sheet:** all non-food requests share one sheet and the shared service state machine. Auto-prefilled read-only context: journey ID, train/name, PNR when available, phase, passenger/coach/berth when available, boarding/destination, relevant stop/station when known — "never ask a passenger to re-enter this data and never fabricate a value that is absent." Passenger decision fields: need, optional note, requested time/stop when catalog exposes choices, explicit confirmation; sheet shows what will happen, free/paid/unknown pricing, cancellation condition, approximate ETA if supplied, and the simulated-data label before confirmation. **Lifecycle:** `REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED`, with `CANCELLED` only where the state machine allows; requests are idempotent (a repeat tap reopens the active request rather than duplicating).

**Emergency and safety boundary:** medical/security/women's-safety help sit in a distinct urgent area with "an obvious 'Get urgent help' path," not mixed with food, porter pricing, coupons, or routine comfort choices. "Never invent a phone number, responder, platform, or official agency relationship."

**Current implementation state (`BUILD/research/service-capability-map.md`):** a working deterministic, client-side service-request surface backed by one shared state machine (`src/domain/services/machine.ts`: `REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED`) and persisted Zustand state, with a 14-kind catalog (cleaning, toilet, water, linen, blanket, pillow, temperature, porter, wheelchair, elderly assistance, medical, security, women's safety, food) in `src/lib/demo-view-models.ts` `SERVICE_CATALOG`. "It does not currently have a service API, provider adapter, dispatch system, live availability feed, station-vendor integration, KYC integration, or kiosk integration." Service ETAs shown in `ServiceRequestGrid.tsx` are "hard-coded advisory values... not operational SLAs."

Allowed implementation targets for a future approved task: `src/app/services/**`, `src/app/journey/[id]/services/**`, `src/app/journey/[id]/food/**`, shared journey/service/assistant UI components, relevant tests, plus only additive, separately approved domain/model work. Do not fork `ServiceRequest`, `RailProgress`, status grammar, payment recovery, or ticket context (`BUILD/surfaces/services.md`).

---

## AI Journey Control vision

Source: `BUILD/surfaces/assistant.md` ("Approved planning brief for Rail Signal"; "Product horizon: 2030 interaction direction; the hackathon build remains a deterministic, independent prototype").

**Job and boundary:** the assistant is a "**Journey Control Layer**: a governed companion that carries a passenger's Journey Case across planning, ticket context, station, onboard, disruption, service and recovery moments... It conceptually redesigns a fragmented railway journey system; it does **not** replace, impersonate or claim a live integration with IRCTC or another operator. It is not an autonomous booking, payment, cancellation, refund, KYC, identity, safety or medical executor."

**Governed capability roles** (compact capability cards/chips within one surface, all reading the same Journey Case):

| Role | May do | Must not do |
| --- | --- | --- |
| Journey Planner | Explain itinerary choices, compare a proposed leg/return consequence, prepare a native comparison/action. | Invent inventory, fares, connection protection or live availability. |
| Context Keeper | Summarise ticket/PNR evidence, prior choices, policy constraints, case limitations. | Assert verified identity, provider data or a live booking change. |
| Disruption Guardian | Explain affected leg/transfer, show confidence and a reversible Plan B. | Auto-rebook, cancel, refund, notify emergency contacts, suppress uncertainty. |
| Station & Accessibility Guide | Prepare known platform/coach/berth/transfer/access context, open native help. | Claim a route/station is accessible when evidence is missing. |
| Onboard & Resolution Concierge | Determine whether a supported service may be relevant and prefill/open the correct request or recovery surface. | Turn urgent help into commerce, submit a protected request without native confirmation, promise fulfilment. |

**Journey Case (shared context object)** contains: case ID + "Simulated for prototype" label where appropriate; active journey, language, declared accessibility preferences; ticket/PNR reference with `source`, `updatedAt`, `confidence`, `limitations`; a multi-leg graph (legs, planned/observed times, transfer windows, dependencies, known coach/berth/station facts, linked return); attention state (normal, needs attention, disrupted, station handoff, onboard, recovery pending, completed); selected Plan B/draft and explicit confirmations; phase-aware service eligibility with emergency/safety kept separate from commerce. Every consequential fact is **Known**, **Uncertain**, **Unknown**, or **Simulated**.

**Surface anatomy — desktop (six fixed regions):** case header; now/attention strip; journey graph; capability row (five roles); contextual response cards; native action rail (closed-set buttons, e.g., "View ticket," "Compare options," "Open request sheet," "Contact support" — protected actions state confirmation happens in the native flow).

**Surface anatomy — mobile:** bottom sheet expanding launcher → compact "what matters now" → full case; active leg, disruption wording, and primary safe action stay in the first viewport; graph becomes stacked leg cards with an explicit transfer connector; always-visible close control with focus return.

**Disruption mode sequence:** (1) what changed and when observed; (2) which leg/transfer/return may be affected; (3) what the assistant knows/doesn't know and why; (4) a reversible Plan B with trade-off, or an honest "no safe option can be prepared yet"; (5) a native next step with explicit confirmation boundary. "The original itinerary and selected option remain inspectable in a small decision record. Never silently rewrite the case."

**Tool/action tiers:**

| Tier | Examples | Assistant behavior | Confirmation |
| --- | --- | --- | --- |
| 0 — explain | Status, policy, evidence, eligibility, route explanation | Read only; provenance and uncertainty included. | None. |
| 1 — prepare | Open ticket/detail, highlight leg, save reversible local draft, prefill request sheet | Closed native route/action only. | None (no external/irreversible effect). |
| 2 — propose | Supported non-emergency service request, selected recovery path | Full request scope, price/free label, cutoff, consequence, limitation shown in native UI. | Passenger explicitly confirms in native sheet. |
| 3 — protected | Payment, ticket change, cancellation, refund, KYC/identity, safety/medical escalation | Explain and hand off only; never executed in conversation. | Protected native flow owns consent/validation/confirmation/outcome. |

**Read-tool contract (baseline direction, current build permits deterministic/local values only):** `read_active_journey`, `read_ticket_pnr`, `read_booking_recovery`, `read_food_eligibility`, `read_service_capabilities`, `read_refund_timeline`, `read_railway_rule`. Each result carries `value`, `source` (`SIMULATED`, `PROVIDER`, or `USER`), `updatedAt`, `confidence` (`KNOWN`, `UNCERTAIN`, or `UNKNOWN`), and `limitations`. "A provider label cannot be displayed unless a future approved adapter supplies it." An action proposal must be typed with a closed target (`NATIVE_ROUTE` or `READ_ONLY_PANEL`), declare `requiresConfirmation`, and carry only the case/draft parameters the native flow needs — "never include a generated URL, raw tool name or authority the UI cannot enforce."

**Current implementation reality vs. this vision (`BUILD/research/assistant-capability-map.md`):** "The current assistant is a safe, deterministic journey explainer and router. The shipped UI does not call a model or the assistant API: `AssistantSheet` runs five local prepared-question matchers against `getDemoFrontendState`, always marks responses as fallback, and maps a closed intent kind to native links." `allowedTools` is explicitly empty. `POST /api/assistant` is a separate deterministic keyword-matching endpoint with no model/tool call. "There is no authentication, account session, PNR provider, live railway data, service dispatch, payment execution, or agentic tool loop." The audit separately flags that the sheet's "Online" badge "conflicts with the nearby 'No live model, no network call' statement" and should be read as simulated presence, not connectivity — this is addressed procedurally by the brand-migration brief's requirement to "Replace the green **Online** cue with a truthful, non-status-only local/simulated explanation" (`BUILD/surfaces/brand-migration.md`).

**Required implementation companions before any future assistant build task:** `BUILD/demo-case.md`, `BUILD/research/assistant-capability-map.md`, `BUILD/research/future-rail-agentic-ux.md`, `design/approved/IMPLEMENTATION_MAP.md`, `design/approved/assistant-journey-control-mobile.png` (reference composition only) (`BUILD/surfaces/assistant.md`). The approved brand migration must complete first, and "until an audio capability is separately approved, assistant input remains the existing deterministic prepared-question interaction and truthful fallback."

---

## Canonical two-leg Journey Case

Source: `BUILD/demo-case.md` ("approved synthetic demo ledger for Rail Signal references and future scoped implementation tasks"). Every value below is deterministic prototype data — "not a PNR record, timetable, booking, station map, provider response or operator integration."

**Case identity:** Journey Case `demo_case_mumbai_delhi_dehradun_01`; passenger `demo_passenger_meera_01` (fictional); ticket/PNR `demo_pnr_MDD_48271`; seat `CNF · coach D2 · berth 31`; travel preference Hindi/Hinglish, reduced-walking/step-free transfer preference; assistance preference luggage/porter help before boarding and at final arrival, no active medical/safety request; case source `SIMULATED` · `demo_disruption_transfer_v1`; freshness `updatedAt: demo_clock + 2 min`; confidence `UNCERTAIN` for transfer viability, `UNKNOWN` for platform/exit side/station route/staff availability.

**Journey graph:**
- Leg 1: `demo_train_mum_del_101` · Mumbai Central → New Delhi · planned arrival 10:10; observed delay **+38 min**; platform/arrival-side `UNKNOWN`.
- Transfer: New Delhi self-transfer · planned window 50 min → revised window **12 min** after the delay; walking duration, platform, lift/elevator route and connection protection are `UNCERTAIN` — "Do not call it protected or accessible."
- Leg 2: `demo_train_del_ddn_204` · New Delhi → Dehradun · planned departure 11:00; original plan unchanged; ticket/seat continuation `UNKNOWN` until a native comparison record says otherwise.
- Linked return: `demo_return_ddn_mum_01`; no selected outbound change exists, so return impact is "**Not assessed yet**" — never "unaffected" — and must never be modified silently.

**Attention and decision record:** attention state `DISRUPTED`; impact statement "Your Delhi transfer may be tight. The remaining transfer window is 12 minutes in this simulated case."; safe recommendation "Compare safe options" is a Tier 1 preparation action that opens native comparison/recovery context without changing either leg; decision record `original_plan: preserved`, `selected_plan: none`, `last_proposal: demo_plan_b_transfer_01`, `confirmation: none`; Plan B's availability/fare/inventory/ticket-change/protection/cancellation/return consequence are all `UNKNOWN` until a deterministic native flow supplies them.

**Phase-aware service eligibility for this case:** porter before Mumbai boarding — `ELIGIBLE` only in PREPARING, fee/meeting point `UNKNOWN`; transfer accessibility help in Delhi — `UNKNOWN` (no confirmed platform/route/lift/capability); food — `UNKNOWN` until a fixture supplies confirmed ticket/eligible stop/outlet/cutoff/connectivity; water/cleaning/comfort — not requestable until ONBOARD phase is established; porter at Dehradun arrival — `UNKNOWN` until destination capability/cutoff supplied; medical/security/women's safety — no active need or provider capability.

**Cross-surface handoffs:**
- **Home** shows one active Journey Case card (Mumbai → Delhi → Dehradun, Simulated, +38 min first leg, "transfer may be tight," 12-minute uncertain transfer) with one primary "Open journey control" action, which opens the selected case in Journey Control (not a new chat/journey), preserving case ID, source/freshness, CNF context, original itinerary and unknown values.
- **Journey Control** shows the two-leg graph, impact-first disruption card, evidence/limits, decision record and reversible Plan B; "Compare safe options" opens a closed native comparison/recovery view; "Get station help" opens only a configured native help/service view; no silent itinerary/return change, generated URL, live PNR/timetable claim, or assistant-executed protected action.
- **Services** shows the same case context/phase/freshness with at most one relevant recommendation (e.g., PREPARING-phase porter eligibility with unknown fee/meeting point), opening the reusable porter request sheet with read-only `demo_pnr_MDD_48271`, D2/31, Mumbai context; confirmation creates only a simulated local request.
- **Return handoff** opens return detail/review only when a native comparison route exists; "Not assessed yet" persists until a typed case update.

**Rendering invariants:** case label, source/freshness, and confidence/unknown labels travel with all consequence-bearing cards; times/IDs use tabular numerals; state never relies on colour alone; use only the original route-and-waypoint identity and assistant SVG glyph; "If a fixture cannot supply a canonical field, render `Unknown` or remove the unsupported action; do not fill with the sample value from a PNG."

---

## Advanced booking calendar and ARP rules

Source: `BUILD/surfaces/plan.md`, "Advanced-date contract (approved)."

**Rule statement:** "Date availability is a rule/contract, never a hard-coded 'two months' constant. The standard ARP is **60 days excluding the journey date**, effective 2024-11-01; opening-day booking is available **after 08:00 IST**. Some intercity day trains have shorter windows, and foreign tourist quota can differ." Sources cited: the IRCTC/Railway Board ARP circular (`ARP_Change_to_60_days.pdf`) and IRCTC terms and conditions.

**Required date-contract fields (exact six):** the date rule/domain response must expose `minJourneyDate`, `maxJourneyDate`, `opensAt`, `originDateBasis`, `ruleCode`, and `sourceUpdatedAt`.
- `originDateBasis` must state that opening-day eligibility is calculated from the **train's originating station**, not the passenger's boarding station.
- `ruleCode` identifies standard ARP, shorter intercity ARP, foreign-tourist/quota exception, or another explicit rule.
- `sourceUpdatedAt` is freshness metadata.

**UX requirements:** mobile uses a full-calendar bottom sheet; desktop uses a full-calendar popover; retain the quick 5-day strip for comparison; show an exact "Bookable through [date]" label; disable past and out-of-window dates with an inline reason (e.g., "Opens 08:00 IST on [date]" or "This train's ARP is shorter"); provide quick jumps — Today, Tomorrow, Next weekend, 30 days, and Opening day (60 days); show the origin-station date caveat beside the calendar; after train selection, re-run date eligibility and refine the calendar for train-specific/intercity or quota exceptions.

**Acceptance tests must prove:** standard max date is journey-date-minus/plus the 60-day excluding-journey rule (not a literal "two months" calculation); opening-day is disabled before 08:00 IST and enabled after; past/out-of-window dates expose inline reasons; quick jumps resolve; origin-station basis is visible; post-selection shorter-ARP/foreign-tourist rules refine available dates; contract fixtures assert all six fields above.

`BUILD/CURRENT.md` reaffirms: "Plan's advanced-date contract remains approved: use rule-derived ARP data (standard 60 days excluding journey date, opening after 08:00 IST, origin-station basis, explicit exceptions), never a 'two months' constant."

---

## Approved branding, logo, assistant character, colour palette and typography

Source: `DESIGN.md`, `design/approved/brand-pack.md`, `design/approved/generated-assets-provenance.md`, `public/images/MANIFEST.md`.

**Direction (DESIGN.md):** "Rail Signal is an independent railway-travel interface made from warm paper, railway-navy structure, a clear saffron action, and the functional line of a route. It takes warmth and contrast inspiration from the supplied Ditto reference without adopting its floral forms, universal pills, bright SaaS palette, serif display system, or marketing composition." Operating thesis: "a passenger should be able to see their state, understand it, take the next safe action, and carry context through a handoff without learning railway jargon. The route rail is functional evidence of progress, never ornament."

**Palette (non-negotiable, DESIGN.md):** navy `#17324D`, canvas `#F6F4EE`, white `#FFFFFF`, warm context `#FFF4E8`, saffron action `#FF9933`, interactive blue `#2F6BFF`, signal orange `#F26A2E`, sparse atmospheric green `#2F7D32`.

**Typography (DESIGN.md; PRODUCT.md):** Poppins for Latin; Noto Sans Devanagari for Hindi. "Product UI does not use a serif." Railway data always uses tabular numerals.

**Geometry and material (DESIGN.md):** 8px controls, 12px operational cards, 20px sheets; full pills only for compact chips/status labels; warm paper, white operational surfaces, hairline rules, small station-code typography, quiet route lines; "No floral blobs, glass, gradients, decorative shadows, or clip-art trains." Motion: 160–240ms for control feedback, 280–400ms only when a real state advances along a rail; reduced motion removes all non-essential movement.

**Tricolour boundary (DESIGN.md):** "Saffron is the primary action colour and green is sparse, non-operational atmosphere only. Do not compose saffron, white, and green as a flag, stripe, lockup, logo, or status system." Never use tricolour references in payment, availability, safety, emergency, assistant apparel, or any treatment implying IRCTC/Indian Railways affiliation. Operational state colours (e.g., a green "confirmed" marker) remain independent semantic state, "never because it is a national gesture," and every state still needs a code, plain-language meaning, next safe action, and non-colour shape.

**Logo/identity assets (`design/approved/brand-pack.md`):**

| Asset | ViewBox | Intended use |
|---|---:|---|
| `public/images/brand/yaatri-mark.svg` | 64×64 | Independent compact mark on light surfaces |
| `public/images/brand/yaatri-lockup-light.svg` | 240×64 | Header/footer lockup on canvas or white |
| `public/images/brand/yaatri-lockup-dark.svg` | 240×64 | Header/footer lockup on navy |
| `public/images/brand/yaatri-app-icon.svg` | 128×128 | App icon and square contexts |
| `public/images/brand/yaatri-route-pattern.svg` | 96×96 | Low-opacity non-operational background field |
| `public/images/assistant/yaatri-assistant-glyph.svg` | 24×24 | Assistant launcher/action icon |

The core mark is "an original forward route and waypoint, not an official railway symbol, wheel, emblem, flag, or institutional lockup" (DESIGN.md). Construction: at least 8-unit clear area around the 64-unit mark; light mark is navy `#17324D` + warm canvas `#F6F4EE` + saffron waypoint `#FF9933`; dark lockup substitutes white route/text for navy; assistant glyph inherits `currentColor` with saffron only at its waypoint. Never stretch/rotate/outline/shadow/gradient-fill the mark, replace the waypoint with a national emblem, add flag bands, or pair with institutional names/emblems/affiliation claims.

**Assistant character (`design/approved/generated-assets-provenance.md`; `public/images/MANIFEST.md`):** the small-scale production assistant mark is always `yaatri-assistant-glyph.svg`. A separate "approved limited raster character system" exists for larger empty/onboarding/helper moments only: `yaatri-guide-listening.webp`, `yaatri-guide-thinking.webp`, `yaatri-guide-guidance.webp`, `yaatri-guide-complete.webp` (each 320×320, optimized derivatives of a reviewed 1254×1254 master character sheet held under `design/approved/masters/assistant/`, not shipped directly). These rasters must never be used in urgent/safety surfaces, as status indicators, as a substitute for status text, or as proof of a live human agent, live model, provider, dispatch, or operational status.

**Legacy/deprecated assets — do not ship (`public/images/MANIFEST.md`):** `bhartiya-rail-mark.png`, `app_icon.png`, `iconography_system.png` (removed from `public/` after brand migration proved zero runtime references); `assistant_avatar.jpg`, `assistant_mascot_sheet.jpg`, `mascot_standing.jpg` (same — removed). `BUILD/surfaces/brand-migration.md` is the executed prerequisite brief that retired these paths across `src/app/page.tsx`, `src/app/layout.tsx`, `Footer.tsx`, `DesktopNav.tsx`, `AssistantSheet.tsx`, `public/manifest.json`, and `public/sw.js`.

**Other approved shipping imagery:** two Rail Signal editorial hero WebPs (`rail-signal-journey-desktop.webp` 1600×901, `rail-signal-journey-mobile.webp` 900×1125) depicting fictional, non-identifiable modern railway infrastructure with no official livery/signage/flag/emblem; berth schematics (1A/2A/3A/CC/EC/Sleeper SVGs) labeled "Explanatory schematic — actual coach layout varies," never used for real seat selection; 12 simulated food-menu WebPs (`public/images/MANIFEST.md`).

**Reference-only, non-shipping design artifacts:** the eight approved PNGs under `design/approved/` (`home-mobile-rail-signal.png`, `plan-mobile-rail-signal.png`, `plan-calendar-mobile-rail-signal.png`, `compare-desktop-rail-signal.png`, `services-mobile-rail-signal.png`, `porter-request-mobile-rail-signal.png`, `assistant-journey-control-mobile.png`) are composition contracts for structure/hierarchy only. Precedence per `design/approved/README.md` and `design/approved/IMPLEMENTATION_MAP.md`: product/domain/source truth > approved surface brief > `BUILD/03_DESIGN.md`/Rail Signal tokens > reference composition > generated text inside the PNG (lowest authority — "Never copy generated train names, timing, fares, statuses, availability, percentages, provider names, platform numbers, confidence, service ETAs or marketing copy without a current authoritative source. If a source is missing, render an explicit unknown/unavailable state.").

---

## Truth, safety and simulated-data boundaries

Consolidated from `PRODUCT.md`, `AGENTS.md`, `GEMINI.md`, `BUILD/demo-case.md`, `BUILD/surfaces/services.md`, `BUILD/surfaces/assistant.md`, `BUILD/research/assistant-capability-map.md`, `BUILD/research/service-capability-map.md`.

**Core truthfulness law (AGENTS.md):** "Unknown stays unknown. Never invent a platform number. Never render `PAYMENT_UNKNOWN` as a failure. Every time-sensitive value carries state, source, updated-at, and confidence where relevant." "State machines own transitions. UI may *request* a transition. UI may never assign a status string." "Correct data survives login, OTP, retry, payment failure, inventory loss. Never clear a form because one field failed." "Booking, payment, cancellation, food order and service request all take an idempotency key. A retry never creates a second ticket or charge."

**Assistant boundary (AGENTS.md):** "The assistant is not the application. It explains, reads, prefills, suggests, navigates. It never executes a purchase, cancellation, TDR, identity write or money movement. The demo must pass with `OPENAI_API_KEY=""`."

**Compliance (AGENTS.md; PRODUCT.md):** "The abstract train-and-track symbol is the only approved mark. Never use the भारतीय रेल / INDIAN RAILWAY lockup, Ashoka/government emblem, or any treatment implying affiliation. No 'IRCTC' used as our own service name. Independence disclaimer in every page footer. All ids `demo_`-prefixed. No real Aadhaar, PAN, passwords, OTPs or card numbers — including in fixtures." "Yaatri is an independent prototype and must never imply affiliation with Indian Railways or IRCTC" (PRODUCT.md).

**Never fabricate (PRODUCT.md):** "platform numbers, payment outcomes, availability, or confidence."

**Assistant-specific unsafe-to-claim statements (`BUILD/research/assistant-capability-map.md`):** "I checked the live train," live GPS/platform, live PNR, real ticket, current stock, onboard cafe, vendor availability, staff dispatch; "Your Aadhaar/DigiLocker/IRCTC account is verified or linked"; "Payment succeeded/failed," refund credited, wallet money moved, bank reconciliation completed unless the typed state explicitly says simulated; "I ordered food," "sent a porter/doctor/security officer," filed Rail Madad/grievance, cancelled a ticket, filed TDR, changed passenger identity; acting on an arbitrary user-supplied journey/draft ID without session reconciliation; treating "Online" as live model connectivity, or presenting deterministic fallback as an AI provider response.

**Services-specific unsafe-to-claim statements (`BUILD/research/service-capability-map.md`):** "A porter/cleaner/doctor/security officer has been dispatched" (only a local `REQUESTED` state exists); "Food is available on this train," "onboard cafe," "cafe car," "restaurant car," or "delivery is guaranteed" (only fixed station outlets/simulated orders exist); "A meal will arrive at your berth" (delivery is at an eligible station stop, not the berth); "KYC verified," "Aadhaar/UIDAI verified," "DigiLocker synced," "IRCTC linked," or "Tatkal clearance" (account labels are not provider-backed); "Wallet balance is real," "instant refund," "bank reconciliation complete," "payment succeeded," or "money was credited"; "139/Rail Madad/government system notified"; any exact live platform, service SLA, stock level, vendor rating, or emergency response time.

**Journey Case truth states (`BUILD/demo-case.md`; `BUILD/surfaces/assistant.md`):** every consequential fact is **Known**, **Uncertain**, **Unknown**, or **Simulated**; unknown is a valid, non-inferred answer. Data source labels are `SIMULATED`, `PROVIDER`, or `USER`; confidence is `KNOWN`, `UNCERTAIN`, or `UNKNOWN`; every result also carries `limitations`. A `PROVIDER` label "cannot be displayed unless a future approved adapter supplies it" (`BUILD/surfaces/assistant.md`).

**Simulated-data label requirement (`BUILD/surfaces/services.md`):** "All service providers, availability, timing, prices, payments, requests, and outcomes are simulated unless the current capability record says otherwise. Show freshness where a time-sensitive value is visible. Unknown remains unknown. No real government, railway, payment, identity, or emergency endpoint is called."

**Emergency/safety separation (`BUILD/surfaces/services.md`):** medical, security, and women's-safety help must stay "visually and behaviorally separate from commerce and routine requests," and the UI "must never claim emergency dispatch, diagnosis, or official response that the demo cannot substantiate."

---

## Incremental implementation rule

**Baseline principle (`GEMINI.md`):** "The existing application is the baseline. Build on it incrementally. Do not scaffold a second frontend, duplicate a route, replace the shell, rewrite the whole application, or fork an existing state machine. Before modifying UI, identify one approved surface brief and propose the exact file set. Stop if the brief is missing, contradictory, or asks for scope outside its boundary. Preserve existing behavior, entered data, deterministic scenarios, tests, and contracts. Do not invent live railway data, payment outcomes, platform numbers, or affiliations."

**Reading order before any change (`GEMINI.md`):** direct user request → this file and `.agents/rules/00-authority.md` → `BUILD/CURRENT.md` → `PRODUCT.md`/`DESIGN.md` → `BUILD/03_DESIGN.md` → exactly one approved brief in `BUILD/surfaces/` → `BUILD/04_ENGINEERING.md`, current Next.js documentation, then target source/tests.

**Scope law (AGENTS.md):** "Do not redesign the product while implementing it. Do not add surfaces. The cut list in `BUILD/05_BUILD_PLAN.md` is a rule. If you think the spec is wrong, say so and stop — do not fix it silently." "Shared primitives only. No page-specific colours, arbitrary radii, one-off status widgets, locally invented domain types, or a second `TrainRow`."

**Current sequencing (`BUILD/CURRENT.md`):** "The first implementation task, after explicit user approval, is the narrow in-place baseline repair in `BUILD/surfaces/brand-migration.md`. Complete and verify it before implementing Plan, Services or Journey Control so deprecated marks, assistant imagery and false live-presence cues cannot carry into new work." After that prerequisite: "approved planning briefs include Plan/calendar, Services, and the Journey Control assistant," each used "with its named research companion, `BUILD/demo-case.md` where relevant, and the approved PNG reference, then `/build-surface` and `/verify-surface`, only after the user selects a scoped implementation task. This documentation-and-asset phase does not authorize `src/**` changes."

**Model routing (AGENTS.md):** Orchestrator (Opus) — decomposition, architecture, domain contracts, state machines, the four signature surfaces, review gates, release calls; Builder (Sonnet) — all feature implementation (components, routes, screens, integrations); Mechanical + writing (Haiku) — fixtures, seed data, copy strings, i18n files, renames, find-replace, SVG transforms, manifests, doc formatting. Tasks in `BUILD/05_BUILD_PLAN.md` are tagged `O`/`S`/`H`; follow the tags, and "if a task is ambiguous, stop and ask for a bounded brief or direction."

**Historical-material rule (all authority docs agree):** never load `_archive/`, superseded prompts, session handoffs, generated critiques, or old brand sheets as instructions unless the user explicitly requests historical research (`GEMINI.md`; AGENTS.md; CLAUDE.md).

---

## Accessibility and responsive requirements

**Product-level accessibility commitment (PRODUCT.md):** "The complete journey must work at 360px, with keyboard navigation, visible focus, semantic controls, screen-reader labels, live announcements for async state, 44×44 minimum touch targets, reduced-motion support, 200% zoom, no colour-only status, and layouts that tolerate Hindi text at 30% greater length."

**Mobile-first law (AGENTS.md):** "The core journey works at **360px**. Check 360 and 390 after every surface, not on the last day."

**Required evidence before any completion claim (`GEMINI.md`; `BUILD/CURRENT.md`):** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `git diff --check`, plus 360×800, 390×844, and desktop viewport checks. "Report failures and warnings honestly" (`GEMINI.md`).

**Per-surface responsive/a11y requirements** (from each brief):
- Home (`BUILD/surfaces/home.md`): 360×800, 390×844, desktop; no horizontal scroll; 44px targets; keyboard/focus; Hindi expansion; no colour-only status.
- Plan (`BUILD/surfaces/plan.md`): 360×800, 390×844, desktop; 44px targets, focus, Hindi expansion, colour-independent statuses, no overflow.
- Compare (`BUILD/surfaces/compare.md`): 360×800, 390×844, desktop; keyboard/focus and Hindi expansion.
- Journey (`BUILD/surfaces/journey.md`): 360×800, 390×844, desktop; offline notice, keyboard/focus, 44px targets, Hindi expansion.
- Services (`BUILD/surfaces/services.md`): 360px stacks journey context → recommendation → urgent path → active requests in that order, with category scroll contained (never page-level horizontal scroll); desktop keeps one journey-context column plus a companion active-request/urgent-support column, not a dense marketplace grid; semantic headings/landmarks/lists/buttons/dialogs; request sheet has labelled title, focus management, Escape/close, keyboard order, announced lifecycle changes; every control ≥44×44; focus visible; status always text+shape; `prefers-reduced-motion` disables non-essential rail transition animation; Hindi/Hinglish parity designed for ≥30% expansion; fares/cutoffs/PNRs/ETA stay tabular and never colour-only.
- Assistant (`BUILD/surfaces/assistant.md`): all controls/graph nodes/card expanders/native handoffs keyboard reachable with visible focus; labelled dialog/bottom-sheet relationship with reliable focus return; no colour-only encoding of case/disruption/urgency/eligibility/confidence — use text, icon/shape, position; live updates announced concisely without interrupting active reading; Hindi/Hinglish plain and respectful, preserving train numbers/times/amounts/confirmation wording exactly, "never make fluency look like data confidence"; screen-reader output leads with change/impact, then confidence, then action; touch targets meet mobile guidance; cards legible at 360px; mobile keeps active leg/disruption wording/primary safe action in first viewport with no horizontal-only gesture dependency for the graph.

**Visual QA checklist for approved PNG references (`design/approved/IMPLEMENTATION_MAP.md`):** verify target viewport plus 360×800/390×844/desktop; no page-level horizontal scroll (contained chip/category overflow only); replace generated text with real values, showing unknown/stale/unavailable/simulated labels where required; one primary action per decision area; keyboard order, visible focus, labelled dialogs, Escape/close, 44×44px targets; Hindi/Hinglish expansion ≥30% without breaking layout, tabular numerals for times/fares/PNRs; status meaning as text+shape never colour alone, urgent safety visually distinct; reduced motion removes non-essential rail animation; no institutional mark/government emblem/flag-like composition/unsupported cafe-provider claim/watermark; run the full command suite and report evidence, not pixel-parity claims.

---

## Current implementation defects

Source: `.impeccable/critique/2026-08-24T18-39-17Z__src-app.md` (dated 2026-08-24). These are the audit's concrete, as-found defects; several may already be resolved by the subsequently-written `BUILD/surfaces/brand-migration.md` prerequisite brief — verify current source state before treating any item below as still open.

**P0 — Brand and compliance fracture:** "Home visibly says `Bhartiya Rail AI` while the shell, footer, and current brief say Yaatri. This damages trust and risks implying institutional affiliation." Fix direction: "Remove all archived identity, alt text, and claims; use one approved Yaatri mark, name, and voice everywhere."

**P1 — Home is a portal instead of a journey-aware operating surface:** see "Home" problems above.

**P1 — Planning lacks ruthless hierarchy:** see "Planning / Search" problems above.

**P1 — Mobile fixed controls cover decision content:** see "Navigation problems" above.

**P1 — The assistant overpromises:** "The sheet says `Online` and `Ask me anything in English or Hinglish`, but offers no input and only five prepared chips while also admitting there is no live model." Fix direction: "Either rename it `Yaatri Quick Help` and promise only common questions, or add constrained free text with transparent deterministic fallback. Preserve the excellent native-action handoff and add a next action for every dead end."

**Minor observations (as-found code defects):**
- `CircleUserRound` is imported but unused in `DesktopNav`.
- Raw `<img>` usage generates six lint warnings.
- "Static detector results are clean, but its scope does not capture information architecture or browser overlap."
- "Several routes listed as cut are nevertheless visible, creating scope and story drift."
- "The strongest recovery path is not immediately reachable from a cold judge session."

**Persona-level defects:**
- Jordan (first-timer): Home requires choosing among too many institutional tasks before establishing journey state; Tatkal/quota explanations still assume prior knowledge.
- Casey (distracted mobile traveller): fixed controls obscure results; key actions not always protected in the thumb zone; the experience does not yet reduce itself when urgency rises.
- Sam (accessibility-dependent traveller): Simple Mode is buried and only increases text/buttons rather than simplifying the task flow; low-contrast microcopy, long card stacks, incomplete live-state evidence remain concerns.

**Cognitive-load defect:** "Five of eight checks fail on Home/Plan: single focus, chunking, visual hierarchy, minimal choices, and progressive disclosure."

---

## Acceptance and verification checklist

Consolidated required evidence across authority documents. Treat this as the minimum bar for any implementation task; individual surface briefs may add surface-specific checks (see their acceptance sections above/in their own files).

**Universal command suite (AGENTS.md; `GEMINI.md`; `BUILD/CURRENT.md`; all surface briefs):**
- [ ] `npm run typecheck`
- [ ] `npm run lint`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `git diff --check`

**Universal viewport/a11y checks:**
- [ ] 360×800 review, no horizontal scroll, 44×44 minimum targets.
- [ ] 390×844 review.
- [ ] Desktop review.
- [ ] Keyboard navigation and visible focus.
- [ ] Hindi/Hinglish expansion (design for ≥30% longer text) without layout breakage.
- [ ] No colour-only status; every state has code/name, text meaning, and shape.
- [ ] `prefers-reduced-motion` disables non-essential rail/transition animation.

**Universal truthfulness/definition-of-done gates (AGENTS.md, "Definition of done"):** a task is complete only when "happy path works · the error/recovery path works · it works at 360px · keyboard and a11y smoke passes · deterministic reset reproduces it." "Tick the box in `BUILD/05_BUILD_PLAN.md` only when its Test line actually passed."

**Brand-migration-specific acceptance (`BUILD/surfaces/brand-migration.md`)** — the completed prerequisite before Plan/Services/Assistant work:
- [ ] Targeted tests cover updated shell/assistant asset paths, assistant open/close behavior, five prepared questions, deterministic fallback, and no payment/cancellation/money action.
- [ ] Targeted source scan has no old-brand/old-avatar paths in the listed files, and no visible `Online`, microphone, or audio claim in `AssistantSheet`.
- [ ] PWA metadata and service-worker cache reference the approved app icon; fresh offline/dev inspection retains no old mark after cache-version bump.
- [ ] Desktop/390×844/360×800 inspection confirms crisp marks, legible small-scale SVG glyph, correct focus behavior, no layout shift/overflow.

**Services-specific acceptance (`BUILD/surfaces/services.md`):**
- [ ] One phase-aware concierge, not an initial icon grid; practical, commercial, urgent-safety paths stay distinct.
- [ ] Every request attaches only available journey context, is idempotent, follows the shared lifecycle rail.
- [ ] Food/catering/café appears only with confirmed ticket, eligible stop/outlet, valid cutoff, connectivity.
- [ ] Price/free/cancellation/refund language comes only from supported data; unknown stated explicitly.
- [ ] Wallet/KYC/kiosk remain contextual enablers, never services.
- [ ] No-journey, unavailable, seat-missing, cutoff, duplicate, failure, offline, and completed states are truthful and recoverable.
- [ ] Assistant opens native UI only; never completes money/identity/cancellation/urgent action without native confirmation.

**Assistant-specific acceptance (`BUILD/surfaces/assistant.md`):**
- [ ] One visible assistant surface inspects a Journey Case and graphs legs/role boundaries without separate bot personas.
- [ ] Every consequential response shows source/freshness/confidence/limitation or plainly says it cannot be verified.
- [ ] Disruption mode leads with impact, preserves original plan plus decision history, never silently changes an itinerary.
- [ ] Station handoff/service cards show only case-supported context; safety/medical stays separate from commerce.
- [ ] Tier 0–1 remain safe/closed; Tier 2 requires native explicit confirmation; Tier 3 cannot complete via assistant text.
- [ ] Empty, unknown, stale, unavailable, error, declined-confirmation, and offline states have a useful recovery path.
- [ ] Mobile supports 360px with no horizontal-only critical information; desktop preserves the underlying native task.
- [ ] Tests assert session/case isolation, closed tool/route allowlists, no arbitrary URL/tool execution, no high-consequence assistant write, and simulated-data labeling.

**Plan/date-contract-specific acceptance (`BUILD/surfaces/plan.md`):**
- [ ] Standard max date proven as journey-date-minus/plus 60-day excluding-journey rule, not a literal "two months."
- [ ] Opening-day disabled before 08:00 IST, enabled after.
- [ ] Past/out-of-window dates expose inline reasons.
- [ ] Quick jumps resolve correctly.
- [ ] Origin-station basis is visible.
- [ ] Post-selection shorter-ARP/foreign-tourist rules refine available dates.
- [ ] Contract fixtures assert all six required fields (`minJourneyDate`, `maxJourneyDate`, `opensAt`, `originDateBasis`, `ruleCode`, `sourceUpdatedAt`).
