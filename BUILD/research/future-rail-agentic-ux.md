# Future rail agentic UX — evidence and product thesis

**Status:** Approved research direction for the Rail Signal prototype
**Scope:** Capability and interaction patterns, not visual imitation or a claim of operator integration.

## Thesis: an independent Journey Control Layer

Yaatri should conceptually redesign the fragmented railway journey around a **Journey Case**: a passenger-owned, evidence-bearing view of a trip that carries ticket context, legs, time windows, support needs, decisions and recovery options across planning, booking, station, onboard and return moments. It is an independent companion layer that can sit beside operator systems; it does not replace, impersonate or claim a live connection to IRCTC or another operator.

The assistant is not a generic chatbot or autonomous booking agent. It is a governed control layer that helps a passenger understand what changed, what is known, which action is safe, and when a native screen must obtain confirmation.

## Evidence and applicable patterns

| Capability pattern | Official or primary evidence | Yaatri implication |
| --- | --- | --- |
| A ticket can stay useful after purchase. | [JR Central SmartEX](https://global.jr-central.co.jp/en/onlinebooking/contents/shinkansen/) supports QR ticketing, mobile changes and defined cancellation conditions. [China's official visitor guidance](https://english.www.gov.cn/2025special/bizexpatsinchina2025) describes 12306 booking, changes/refunds, ID verification and ID-based boarding. | Treat booking as the beginning of a Journey Case. Keep ticket/PNR evidence, policy constraints and limitations attached to the trip. |
| A companion reduces station uncertainty with precise local context. | [SBB Mobile](https://www.sbb.ch/en/travel-information/apps/sbb-mobile.html) combines trip planning, tickets and notifications; its [preview](https://www.sbb.ch/content/internet/sbb/en/support/produkte-services/apps/sbb-mobile-sbb-preview/sbb-mobile-app.html) describes platform, train-formation and walking information. [SBB Inclusive](https://www.sbb.ch/en/travel-information/apps/sbb-inclusive.html) exposes coach, next-stop, exit-side and assistance context. | Make platform, coach/berth, transfer walk, accessible route and station assistance contextual cards. Show only facts the case knows. |
| Disruption support needs scoped alerts and alternatives. | [National Rail alerts](https://www.nationalrail.co.uk/help-and-assistance/how-to-set-up-alerts-and-notifications/) support journey-specific notifications; its [Journey Planner guidance](https://www.nationalrail.co.uk/help-and-assistance/how-to-use-the-journey-planner/) includes direct, connection, return, via and avoid choices. | Lead with impact: affected leg, transfer consequence, confidence and safe next action; preserve the original plan and decision record. |
| Accessibility is a route constraint, not an afterthought. | [Transport for NSW](https://transportnsw.info/travel-info/using-public-transport/accessible-travel/planning-accessible-trip) provides accessible planning and facility-outage information. [Amtrak accessibility](https://www.amtrak.com/station-accessibility) documents wheelchair/staff assistance and support channels. | Validate each leg/transfer against declared needs. Missing evidence must remain unknown; do not infer accessibility. |
| Assistance can begin with the next instruction. | [Metlink](https://www.metlink.org.nz/planning-tools/metlink-app) foregrounds the next instruction, alerts, stop details and walking distance. | The default answer is “what matters now,” not a dashboard of every possible service. |
| A trip can span modes without becoming a marketplace. | Dubai RTA's [S'hail service](https://rta.ae/wps/portal/rta/ae/home/rta-services/service-details?serviceId=209) describes multimodal planning, saved journeys and real-time updates. | Model first/last-mile or station handoff context while keeping the primary object a railway journey and labeling simulated data. |
| Human-AI trust needs boundaries and recovery. | Microsoft's [Human-AI Interaction Guidelines](https://www.microsoft.com/en-us/research/project/guidelines-for-human-ai-interaction/) cover expectations, correction and graceful failure. Google's PAIR [explainability guidance](https://pair.withgoogle.com/guidebook-v2/chapter/explainability-trust/) recommends calibrated evidence and uncertainty. NIST's [AI RMF](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf) emphasizes validity, reliability, safety, transparency and human oversight. | Every decision-relevant answer exposes provenance, freshness, confidence and limitation. Native confirmations govern protected action. |

These references inform capability and interaction, never visual imitation, partnership claims or data claims.

## Journey Case model

A Journey Case is the portable context object for an outbound trip and, when relevant, its return. It includes:

- synthetic case ID, passenger-selected language and declared accessibility preferences;
- ticket/PNR reference only where present, plus source, freshness, confidence and limitations;
- a multi-leg graph: planned/observed times, transfer windows, dependencies, known coach/berth/station facts and return linkage;
- attention state: normal, needs attention, disrupted, station handoff, onboard, recovery pending or complete;
- decision record: suggestions shown, passenger choice and explicit confirmations; and
- phase-aware service eligibility and help context, with emergency/safety separate from commerce.

**Known**, **Uncertain**, **Unknown** and **Simulated** are first-class states. A recommendation carries its basis; a missing input asks for verification rather than becoming invented certainty.

## Proposed interaction model

One assistant surface exposes five visible, governed roles sharing the same Journey Case:

1. **Journey Planner** — compares legs, transfers and return implications.
2. **Context Keeper** — maintains ticket/PNR evidence, policies, decisions and preferences.
3. **Disruption Guardian** — explains impact, prepares reversible alternatives and preserves the original plan.
4. **Station & Accessibility Guide** — prepares boarding/transfer handoff with only known wayfinding and support context.
5. **Onboard & Resolution Concierge** — finds supported food or assistance paths and opens the correct native request or recovery flow.

The assistant returns compact cards—what changed, why it matters, what is known, the next safe action, and the source—rather than long chat prose. Cards open native journey, service, payment, cancellation, refund or help screens; chat does not substitute for those workflows.

| Tier | Examples | Control |
| --- | --- | --- |
| 0 — explain | Status, policy, evidence, eligibility | Read-only response with source/freshness and uncertainty. |
| 1 — prepare | Open native route, highlight leg, save reversible draft, prefill request | Closed allowlist; no irreversible effect. |
| 2 — propose | Supported non-emergency service request, recovery choice | Passenger reviews scope, price/free label, cutoff and consequence, then explicitly confirms in native UI. |
| 3 — protected | Payment, cancellation, refund, KYC/identity, ticket change, safety/medical escalation | Explain and hand off only. Protected native UI owns consent, validation and confirmation. |

For the hackathon, all tool results are deterministic mock/synthetic data. There is no live timetable, PNR, payment, KYC, railway-provider or emergency integration.

## Differentiating concepts

1. **Journey Case, not a chat transcript** — answers are scoped to an inspectable trip object.
2. **Transfer Confidence Envelope** — scheduled buffer, known risk, access constraint and uncertainty for each transfer.
3. **Disruption Flight Recorder** — what changed, when, why an option was suggested and what the passenger chose.
4. **Plan B before panic** — impact and reversible option before an action request.
5. **Boarding Handoff Card** — ticket evidence, known platform/coach/berth, access need, time-to-leave and offline availability.
6. **Return as linked promise** — make outbound-change implications for a return visible.
7. **Accessibility as journey validator** — assess legs and transfers against stated needs and expose unknowns.
8. **Services find the passenger** — phase/eligibility-driven requests, not an icon-grid marketplace.
9. **Proof-carrying recommendations** — source, freshness, confidence and limitations travel with consequential advice.
10. **Permissioned roles, one surface** — explain, prepare and hand off while native confirmation governs protected action.

## Prototype and future-contract guardrails

The current assistant is a deterministic local router. Future work should extend the capability-map contract with a versioned `JourneyCase`, read-only results containing `source`, `updatedAt`, `confidence` and `limitations`, plus closed action proposals containing `requiresConfirmation`. Conversation text must not choose arbitrary tools, URLs or writes.

Provider work requires authority, explicit source, session and consent checks, audit logs, stale-data behavior and per-action confirmation. Until then, facts that may otherwise imply a real operator connection must visibly say **Simulated for prototype**.

## Source notes

The linked materials are official operator, transport authority, research or standards sources consulted on 25 August 2026. They are evidence for capability patterns only; Yaatri neither copies their visual systems nor claims their data or partnership.
