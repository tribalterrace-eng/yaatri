# Complete Yaatri Frontend Implementation Plan

> **Historical execution checklist.** The unchecked boxes below preserve the original red/green task script; they are not the current completion tracker. Current verified evidence is in `BUILD/CONSOLIDATED_UIUX_REDESIGN_HANDOFF_2026-08-25.md` and `BUILD/05_BUILD_PLAN.md`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build every approved Yaatri surface as a responsive, accessible, deterministic, fully clickable frontend before connecting additional backend behavior.

**Architecture:** Pages consume typed presentation models derived from the existing scenario/session state. Shared UI and rail primitives carry the visual grammar; route components own local interaction. Existing search/quote APIs remain unchanged, while new surfaces use deterministic local adapters until visual approval freezes their contracts.

**Tech Stack:** Next.js App Router, React, TypeScript strict, Tailwind v4 tokens, Zustand, Vitest, Testing Library.

**Spec:** `BUILD/02_SPEC.md`, `BUILD/03_DESIGN.md`, `PRODUCT.md`

## Global Constraints

- Product name: **Yaatri**. Mark: `/images/brand/bhartiya-rail-mark.png` only.
- Frontend-first: no new API routes, network writes, authentication, real payments, or railway integrations.
- Preserve existing station/search/quote APIs and contracts.
- Build only `BUILD/02_SPEC.md` routes; no cut-list surfaces.
- `src/app/%5F_demo` intentionally maps to public `/__demo`; do not rename it to private `__demo`.
- Reuse shared UI, rail, icon, shell, token, and fixture modules. No raw hex, duplicate status widgets, or arbitrary design tokens.
- Operational states always show name/code, meaning, safe next action, and freshness when time-sensitive.
- Unknown stays unknown. `PAYMENT_UNKNOWN` is never “failed”; platforms are never invented.
- Preserve user-entered data through validation, navigation, retry, uncertainty, and inventory loss.
- Work at 360×800 and 390×844 with 44px targets, focus visibility, semantic controls, no colour-only meaning, and Hindi expansion tolerance.
- Use approved `public/images/` assets. Never ship source sheets, institutional lockups, or government emblems.

---

### Task 1: Frontend view models and shared journey cards

**Files:**
- Create: `src/lib/demo-view-models.ts`
- Create: `src/components/journey/JourneySummaryCard.tsx`
- Create: `src/components/journey/TicketCard.tsx`
- Create: `src/components/journey/ServiceRequestCard.tsx`
- Create: `src/components/journey/index.ts`
- Modify: `src/store/session.ts`
- Test: `tests/unit/demo-view-models.test.ts`

**Interfaces:**
- Consumes: `DemoSession`, scenarios, domain types, `RailProgress`, `StatusExplained`, `Freshness`.
- Produces: `getDemoFrontendState(session): DemoFrontendState`, reusable cards, and persisted draft/passenger/cart/service/assistant state actions.

- [ ] Write failing tests proving the delayed scenario keeps platform `null` and payment uncertainty is never named failed:

```ts
expect(getDemoFrontendState(freshSession('train_delayed_platform_unconfirmed')).activeJourney.platform.value).toBeNull();
expect(JSON.stringify(getDemoFrontendState(freshSession('payment_unknown_reconciled_confirmed')).payment)).not.toMatch(/failed/i);
```

- [ ] Run `npm test -- tests/unit/demo-view-models.test.ts`; expect missing-module failure.
- [ ] Implement deterministic typed models derived from scenario/session clock; add only additive persisted store actions.
- [ ] Build shared journey, offline-readable ticket, and service-request cards from existing primitives.
- [ ] Run focused tests, `npm run lint`, and `npm run typecheck`; expect clean output.

### Task 2: Booking spine

**Files:**
- Create: `src/app/book/[draftId]/passengers/page.tsx`
- Create: `src/app/book/[draftId]/passengers/PassengersForm.tsx`
- Create: `src/app/book/[draftId]/review/page.tsx`
- Create: `src/app/book/[draftId]/pay/page.tsx`
- Create: `src/app/book/[draftId]/pay/PaymentForm.tsx`
- Modify: `src/app/train/[trainId]/TrainDetail.tsx`
- Test: `tests/unit/booking-screens.test.tsx`

**Interfaces:**
- Consumes: Task 1 models/store actions.
- Produces: `Train detail → Passengers → Review → Pay` clickable flow with preserved data and deterministic confirmation/recovery routing.

- [ ] Write a failing test that enters a valid name, submits with an invalid mobile number, and asserts the name survives while the field error is announced.
- [ ] Run the focused test; expect missing-route/component failure.
- [ ] Implement saved passenger selection, add/edit, berth preference, boarding point, contact validation, and one primary action.
- [ ] Implement review with editable journey/passenger/contact sections, fare breakdown, cancellation rule, quote-expired and unavailable states.
- [ ] Implement simulated method selection, processing, idempotency reference, success, ordinary failure, inventory loss, and unknown-payment routing without a second Pay action.
- [ ] Wire Train Detail to the draft route; run focused tests, lint, and typecheck.

### Task 3: Payment recovery and Tatkal

**Files:**
- Create: `src/app/book/[draftId]/recovery/page.tsx`
- Create: `src/app/book/[draftId]/recovery/RecoveryPanel.tsx`
- Create: `src/app/tatkal/page.tsx`
- Create: `src/app/tatkal/TatkalReady.tsx`
- Test: `tests/unit/recovery-tatkal.test.tsx`

**Interfaces:**
- Consumes: Tasks 1–2 payment, passenger, and search state.
- Produces: both reconciliation outcomes and Tatkal readiness/inventory-loss recovery.

- [ ] Write a failing test asserting “Do not pay again”, transaction reference, preserved-data summary, reconciliation rail, a Check status button, and no Pay button.
- [ ] Run the focused test; expect missing-component failure.
- [ ] Implement recovery in the spec order with `CONFIRMED` and `REFUND_PENDING` outcomes reachable through scenarios.
- [ ] Implement Tatkal countdown, readiness checklist, no-guarantee/refund copy, window-open, inventory-lost, and booked states; never change quota silently.
- [ ] Run focused tests, lint, and typecheck.

### Task 4: Ticket, Journey Space, food, and services

**Files:**
- Replace: `src/app/journey/page.tsx`
- Create: `src/app/journey/[id]/page.tsx`
- Create: `src/app/journey/[id]/JourneySpace.tsx`
- Create: `src/app/journey/[id]/food/page.tsx`
- Create: `src/app/journey/[id]/food/FoodOrdering.tsx`
- Create: `src/app/journey/[id]/services/page.tsx`
- Create: `src/app/journey/[id]/services/ServiceRequestGrid.tsx`
- Replace: `src/app/services/page.tsx`
- Test: `tests/unit/journey-services.test.tsx`

**Interfaces:**
- Consumes: Task 1 cards, food fixtures, icons, phase/scenario state, rail primitives.
- Produces: Trips, Journey Space, food ordering, service requests, and contextual top-level Services.

- [ ] Write failing tests proving offline state still shows PNR/ticket, hides fabricated platform data, and food is prefilled with coach, berth, and eligible stop.
- [ ] Run the focused test; expect missing-route/component failure.
- [ ] Build Upcoming/Active/Completed trip cards; keep open refunds visible after completion.
- [ ] Build phase-aware Journey Space with ticket, route rail, delay, next station, platform confidence, freshness, offline notice, and food/service/assistant entry.
- [ ] Build Food with all 12 approved WebPs, eligible stop/cutoff states, cart, simulated confirmation, and `RailProgress` order timeline.
- [ ] Build one shared request flow for cleaning, water, linen, temperature, porter, wheelchair, elderly, medical, and security with journey context attached automatically.
- [ ] Run focused tests, lint, and typecheck.

### Task 5: Cancellation and refund

**Files:**
- Create: `src/app/journey/[id]/cancel/page.tsx`
- Create: `src/app/journey/[id]/cancel/CancellationForm.tsx`
- Create: `src/app/journey/[id]/refund/page.tsx`
- Create: `src/app/journey/[id]/refund/RefundTimeline.tsx`
- Test: `tests/unit/cancel-refund.test.tsx`

**Interfaces:**
- Consumes: Task 1 ticket/refund state.
- Produces: full/per-passenger cancellation preview and a four-step refund rail.

- [ ] Write a failing test proving refund amount/rule appear before confirmation and unselected passengers retain their ticket status.
- [ ] Run the focused test; expect missing-component failure.
- [ ] Implement full/per-passenger selection, estimate, rule, modified-ticket summary, and one confirmation action.
- [ ] Implement `Requested → Approved → Bank processing → Refunded` using `RailProgress`, amount, masked destination, expected date, escalation action, and freshness.
- [ ] Run focused tests, lint, and typecheck.

### Task 6: Assistant, Account, Trust, and scale

**Files:**
- Modify: `src/components/shell/AssistantLauncher.tsx`
- Create: `src/components/assistant/AssistantSheet.tsx`
- Create: `src/components/assistant/index.ts`
- Replace: `src/app/account/page.tsx`
- Replace: `src/app/trust/page.tsx`
- Create: `src/app/how-it-scales/page.tsx`
- Test: `tests/unit/assistant-account-trust.test.tsx`

**Interfaces:**
- Consumes: pathname, scenario state, typed navigation intents, account/ticket/refund models.
- Produces: persistent assistant sheet, Profile/Journey Hub, Trust table, and How It Scales.

- [ ] Write a failing test that selects `Khana order kar sakta hoon?` and receives a native food action for the active journey. **Derive the id from `getDemoFrontendState(...).activeJourney.id`; never hardcode it.** The canonical value is `demo_journey_booking-12951` — the earlier `demo_journey_12951` in this plan was wrong, and the Task 1 tests that contain that string only pass it as an arbitrary `href` prop, so they never caught it.
- [ ] Run the focused test; expect missing-component failure.
- [ ] Build an accessible sheet with five deterministic prepared questions; navigation actions are native controls and chat exposes no high-consequence writes.
- [ ] Build Account with profile, saved passengers, trip counts/history, tickets, refunds, grievances, and language toggle.
- [ ] Replace Trust with the plain domain/simulation/provider table.
- [ ] Build How It Scales with state machines, idempotency, reconciliation, adapter seams, offline strategy, and national-scale risks; no admin console.
- [ ] Run focused tests, lint, and typecheck.

### Task 7: Completeness and frontend handoff

**Files:**
- Modify: `src/i18n/en.json`
- Modify: `src/i18n/hi.json`
- Modify: `BUILD/CODEX_LOG.md`
- Modify: `BUILD/05_BUILD_PLAN.md`
- Create: `.superpowers/sdd/FRONTEND_COMPLETE/backend-handoff.md`
- Test: `tests/unit/frontend-route-smoke.test.tsx`

**Interfaces:**
- Consumes: Tasks 1–6.
- Produces: full route smoke coverage, key bilingual strings, verified tracker/log, responsive evidence, and frozen view-model contracts for later integration.

- [ ] Add route smoke coverage for landing, Home, Plan, Compare, Train, Tatkal, all booking routes, Trips/Journey/Food/Services/Cancel/Refund, Services, Account, Trust, Scale, and `/__demo`.
- [ ] Add English/Hindi keys for new navigation, statuses, actions, errors, recovery, food, services, cancellation, and refund.
- [ ] Run the Impeccable detector once over all changed UI targets; fix actionable findings in one batch.
- [ ] Run one browser QA pass at 360×800, 390×844, and desktop across the judge path; record scroll, console, keyboard, focus, targets, and quality-state findings.
- [ ] Fix that complete QA batch and perform at most one confirmation pass.
- [ ] Stop dev and run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`; verify all public routes including `/__demo`.
- [ ] Update the log/tracker truthfully and write the backend handoff with exact view-model fields and future API seam per route.
- [ ] Restart localhost and leave the complete clickable frontend open for user review.
