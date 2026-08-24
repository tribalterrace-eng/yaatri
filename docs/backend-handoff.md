**Copied from `.superpowers/sdd/FRONTEND_COMPLETE/backend-handoff.md` on 2026-08-24 (untracked directory).**

---

# Yaatri — frontend → backend contract handoff

**Status:** in progress. Tasks 1 and 2 are complete, reviewed, and verified; their contracts below are frozen. Tasks 3–7 sections are filled in as each task clears its gate. Do not treat an empty section as "no contract" — treat it as "not yet written".

**Purpose.** The frontend is deliberately built against deterministic local adapters so the screens could be designed and approved before any integration froze the wrong shape. This document records the exact presentation contract each route consumes, and the seam where a real service would replace the deterministic adapter. Nothing here is a live integration.

## The one rule that governs every seam

Every contract below is **honest about uncertainty**. Three states recur and must survive integration unchanged:

- `PAYMENT_UNKNOWN` / `RECONCILING` — money may have moved and the outcome is not known. The domain machine (`src/domain/booking/machine.ts`) gives `PAYMENT_UNKNOWN` exactly one exit (`reconcile`), so no screen can render it as a failure even by mistake. **A real payment provider adapter must map provider ambiguity onto this state, never onto `PAYMENT_FAILED`.**
- Platform number — `activeJourney.platform.value` is `null` when unconfirmed. **A real feed must pass through "unknown" rather than defaulting to a number.**
- Chart status — `Maybe<'prepared'>`. "Chart not prepared" is a legitimate value, not a missing one.

If an integration cannot express these three, the integration is wrong, not the contract.

## Foundation — the presentation contract (Task 1, frozen)

**Entry point:** `getDemoFrontendState(input)` in `src/lib/demo-view-models.ts`.

**Input:** `DemoFrontendStateInput` — `{ session, draft, savedPassengers, foodCart, serviceRequests, assistant }`.

**Output:** a discriminated union, so an unavailable journey is unrepresentable as a ready one:

| Variant | Fields |
|---|---|
| `{ kind: 'unavailable' }` | `now`, `error: ApiError` (`code`, `message`, `recoverable`, `preserved`) |
| `{ kind: 'ready' }` | `now`, `activeJourney`, `payment`, `ticket`, `chart`, `cancellation`, `refund`, `quote`, `paymentAttempt`, `serviceCatalog`, `serviceRequests`, `serviceCards`, `foodCart`, `assistant` |

Key sub-shapes a backend must satisfy:

- `activeJourney` — `id`, `snapshot: JourneySnapshot`, `trainNumber`, `trainName`, `from`, `to`, `platform` (an `Observed<string | null>` plus `title`/`meaning`), `railSteps`, `offline`, `availability: Availability`.
- `payment: DemoPaymentViewModel` — `state: BookingState`, `title`, `meaning`, `transactionRef`, `idempotencyKey`, `doNotPayAgain`, `preserved`, `reconciliation`, `safeActionLabel`. Screens read this; they never author payment copy.
- `ticket: DemoTicketState` — discriminated `unknown` / `available` / `none`, each carrying `cachedAt`. The `unknown` variant is what makes the offline and reconciliation screens honest.
- `chart: DemoChartViewModel` — `state`, `planBReady`, `nextEventAtMin`, `countdownMin`.

**Determinism note.** Every value derives from `session.scenarioId` and `session.clockMin`. There is no `Math.random()` and no wall-clock read anywhere in the derivation — that is what makes the demo reproducible and the tests meaningful. A real adapter replaces the derivation, not the shape.

**Canonical ids.** Derived, never hardcoded. The active journey id is currently `demo_journey_booking-12951`. Always read `activeJourney.id`; an earlier draft of the plan named a different literal and was wrong.

### Persisted client state (Task 1, frozen)

`src/store/session.ts` (Zustand + `persist`, key `yaatri-demo-session`). Persists `session`, `demoJourneyActive`, `searchSelection`, `recentSearches`, `draft`, `savedPassengers`, `foodCart`, `serviceRequests`, `assistant`.

This is demo-session state, not user data. On a real backend, `draft` / `savedPassengers` / `serviceRequests` become server-owned resources and this store keeps only view preferences and an optimistic cache.

## Existing API routes (Session 1, unchanged)

These three already exist and were **not** modified by the frontend build:

| Route | Purpose |
|---|---|
| `POST /api/journeys/search` | Journey search; scenario-aware availability and freshness |
| `POST /api/quotes` | Deterministic fare quote |
| `GET /api/stations` | Station lookup |

## Per-route seams

### Landing `/`, Home `/home`, Plan `/plan`, Results `/plan/results`, Train `/train/[trainId]`

Consume the two existing POST routes above plus `searchSelection` from the store. Train Detail additionally holds the loaded quote in local state keyed by a request key so a scenario or clock change invalidates it rather than showing a stale fare.

**Seam:** replace the fixture-backed handlers behind the existing routes. No client change required.

### Booking spine `/book/[draftId]/{passengers,review,pay}` (Task 2, complete)

- **Draft creation.** "Book this train" on Train Detail writes a `BookingDraft` with `state: 'QUOTED'` (via `bookingMachine.next('DRAFT','quote')`) and a **deterministic id** derived from train number, date, class, and quota — so re-entering the same journey resumes one draft instead of forking a new one. Verified live: `demo_draft_12951-2026-08-24-3a-gn`.
- **Passengers.** Validation is pure and immutable (`passengerErrors`); on any field error the correct fields survive untouched. Contact and boarding point persist into the draft.
- **Review.** Reads `quote` from the draft, falling back to the view model, and treats an expired quote as its own explicit state rather than a silent refresh.
- **Pay.** Method selection is simulated. The `idempotencyKey` is surfaced to the passenger and is the identity of the attempt.

**Seam:** `saveDraft` becomes `POST /api/drafts` (idempotent on the deterministic draft id); Pay becomes `POST /api/payments` carrying `paymentAttempt.idempotencyKey`. **The key must be honoured server-side so a retry cannot create a second charge or a second ticket** — the client already treats it as the identity of the attempt.

### Recovery and Tatkal `/book/[draftId]/recovery`, `/tatkal` (Task 3, complete)

**Recovery** consumes `payment: DemoPaymentViewModel` wholesale — title, meaning, state code, `transactionRef`, `idempotencyKey`, `preserved`, and the `reconciliation` rail all come from the view model. The screen authors no payment copy of its own.

The screen renders exactly one action, and its label is `payment.safeActionLabel`. Because the frozen view model fixes that label to "Check status" for both `PAYMENT_UNKNOWN` and `RECONCILING`, a second Pay button is structurally impossible while money is at risk. `PAYMENT_FAILED` is further overridden to "Return to booking" so nothing pay-shaped can appear on this screen at all.

"Check status" advances the deterministic demo clock by 3 minutes. **Seam:** this becomes a poll of `GET /api/payments/{idempotencyKey}` or a push subscription. The reconciliation rail already models the four steps a real reconciliation reports, so the adapter maps provider status onto `reconciliation` and `state` and changes nothing else.

**Tatkal** derives its window and outcome from the scenario's payment script and the demo clock. It never calls `setSearchSelection`, so the quota cannot change silently. **Seam:** window opening becomes a server-authoritative time, and booking becomes the same idempotent `POST /api/payments` as the ordinary path — Tatkal is a mode, not a separate pipeline.

### Journey, food, services `/journey`, `/journey/[id]`, `/journey/[id]/{food,services}`, `/services` (Task 4, complete)

**Trips** buckets journeys by `activeJourney.snapshot.phase` into Upcoming / Active / Completed, and keeps an open refund visible after completion.

**Journey Space** is phase-aware and reuses `JourneySummaryCard` and `TicketCard`. The platform section renders only `platform.title` and `platform.meaning` — never the raw `.value` — so it cannot print a number the domain does not have. **Seam:** a live position/delay feed replaces `snapshot.delayMin` and `snapshot.nextStop`. It must pass "unknown" through rather than defaulting, or the screen starts lying.

**Offline** is presentation-only in this phase: the ticket stays readable while live fields are suppressed. **Seam:** a service worker caching the `ticket` payload. `DemoTicketState` is already discriminated `unknown`/`available`/`none` with a `cachedAt`, which is exactly the shape a cache needs — the UI already distinguishes "no ticket" from "we don't know yet".

**Food** is the one station-bound service, with an eligible stop and a real cutoff. Orders ride the shared `serviceMachine` (`REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED`). **Seam:** outlet inventory and delivery confirmation come from a catering provider; the cutoff must be server-authoritative because it is a physical constraint, not a UI nicety.

**Services** is one flow for nine needs, with train, coach, berth, and phase attached automatically — the passenger picks a need, never a department. `medical` and `security` are marked urgent with a text label rather than colour alone, and `isUrgent()` exempts them from any cutoff. **Seam:** each `ServiceKind` routes to a real fulfilment queue. Adding a service stays a fixture entry; it must not become a new component or a new machine.

### Cancellation and refund `/journey/[id]/{cancel,refund}` (Task 5, complete)

**Cancellation** offers per-passenger checkboxes and a whole-booking toggle. The refund estimate — deduction, refund amount, and the rule applied — is computed before the confirm action becomes reachable, and confirm is inert until a selection exists. Confirming drives the real `cancellationMachine` to `CANCELLED` / `PARTIALLY_CANCELLED`.

The modified ticket passes **unselected passengers through by reference**; only selected ones are replaced with `{kind:'CANCELLED'}`. A partial cancellation therefore cannot recompute or blank a passenger who was not selected — the per-passenger `PassengerStatus` type exists precisely so this survives.

**Seam:** the estimate becomes `POST /api/cancellations/preview` and confirmation becomes an idempotent `POST /api/cancellations`. **The preview and the charge actually applied must be the same computation** — showing an estimate that differs from what is charged is the failure mode this screen is designed to prevent.

**Known limitation to close during integration.** Outside the `partial_cancel_refund` scenario, a confirmed cancellation lives in local component state and does not survive navigation. This is a deliberate consequence of freezing the approved Task 1 view model during parallel construction, not an oversight — the alternative was fabricating persisted state. Once a real backend owns cancellations, the confirmed result comes back from the server and the limitation disappears on its own.

**Refund** renders `Requested → Approved → Bank processing → Refunded` on `RailProgress`, with amount, masked destination, expected date, freshness, and an escalation action. When there is no refund it shows an honest empty state rather than an invented timeline. **Seam:** the timeline maps to real payment-provider refund events; `expectedBy` must come from the provider rather than being guessed client-side.

### Assistant, Account, Trust, Scale (Task 6, complete)

The assistant seam is a safety boundary rather than a convenience: the model receives a read-only `AssistantContext` and returns text plus `NavigationIntent`s drawn from a **closed** set of `IntentKind`s. It never emits a URL and never triggers a write; the client maps `kind` → route in `routeFor`, the only place in the assistant path where a URL is constructed. A real model integration must preserve that boundary exactly — the assistant may open a screen, but may never perform the action on it.

**Assistant** (`src/components/assistant/AssistantSheet.tsx`) is a deterministic matcher over five prepared questions. Four are pure functions of current simulated state (`late`, `food`, `payment`, `refund`); `rac` is a static definition. There is no `fetch`, no `async`, no timer and no randomness anywhere in the file, and every response sets `fallback: true` — not only when a scenario forces it. The sheet says so on screen: "No live model, no network call."

**Seam:** a real model replaces `respond()`. Three properties must survive that swap, because each is load-bearing rather than stylistic:
- `fallback` must become genuinely conditional — `true` when the model is unavailable or declines — and the UI must keep surfacing it. It is the user's signal that they are reading canned text.
- The closed `IntentKind` set must stay closed. Widening it to a free-form URL hands the model the ability to navigate anywhere, which is the whole boundary.
- `allowedTools` is `[]` today, deliberately empty rather than aspirational. Anything added to it becomes something a model can invoke on the user's behalf; each entry needs its own authorisation review.

**Account** (`/account`) renders a fixture identity pre-masked in `domain/identity/types.ts` — never a real Aadhaar, phone, or email, not even in fixtures. **Seam:** masking must move server-side. A backend that returns full contact details and relies on the client to hide them has already leaked them to anyone reading the response. Grievances show an honest empty state with no CTA, because no grievance backend exists to file into; do not add the button before the endpoint.

**Trust** (`/trust`) is a 9-row table of domain / what is real / what is simulated / what it would connect to. **This page must change every time a mock becomes real.** Treat it as part of the definition of done for each integration, not as documentation to refresh later — a stale trust page is worse than none, because it makes a false claim in the one place a reader goes to check for false claims.

**How it scales** (`/how-it-scales`) is an engineering narrative referencing real file and state names. It deliberately contains no admin console — a console would imply operational capability that does not exist.

#### Cross-surface rule established during integration

`getDemoFrontendState` derives a journey from the scenario alone and **does not consult `session.demoJourneyActive`**. Any surface gating only on `frontend.kind === 'ready'` will therefore report a live journey to a user who never started one, while `/home` and `/journey` — which do check the flag — simultaneously say "No journey yet". The account screen and the assistant both had this bug; both now gate on `demoJourneyActive && frontend.kind === 'ready'`, matching `journey/page.tsx`.

**Rule for anyone adding a surface: `frontend.kind === 'ready'` answers "is the view model populated", not "does this user have a journey".** They are different questions. When a real backend owns journeys these collapse into one server-authoritative answer, and the flag should be deleted rather than left as a second source of truth.

#### Language

`session.locale` (`'en' | 'hi'`) is persisted and drives `useT()`. The bilingual surface is **the booking spine plus chrome**: the 135-key catalogue covers `nav`, `status`, `action`, `landing`, `home`, `plan`, `compare`, `train`, `booking`, and `footer`. `/journey`, `/services`, `/trust`, `/how-it-scales`, and `/tatkal` have no keys and remain English; `/account` carries its own inline bilingual copy bound to the same persisted locale. Assistant answers are English-only, though the prepared questions are Hinglish by design.

**Seam:** the catalogue is the extension point — adding a namespace is a JSON entry plus `t()` calls, never a new mechanism. The footer compliance disclaimer is translated in both locales and must stay that way; it is the one string where an untranslated fallback is a compliance problem rather than a polish problem.
