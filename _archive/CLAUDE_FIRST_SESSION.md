# Bhartiya Rail — Claude Code First Session

## Mission

You are the **lead product systems architect and senior engineer** for Bhartiya Rail.

This session is **planning only**.

Do not attempt to build the full application.

Your job is to inspect the repository, understand the frozen product specification, make the minimum necessary technical decisions, and transform the existing `PLAN.md` skeleton into a precise implementation plan that a second coding agent can execute with very little interpretation.

The next implementation agent will be Antigravity.

Your output quality will directly determine how much time and model usage the implementation stage consumes.

---

# Read first

Read these files in this exact order:

1. `AGENTS.md`
2. `MASTER_SPEC.md`
3. `CLAUDE_PLANNING.md`
4. existing `PLAN.md`
5. the complete current repository

Do not start editing product code before completing the repository audit.

---

# Product rule

Do not reinterpret the product.

Bhartiya Rail is:

> One continuous Journey Space that evolves through Plan → Compare → Book → Pay → Ticket → Travel → Food/Support → Resolve → History.

The application is not a collection of IRCTC screens.

The assistant is contextual support and navigation, not the primary product shell.

The core build is mobile-first and must work at 360px.

The backend, identity, railway data, PNR, payment, live location, food and refund systems are simulated for the hackathon.

---

# Session objective

By the end of this session, the repository must contain a **fully executable `PLAN.md`**.

Antigravity should be able to read:

- `AGENTS.md`
- `MASTER_SPEC.md`
- final `PLAN.md`
- `ANTIGRAVITY_BUILD.md`

and begin implementation without needing to rediscover the architecture or ask broad product questions.

---

# Step 1 — Audit the repository

Inspect and record:

- package manager;
- framework/version;
- TypeScript setup;
- Next.js/App Router status;
- styling/Tailwind status;
- installed dependencies;
- existing routes;
- existing components;
- existing assets;
- current test framework;
- lint/typecheck/build commands;
- current state-management approach;
- localization setup;
- existing API routes;
- dead/obsolete code;
- reusable code;
- structural conflicts with `MASTER_SPEC.md`.

Do not delete code merely because it looks old.

Understand it first.

Add a short **Repository Audit** section at the beginning of `PLAN.md`.

---

# Step 2 — Freeze the POC architecture

Make explicit decisions for the hackathon implementation.

Prefer the simplest architecture that satisfies the specification.

Expected baseline:

- Next.js App Router;
- TypeScript strict;
- Tailwind CSS v4;
- reusable accessible primitives;
- React Hook Form + Zod;
- small persisted Zustand store;
- `next-intl`-compatible localization structure;
- deterministic mock repository;
- server-only AI adapter;
- deterministic AI fallback;
- Vercel-compatible deployment;
- no required production database.

If the existing repository strongly justifies an equivalent alternative, document why.

Do not introduce unnecessary infrastructure.

No microservices.

No event bus.

No production database unless the repository already absolutely requires one for a reason that cannot reasonably be removed.

---

# Step 3 — Define the canonical domain model

Before planning pages, define the contracts that every page will use.

At minimum:

- `DemoUser`
- `IdentityReadiness`
- `PassengerProfile`
- `Station`
- `Train`
- `TrainStop`
- `SearchSelection`
- `Availability`
- `FareQuote`
- `BookingDraft`
- `PaymentAttempt`
- `Booking`
- `Ticket`
- `JourneySnapshot`
- `FoodOption`
- `FoodOrder`
- `Cancellation`
- `Refund`
- `TDR`
- `SupportCase`
- `AssistantContext`
- `NavigationIntent`
- shared API envelope/error types

Rules:

- currency = integer paise;
- dates = ISO 8601;
- UI timezone = Asia/Kolkata;
- demo IDs = `demo_` prefix;
- components must not invent local copies of domain types.

Add the concrete target file paths for these contracts to `PLAN.md`.

---

# Step 4 — Freeze state-machine ownership

Define where transitions live and how UI interacts with them.

Required booking/payment behavior:

```text
DRAFT
→ QUOTED
→ OTP_REQUIRED
→ PAYMENT_PENDING
   ├── PAYMENT_FAILED → retry
   ├── PAYMENT_UNKNOWN → RECONCILING
   │      ├── CONFIRMED
   │      └── REFUND_PENDING
   ├── INVENTORY_LOST → comparison recovery
   └── CONFIRMED
```

Required journey states:

```text
UPCOMING
→ BOARDING
→ ONBOARD
→ ARRIVING
→ COMPLETED
```

Required resolution states include:

- cancellation requested;
- cancelled;
- partial cancelled;
- modified ticket;
- refund pending;
- refunded;
- chart prepared;
- TDR eligible;
- TDR filed;
- TDR outcome.

The UI must request transitions through domain functions.

The UI must never directly write arbitrary status strings.

Plan tests for all valid/invalid transitions.

---

# Step 5 — Define the deterministic scenario engine

Use immutable fixture data plus scenario-driven outcomes.

Required scenarios:

- `happy_path_confirmed`
- `tatkal_inventory_lost`
- `payment_failed_retry_success`
- `payment_unknown_reconciled_confirmed`
- `payment_unknown_refund_pending`
- `rac_to_confirmed`
- `fully_waitlisted_after_chart`
- `train_delayed_platform_unconfirmed`
- `partial_cancel_refund`
- `tdr_after_chart`

Plan hidden Demo Controls for:

- scenario selection;
- reset;
- advance journey phase;
- toggle delay;
- toggle platform confidence;
- force assistant fallback.

Do not model the entire Indian railway network.

Use a small believable fixture set.

Recommended demo routes:

- Pune → Delhi
- Pune ↔ Mumbai
- Delhi → Jaipur
- Mumbai → Ahmedabad

---

# Step 6 — Freeze shared design primitives before pages

Do not let each page invent UI independently.

Plan shared components for:

- app shell;
- mobile bottom navigation;
- desktop navigation;
- primary action;
- secondary action;
- language switcher;
- station autocomplete;
- date strip;
- train row;
- class/quota switch;
- availability/status explanation;
- freshness/source indicator;
- rail/progress primitive;
- journey summary;
- fare breakdown;
- passenger row/form;
- ticket;
- live journey rail;
- transaction/refund rail;
- assistant sheet;
- typed assistant action;
- loading/empty/error/recovery states.

Default palette:

- Deep Blue `#173B7A`
- Saffron `#F59E0B`
- Warm canvas `#FFF9F1`
- White `#FFFFFF`
- Ink `#111111`
- Secondary ink `#444444`
- Divider `#D5D5D5`

Operational status colors remain semantically separate.

Typography:

- Inter Variable;
- Noto Sans Devanagari;
- tabular numerals for railway data.

---

# Step 7 — Define routes

Confirm exact routes.

Recommended baseline:

```text
/demo
/home

/plan
/plan/results
/train/[trainId]

/tatkal-ready

/booking/[draftId]/passengers
/booking/[draftId]/review
/booking/[draftId]/pay
/booking/[draftId]/recovery

/trips
/trips/[bookingId]
/trips/[bookingId]/live
/trips/[bookingId]/food
/trips/[bookingId]/cancel
/trips/[bookingId]/tdr
/trips/[bookingId]/refund

/explore
/account
```

P1 routes can remain shallow.

Do not turn each railway enquiry into a disconnected mini-application.

---

# Step 8 — Plan mock/BFF API contracts

Plan route handlers or equivalent interfaces for:

```text
POST /api/auth/demo
POST /api/auth/otp/request
POST /api/auth/otp/verify

GET  /api/stations
POST /api/journeys/search
POST /api/quotes

POST /api/booking-drafts
PATCH /api/booking-drafts/:id
POST /api/bookings/:id/payments
GET  /api/bookings/:id
POST /api/bookings/:id/reconcile

GET  /api/pnrs/:pnr
GET  /api/journeys/:id/live

GET  /api/journeys/:id/food-options
POST /api/food-orders

POST /api/bookings/:id/cancel
POST /api/bookings/:id/tdr
GET  /api/refunds/:id

POST /api/assistant

POST /api/demo/reset
```

Every transactional mutation must accept an idempotency key.

Use a common response envelope.

Plan normalized errors.

---

# Step 9 — Plan the assistant architecture now

Do not leave AI integration until the final phase.

The assistant endpoint receives:

- sanitized message;
- locale;
- current route;
- active journey ID;
- allowed tools.

Allowed capabilities:

- explain term;
- read search context;
- search simulated trains;
- read simulated PNR;
- read simulated live journey;
- read food options;
- read refund status;
- create typed navigation intent.

Disallowed direct actions:

- payment;
- purchase;
- cancellation;
- TDR submission;
- boarding-point change;
- wallet movement;
- identity writes.

Prepared fallback questions:

- `RAC ka matlab kya hai?`
- `Mera train late hai kya?`
- `Khana order kar sakta hoon?`
- `Payment kat gaya ticket nahi bana.`
- `Mera refund kahan hai?`

The judging flow must pass with no AI API key.

Plan this test explicitly.

---

# Step 10 — Plan implementation in small executable tasks

Rewrite `PLAN.md`.

Every implementation task must contain:

```markdown
- [ ] Task title
  - Files:
  - Build:
  - Acceptance:
  - Test:
  - Depends on:
```

Avoid broad tasks such as:

> Build booking flow

Instead create bounded tasks such as:

> Implement booking draft domain contract and Zod validation.

> Implement passenger selection screen using canonical PassengerProfile.

> Implement review fare summary with Edit links.

> Implement PAYMENT_UNKNOWN reconciliation state.

Each task should ideally fit one focused agent iteration.

---

# Required PLAN phases

Use this order unless the repository forces a documented deviation:

## Phase 0
Repository audit and setup.

## Phase 1
Domain contracts + state machines + scenarios.

## Phase 2
Design tokens + reusable primitives + shell.

## Phase 3
Demo login + identity readiness.

## Phase 4
Planning/search/comparison.

## Phase 5
Tatkal Ready.

## Phase 6
Passenger/review/payment happy path.

## Phase 7
Payment and inventory recovery.

## Phase 8
Ticket + Journey Space.

## Phase 9
Food.

## Phase 10
Cancellation/TDR/refund.

## Phase 11
Assistant + fallback.

## Phase 12
Localization + accessibility.

## Phase 13
P1 shallow surfaces.

## Phase 14
E2E + polish + deployment.

---

# Quality gates

Every phase needs a gate.

## Foundation gate

- domain tests pass;
- scenario reset is deterministic;
- application builds.

## Comparison gate

At 360px the user can understand:

- train;
- date;
- class;
- quota;
- fare;
- availability;
- freshness.

without restarting the search.

## Tatkal gate

Inventory loss preserves user context and explains recovery.

## Payment gate

Success, failed, unknown/reconciliation and inventory-lost states work idempotently.

## Journey gate

Ticket/Journey Space can show:

- journey phase;
- delay;
- next station;
- platform confidence;
- last update.

Unknown platform remains unknown.

## Food gate

Active journey can hand off to native food UI and complete a simulated order.

## Resolution gate

Partial cancellation creates clear passenger-level outcome and refund timeline.

## Assistant gate

Prepared judge prompts work with the model disabled.

## Release gate

- 360px P0 works;
- keyboard smoke passes;
- demo reset works;
- public build works;
- no external railway/payment/identity dependency;
- judging flow succeeds twice from fresh reset.

---

# Winner priority

If scope pressure appears, protect these first:

1. train comparison;
2. payment uncertainty recovery;
3. Journey Space;
4. Tatkal Ready;
5. assistant → native UI;
6. cancellation/refund timeline;
7. contextual Home.

Reduce Explore/loyalty/wallet/secondary enquiries before weakening those experiences.

---

# Important: stop condition

This Claude session ends when:

1. repository audit is complete;
2. architecture decisions are frozen;
3. canonical contracts are identified;
4. state-machine tasks are specified;
5. mock scenarios are specified;
6. reusable components are specified;
7. route/API structure is specified;
8. assistant/fallback plan is specified;
9. every implementation task has files, dependencies, acceptance criteria and verification;
10. `PLAN.md` is ready for Antigravity.

Then:

**STOP.**

Do not continue into full feature implementation.

Do not burn the remaining Claude session on routine React/Tailwind coding.

Return a short handoff containing:

- planning completed;
- architecture summary;
- major risks;
- unresolved blockers, if any;
- exact command/instruction to give Antigravity next.
