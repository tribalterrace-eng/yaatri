# Claude Code — First-Pass Planning Assignment

## Mission

Do **not** begin by trying to build the entire product.

Your first responsibility is to convert `MASTER_SPEC.md` into an implementation plan that Antigravity can execute with minimal product interpretation.

Treat yourself as the lead engineer/product systems architect handing work to a second implementation team.

Read:

1. `AGENTS.md`
2. `MASTER_SPEC.md`
3. current repository

Then perform the workflow below.

---

# 1. Audit the repository

Determine:

- current framework/package state;
- existing routes;
- existing components;
- styling setup;
- test setup;
- current assets;
- conflicting/obsolete code;
- anything reusable.

Do not delete useful existing work until you understand it.

---

# 2. Freeze technical decisions

Choose exact implementation choices for the POC.

Resolve:

- Next.js project structure;
- routing;
- server/client boundaries;
- state store slices;
- mock repository organization;
- domain modules;
- Zod schemas;
- state-machine implementation pattern;
- i18n message organization;
- component architecture;
- testing commands;
- deployment assumptions.

Prefer simple, proven dependencies.

No prerelease packages.

Do not introduce infrastructure the POC does not need.

---

# 3. Define source structure

The final plan should map files/folders explicitly.

Preferred shape:

```text
src/
├── app/
├── components/
│   ├── shell/
│   ├── planning/
│   ├── booking/
│   ├── journey/
│   ├── resolve/
│   ├── assistant/
│   └── ui/
├── domain/
│   ├── identity/
│   ├── rail/
│   ├── booking/
│   ├── payment/
│   ├── ticket/
│   ├── journey/
│   ├── food/
│   ├── resolve/
│   └── shared/
├── mocks/
│   ├── fixtures/
│   ├── scenarios/
│   └── repository/
├── store/
├── i18n/
├── lib/
└── styles/
tests/
```

Modify only if the repository strongly justifies a better equivalent.

---

# 4. Define canonical contracts before screens

Before implementation tasks, specify the key types/interfaces needed for:

- DemoUser;
- PassengerProfile;
- Station;
- Train;
- TrainStop;
- SearchSelection;
- Availability;
- FareQuote;
- BookingDraft;
- PaymentAttempt;
- Booking;
- Ticket/PNR;
- JourneySnapshot;
- FoodOption/Order;
- Cancellation;
- Refund/TDR;
- AssistantContext;
- NavigationIntent;
- API envelope.

Do not allow pages to invent local versions of these types.

---

# 5. Define state machines

The plan must identify exact implementation tasks/tests for:

## Booking/payment

- draft;
- quoted;
- OTP required;
- payment pending;
- payment failed;
- payment unknown;
- reconciling;
- inventory lost;
- confirmed.

## Ticket/journey

- upcoming;
- boarding;
- onboard;
- arriving;
- completed.

## Resolution

- cancellation requested;
- cancelled;
- partial cancellation;
- refund pending;
- refunded;
- TDR eligible;
- TDR filed;
- outcome.

---

# 6. Define fixture/scenario strategy

Plan the smallest believable dataset required to demonstrate the product.

Recommended routes:

- Pune ↔ Mumbai;
- Pune → Delhi;
- Delhi → Jaipur;
- Mumbai → Ahmedabad.

The application must not attempt national railway data completeness.

Include every deterministic scenario named in `MASTER_SPEC.md`.

---

# 7. Design-system implementation plan

Translate the master spec into:

- CSS/Tailwind tokens;
- typography;
- layout primitives;
- responsive breakpoints;
- button hierarchy;
- train-row component;
- date strip;
- status/explanation;
- freshness;
- rail progress;
- ticket;
- assistant sheet;
- recovery timeline.

Do not design each page independently.

---

# 8. Route plan

Plan exact application routes.

At minimum:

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
/account
```

Secondary/P1 routes may be shallow.

---

# 9. API/mock plan

Plan BFF endpoints or equivalent contracts for:

- demo auth;
- OTP simulation;
- identity readiness;
- station query;
- journey search;
- quote;
- booking draft;
- payment;
- reconciliation;
- booking;
- cancellation;
- TDR;
- PNR;
- live journey;
- food;
- refund;
- assistant;
- demo reset.

Every mutation requiring transactional behavior uses idempotency.

---

# 10. Assistant plan

The final plan must specify:

- server-only model adapter;
- deterministic fallback matcher;
- context payload;
- allowed read/navigation tools;
- disallowed write tools;
- typed navigation intent;
- rendering safety;
- fallback test.

Do not postpone fallback until the end.

---

# 11. Testing plan

Every implementation phase must include verification.

Required:

- unit state-machine tests;
- component tests for core interaction primitives;
- integration tests for mock API/state transitions;
- Playwright E2E for P0;
- accessibility smoke;
- mobile widths;
- model-disabled assistant test.

---

# 12. Produce `PLAN.md`

Create one executable `PLAN.md`.

Each task should include:

```markdown
- [ ] Task title
  - Files:
  - Build:
  - Acceptance:
  - Test:
  - Depends on:
```

Tasks must be small enough for Antigravity to complete and verify without interpreting broad product intent.

Organize the plan into phases:

1. foundation/contracts;
2. design primitives/shell;
3. demo identity;
4. planning/comparison;
5. Tatkal;
6. passenger/review/payment;
7. recovery;
8. ticket/Journey Space;
9. food;
10. cancellation/TDR/refund;
11. assistant;
12. localization/accessibility;
13. P1 shallow surfaces;
14. E2E/polish/deploy.

---

# 13. Plan gates

Do not proceed to a later phase in the plan before its gate is satisfied.

Examples:

### Comparison gate
A 360px user can compare date/train/class/quota/availability/fare.

### Payment gate
Success, failed, unknown/reconciliation and inventory-lost scenarios work without duplicate mutations.

### Journey gate
Ticket and Journey Space render deterministic travel states with timestamps/confidence.

### Assistant gate
Model-disabled fallback passes the prepared demo questions.

---

# 14. End of Claude first pass

When the plan is complete:

1. run sanity checks on the repo;
2. ensure the plan references real paths;
3. ensure no task depends on undefined product behavior;
4. mark unresolved genuine blockers clearly;
5. stop.

The next agent should be able to build from `AGENTS.md + MASTER_SPEC.md + PLAN.md` without rereading the old research files.
