# REFERENCE ONLY — historical backlog; not active agent authority

# Yaatri — full backlog, combined

Combined for pasting into a session with no file access. Individual files also exist in BUILD/backlog/.


---

<!-- ============ FILE: BUILD/backlog/00_MASTER_PLAN.md ============ -->

# Yaatri — full-scope build plan

**Written 2026-08-24. Historical builder routing retained for provenance. Read `GEMINI.md`, `.agents/rules/` and one approved `BUILD/surfaces/` brief before implementation.**

This plan takes Yaatri from its current 21-route shipped state to the complete product described in the original discussion, the 10-screen concept board, and the cut list. **21 features across 6 waves.**

---

## 0. The one rule that makes parallel building possible

Twenty-one features all want to edit the same five files:

- `src/store/session.ts` — every feature adds state
- `src/i18n/en.json` + `hi.json` — every feature adds copy
- `src/lib/demo-view-models.ts` — every feature adds a derived view
- `src/mocks/scenarios/*` — every feature adds a scenario
- `src/components/shell/nav-items.ts` — new top-level surfaces add nav

If features touch these while running in parallel, every one conflicts with every other. That is the single largest risk in this plan and it has already cost this project time once.

**The solution is Wave 0.** One agent, working alone, extends all five shared contracts *once* — adding every state slice, key, view field, scenario and nav entry that Waves 1–5 will need. It lands, it is verified, and then those files are **frozen again**. Every later wave consumes them read-only and touches only its own feature files.

**No feature brief in Waves 1–5 may edit a Wave 0 file.** If a builder finds it needs a field Wave 0 did not provide, it must stop and report rather than edit — an unplanned edit to a shared contract invalidates every other agent running at that moment.

---

## 1. Constitution — binding on every feature

The user confirmed these are **binding, not advisory**. Where a mockup conflicts with an invariant, the invariant wins and the mockup is wrong. These are enforced in TypeScript, so violating them means fighting the compiler.

1. **`PAYMENT_UNKNOWN` has exactly one exit — `reconcile`.** No new screen may render an unknown payment as a failure or offer a retry. The concept board's "Payment Failed / Retry Payment" screen is the dishonest version this project deliberately rejected. Do not build it.
2. **Discriminated unions carry the honesty.** Narrow on `kind`. Never cast, never widen a union to silence an error — that error is the type system catching a lie before a user sees it.
3. **Determinism.** All state derives from `session.scenarioId` + `session.clockMin`. No `Math.random()`, no wall-clock reads. Same scenario + same clock renders identically every time.
4. **Unknown is first-class, never defaulted.** Render `.title` and `.meaning`, never a substituted `.value`. Never fabricate a confidence percentage — the board's "76% Sure" platform tile is exactly what not to do.
5. **Gate on `demoJourneyActive && frontend.kind === 'ready'`.** Never on `kind` alone. This bug has now shipped three times, most recently across all five journey surfaces.
6. **The assistant may open a screen; it may never perform the action on it.** `allowedTools` stays `[]`.
7. **Nothing is claimed as real.** No government emblem, no institutional lockup, no implication of endorsement. Every new surface inherits the independence disclaimer. Anything simulated says so.

**New money surfaces (wallet, loyalty, TDR, refunds) inherit invariant 1 and 4 most strictly.** A balance that might be stale says so. A refund with an unknown bank state renders unknown, not "failed".

---

## 2. Wave sequence

Waves are serial. Features **inside** a wave run in parallel and have disjoint file ownership.

| Wave | Features | Mode | Why here |
|---|---|---|---|
| **0** | Shared contract extension | 1 agent, alone | Everything else depends on it |
| **1** | A1 service catalogue · A2 wake-up alerts · A3 PNR lookup · B1 travel history | 4 parallel | Extends engines that already exist |
| **2** | B2 coach/berth select · B3 return journeys · B4 multi-city · B5 Rail Madad | 4 parallel | Booking depth; needs Wave 0 search state |
| **3** | B6 wallet · B7 loyalty · C5 deep TDR | 3 parallel | Money surfaces; strictest invariants |
| **4** | C1 Discover · C2 tourism · C3 hotels · C4 buses · C6 enquiry | 5 parallel | New domains, no dependency on each other |
| **5** | B8 Simple Mode · B9 full Hindi · C7 admin console | serial, one at a time | **Touch every surface — must run last** |

**Wave 5 is serial and last, without exception.** Simple Mode restyles every screen, full Hindi translates every string, and the admin console reads every domain. Each needs all other surfaces to exist first. Running any of them earlier means redoing them.

---

## 3. Feature list with asset map

Thirteen of the twenty-five drawn icons are currently unused. They are not waste — they are a map of this backlog, drawn to spec (`viewBox 0 0 24`, stroke `#17324D`, accent `#F26A2E`). Each feature below names the assets already waiting for it.

### Wave 1

**A1 — Service catalogue completion**
Adds `toilet`, `women-safety`, and splits `blanket`/`pillow` out of `linen`. Assets: `ToiletIcon`, `SafetyIcon` (note: distinct from the already-used `SecurityIcon`), `LinenIcon`.
Original source: `_archive/.../ONBOARD_JOURNEY.md` lists Hygiene as *berth cleaning · toilet issue · water issue* and Safety as *emergency assistance · women safety support* — two distinct items, currently collapsed into one generic `security`.

**A2 — Wake-up alerts**
Assets: `WakeUpAlarmIcon`, `BellAlertIcon`. Appears as a prepared question on the concept board's assistant screen ("Wake me up before destination").
**Honesty constraint:** the app cannot promise a notification it cannot deliver. There is a service worker but no push permission flow. The UI must state plainly what it will and will not do.

**A3 — PNR lookup**
Assets: `PnrIcon`, `TicketIcon`. The single most-used real IRCTC action, currently only a field on a ticket.
**Honesty constraint:** only demo PNRs resolve. An unknown PNR renders an honest "not in this demo", never a fabricated status.

**B1 — Travel history**
Assets: `TicketIcon`, `StationIcon`. Journey stage 11 of the original 11.
`/account` currently discloses *"Counts reflect this demo session — one simulated journey, not a travel history database."* That disclosure must be replaced with real deterministic history, not left contradicting the new surface.

### Wave 2

**B2 — Coach & berth selection** — assets: `CoachIcon`, `BerthIcon`, `TrainIcon`, plus the 6 berth SVGs already in `public/images/berths/`.
**B3 — Return journeys** · **B4 — Multi-city** — the concept board's One Way / Return / Multi City tabs. Currently deliberately absent because the tabs would lead nowhere; this wave makes them real, and only then may the tabs appear.
**B5 — Rail Madad / grievance** — assets: `SupportIcon`, `RefundIcon`.

### Wave 3

**B6 — Wallet** · **B7 — Loyalty** — assets: `PaymentIcon`, `RefundIcon`. On the concept board's profile screen.
**C5 — Deep TDR** — the full Ticket Deposit Receipt flow.

### Wave 4

**C1 Discover/Explore** · **C2 Tourism** · **C3 Hotels** · **C4 Buses** · **C6 Enquiry pages** — new domains. Each needs its own `src/domain/<name>/`, its own fixtures, and its own nav entry (all pre-provisioned in Wave 0).

### Wave 5

**B8 Simple Mode** — for the *"elderly passengers"* and *"low confidence digital users"* named in the original Users list.
**B9 Full Hindi** — the catalogue currently covers 135 keys across the booking spine and chrome only; `/journey`, `/services`, `/trust`, `/how-it-scales`, `/tatkal` are English-only, and assistant answers are English even in Hindi mode.
**C7 Admin console.**

---

## 4. Gate — every feature, no exceptions

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

- **The test count may only grow.** Baseline at the time of writing is **364 tests across 29 files**. A drop is a regression to fix or report — never to explain away.
- Every feature ships with tests asserting **real derived content** — station names, PNRs, formatted fares, honest empty states — not merely that rendering did not throw.
- Under parallel load, three test files (`cancel-refund`, `judge-path-simulation`, `screens`) intermittently time out at 5000ms. That is documented CPU contention, not a real failure. Confirm by rerunning in isolation; say so explicitly rather than glossing over it.

## 5. Rules for every builder

- **Do not commit, push, or deploy.** Leave work in the tree; the orchestrator verifies and lands it.
- **Do not run `npm run dev`** unless told. A dev server on port 3000 may already be running.
- **Design tokens only** — no raw hex, no arbitrary radii or shadows. Use existing primitives in `src/components/ui/**` and `src/components/rail/**`.
- **UI polish is explicitly deferred.** The user has said typography, spacing and colour will be refined in a later pass. Build features correctly and consistently; do not spend time on visual refinement now, and do not let imperfect spacing block a feature landing.
- **Never read `_archive/`.** It is superseded, carries the retired "Bhartiya Rail" branding, and will send you rebuilding rejected ideas. `BUILD/01`–`06` plus this backlog are authoritative.
- **Stay in your file list.** Every cross-file conflict in this project's history came from an agent touching something it did not own.

## 6. Known-stale documents

Two authoritative docs currently misstate reality and are being corrected separately. If they contradict this plan, this plan wins:

- `BUILD/NEXT_SESSION_PICKUP.md` — says 313 tests and "no service worker". Both wrong; it is 364 and `public/sw.js` exists.
- `BUILD/05_BUILD_PLAN.md` status block — lists D1-9 (3-tap demo gesture) unticked. It is built and working in `src/components/shell/Footer.tsx`.


---

<!-- ============ FILE: BUILD/backlog/W0_shared-contracts.md ============ -->

# Wave 0 — Shared contract extension

**Runs alone. Nothing else may start until this lands and is verified.**
Read `BUILD/backlog/00_MASTER_PLAN.md` first — its constitution is binding here too.

---

## Why this exists

Twenty-one features follow this wave, and every one of them needs to add state, copy, a derived view, a scenario, or a nav entry. If they each edit those shared files while running in parallel, every feature conflicts with every other feature.

So you extend all of them **once, now, for all 21 features**, additively. Then these files are frozen again and later waves consume them read-only.

**This means deliberately adding things nothing uses yet.** That is correct and intended. A field with no consumer is not dead code here — it is the contract Wave 1–5 builds against. Do not "clean up" unused additions.

## Files you own — no other agent is running

- `src/store/session.ts`
- `src/i18n/en.json`, `src/i18n/hi.json`
- `src/lib/demo-view-models.ts`
- `src/mocks/scenarios/types.ts`, `scenarios.ts`, `derive.ts`
- `src/mocks/fixtures/*` (additive only)
- `src/domain/services/machine.ts` and `types.ts`
- `src/domain/shared/schemas.ts`
- `src/components/shell/nav-items.ts`
- New empty domain scaffolds: `src/domain/{wallet,loyalty,discover,stay,bus,grievance}/types.ts`

**Everything you add must be additive.** Do not change the shape or meaning of an existing field — downstream code and 364 existing tests depend on them.

---

## 1. `ServiceKind` — extend the union

Current: `food · cleaning · water · linen · temperature · porter · wheelchair · elderly-assistance · medical · security`

Add: `toilet`, `women-safety`, `blanket`, `pillow`

Two rulings, both from `_archive/.../ONBOARD_JOURNEY.md`, which lists these as distinct items:

- **`women-safety` is separate from `security`.** Do not merge them or treat one as an alias. `SafetyIcon` and `SecurityIcon` are both drawn and distinct.
- **`blanket` and `pillow` split out of `linen`.** Keep `linen` — it does not disappear.

Add `women-safety` to `URGENT_SERVICES` alongside `medical` and `security`: it bypasses any cutoff and can never be quietly auto-cancelled.

## 2. Session state

Add these slices with sensible empty defaults, and add each to the `partialize` list so it persists:

| Slice | Shape | For |
|---|---|---|
| `wakeUpAlerts` | list of `{ id, journeyId, beforeStationCode, leadMin, state }` | A2 |
| `pnrLookups` | recent lookup list | A3 |
| `grievances` | list of grievance records | B5 |
| `wallet` | `{ balanceP: Paise, transactions: [] }` | B6 |
| `loyalty` | `{ points: number, tier: string }` | B7 |
| `tdrRequests` | list | C5 |
| `savedPlaces` | list, shared by Discover/tourism/hotels/buses | C1–C4 |
| `enquiries` | list | C6 |
| `simpleMode` | `boolean`, default `false` | B8 |

**`searchSelection` needs extending, carefully** — it is consumed by `/plan`, `/plan/results` and existing tests:
- add `tripType: 'one-way' | 'return' | 'multi-city'`, **defaulting to `'one-way'`**
- add `returnDate: string | null`, default `null`
- add `legs: SearchLeg[]`, default `[]`

Defaults must make every existing test and screen behave exactly as it does today. A one-way search must be byte-identical in behaviour after your change.

**`draft` needs `coachPreference` and `berthPreference`** (nullable) for B2.

All money is integer `Paise`. Never a float.

## 3. i18n

Add key namespaces for every planned feature, in **both** `en.json` and `hi.json` — the two files must stay exactly in sync:

`wakeup.*` · `pnr.*` · `history.*` · `coach.*` · `trip.*` (return/multi-city) · `grievance.*` · `wallet.*` · `loyalty.*` · `tdr.*` · `discover.*` · `stay.*` · `bus.*` · `enquiry.*` · `simple.*`

Hindi must be **real Hindi**, not English placeholders — B9 later translates the *existing* surfaces, and it should not also have to fix yours. If you are unsure of a term, prefer the plain everyday word a passenger would use over a formal railway one.

Note for later: `ClassQuotaSwitch` hardcodes its "Class"/"Quota" labels in English. Leave it — B9 owns that.

## 4. View model

Extend `DemoFrontendState` additively so later waves can read derived views without touching this file: wallet balance, loyalty standing, travel history, active wake-up alerts, open grievances.

**Invariant 5 applies to everything you add.** `frontend.kind === 'ready'` means "the view model is populated", *not* "the user has a journey". Anything journey-scoped must remain gate-able on `demoJourneyActive`. Do not make any new field imply a journey exists.

Anything that could be stale or unknown must be modelled as a discriminated union with a `meaning`, never as a bare value with a default.

## 5. Scenarios

Add scenarios covering the new surfaces — at minimum: a wake-up alert firing, a PNR lookup that finds nothing, a wallet with a pending transaction, a grievance mid-flight, a TDR under review.

Keep every existing scenario id and behaviour unchanged. The 12 current scenarios are demo paths and several tests pin them.

## 6. Navigation

The mobile bottom nav is **five items and must stay five** — it is a thumb-reach constraint, not a style choice. Do not add a sixth.

New top-level surfaces (Discover, wallet, loyalty, history, Rail Madad, enquiry, TDR) need a home. **Decide and document one approach** — a `/more` hub, or grouping under `/account` — and record the ruling at the top of `nav-items.ts` so all five later waves follow it rather than each inventing their own. Provision the entries now.

The admin console (C7) is **not** in passenger navigation. It is a separate surface, reached directly.

---

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline is **364 tests across 29 files** and it may only grow. Since your changes touch contracts every test depends on, a drop here means you changed the meaning of an existing field — find it, do not paper over it.

Add tests for the new contracts: the extended `ServiceKind` union, the `searchSelection` defaults preserving one-way behaviour, and the new session slices persisting.

## Report back

- Every field, key and scenario you added, grouped by the feature that will consume it
- **Your navigation ruling and its reasoning** — five later waves depend on it
- Anything a later feature will need that you could not provide, and why
- The exact gate output


---

<!-- ============ FILE: BUILD/backlog/W1_A1_service-catalogue.md ============ -->

# A1 — Service Catalogue Completion

**Wave 1. Runs in parallel with A2 (wake-up alerts), A3 (PNR lookup), and B1 (travel history). Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

`00_MASTER_PLAN.md` §3 and `_archive/.../ONBOARD_JOURNEY.md` identify Hygiene (*berth cleaning · toilet cleaning · drinking water*) and Safety (*emergency medical · security assistance · women safety support*) as distinct, non-overlapping passenger needs.

In the initial build, `women-safety` was merged into generic `security`, and `blanket` / `pillow` were collapsed under `linen`. This brief completes the catalogue to all 14 distinct service kinds, connecting the pre-drawn SVG assets `ToiletIcon`, `SafetyIcon`, and `LinenIcon` in `src/components/icons/`.

### Binding Invariant
- **`women-safety` is urgent**: Like `medical` and `security`, it bypasses ordering cutoffs and cannot be auto-cancelled.
- **Context is automatic**: The request attaches train, coach, and berth from the journey automatically without asking the passenger.

## Files you own

- `src/app/journey/[id]/services/ServiceRequestGrid.tsx` — enhance the grid with category filters (Hygiene, Comfort, Safety, Food) and distinct cards for toilet, women-safety, blanket, and pillow.
- `src/components/journey/ServiceRequestCard.tsx` — render the distinct cards with proper status pills and action states.
- `tests/unit/journey-services.test.tsx` — extend unit tests asserting all 14 services render, attach context, and maintain urgency rules.

## Files you read (frozen by Wave 0)

- `src/domain/services/machine.ts` & `types.ts` — contains the extended `ServiceKind` union and `URGENT_SERVICES`.
- `src/store/session.ts` — `serviceRequests`, `upsertServiceRequest`.
- `src/lib/demo-view-models.ts` — `SERVICE_CATALOG`, `DemoServiceCatalogItem`.
- `src/components/icons/*` — `ToiletIcon`, `SafetyIcon`, `LinenIcon`, `MedicalIcon`, `SecurityIcon`, `WaterIcon`, `CleaningIcon`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests must assert that `women-safety` requests are flagged as urgent and receive immediate confirmation.
- Tests must assert that `toilet`, `blanket`, and `pillow` render with appropriate ETA and request cards.


---

<!-- ============ FILE: BUILD/backlog/W1_A2_wakeup-alerts.md ============ -->

# A2 — Wake-up Alerts

**Wave 1. Runs in parallel with A1, A3, and B1. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Passengers sleeping on night trains risk missing their arrival station. The concept board assistant screen features a prepared request: *"Wake me up before destination"*. Assets `WakeUpAlarmIcon` and `BellAlertIcon` are drawn and ready in `src/components/icons/`.

### Honesty Invariant (Constitution §1, Invariant 4 & 7)
- **Honest capability disclosure**: The app cannot guarantee push notifications if background execution or notification permissions are missing. The UI must plainly disclose that alarms ring while the tab is active in the browser, with a simulated alert banner and audio chime trigger.
- **Deterministic trigger**: Alarms calculate remaining minutes deterministically from `session.clockMin` against the arrival schedule offset.

## Files you own

- `src/components/journey/WakeUpAlertCard.tsx` — new component allowing passenger to pick lead time (15 min, 30 min, 45 min), set/dismiss the alert, and view the active alarm state.
- `src/app/journey/[id]/WakeUpModal.tsx` — new modal/sheet triggered from the Journey Detail action bar or assistant quick link.
- `src/app/journey/[id]/JourneyDetailClient.tsx` — embed the `WakeUpAlertCard` in the journey timeline.
- `tests/unit/wakeup-alerts.test.tsx` — new unit test file.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `session.wakeUpAlerts`, `upsertWakeUpAlert`, `setWakeUpAlerts`.
- `src/domain/booking/types.ts` — `WakeUpAlert` interface.
- `src/i18n/en.json`, `src/i18n/hi.json` — `wakeup.*` keys.
- `src/components/icons/` — `WakeUpAlarmIcon`, `BellAlertIcon`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Alert can be configured and persisted in session.
  2. Alert triggers active state when simulated clock reaches lead-time threshold.
  3. Honest disclosure copy renders without false push notification claims.


---

<!-- ============ FILE: BUILD/backlog/W1_A3_pnr-lookup.md ============ -->

# A3 — PNR Status Lookup

**Wave 1. Runs in parallel with A1, A2, and B1. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

PNR status inquiry is the single most executed railway action in India. In Yaatri, PNR was previously only visible on confirmed tickets. This feature gives passengers a dedicated PNR search and tracking surface.

Assets assigned in `00_MASTER_PLAN.md` §3: `PnrIcon` and `TicketIcon` in `src/components/icons/`.

### Binding Invariant (Constitution §1, Invariant 4 & 7)
- **Honest PNR resolution**: Only simulated demo PNRs (and the current session's booking PNRs) resolve to journey tickets.
- Any unsimulated or unknown PNR must render an honest "PNR not found in this demo" message (`pnr.notFoundTitle` and `pnr.notFoundMeaning`), explaining that this is an independent prototype and live CRIS/IRCTC servers are not queried. Never invent a fake chart or fake status.

## Files you own

- `src/app/pnr/page.tsx` — new route for standalone PNR search.
- `src/app/pnr/PnrLookupClient.tsx` — interactive 10-digit PNR input, recent lookups list, and resolved ticket card.
- `src/components/rail/PnrStatusCard.tsx` — display card for resolved PNR details (train, date, boarding, coach/berth, chart status).
- `tests/unit/pnr-lookup.test.tsx` — new unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `session.pnrLookups`, `addPnrLookup`.
- `src/domain/booking/types.ts` — `PnrLookupRecord`, `Ticket`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `pnr.*` keys.
- `src/components/icons/` — `PnrIcon`, `TicketIcon`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Valid 10-digit demo PNR resolves correctly to ticket details.
  2. Unknown PNR renders honest empty state without throwing or fabricating data.
  3. Lookup history is added to `session.pnrLookups`.


---

<!-- ============ FILE: BUILD/backlog/W1_B1_travel-history.md ============ -->

# B1 — Travel History

**Wave 1. Runs in parallel with A1, A2, and A3. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Travel history represents Stage 11 of the 11-stage journey lifecycle. On `/account`, the placeholder previously stated: *"Counts reflect this demo session — one simulated journey, not a travel history database."*

This brief replaces that placeholder with a deterministic travel history surface under `/account/history` displaying completed journeys, total distance travelled, and ticket summaries.

Assets assigned in `00_MASTER_PLAN.md` §3: `TicketIcon` and `StationIcon`.

### Binding Invariant
- **Determinism**: Travel records derive deterministically from past demo journeys.
- **Independence & Accuracy**: Preserves independence disclaimer and clear simulated indicators.

## Files you own

- `src/app/account/history/page.tsx` — new route under `/account`.
- `src/app/account/history/TravelHistoryList.tsx` — interactive past journeys list with download ticket summary action.
- `src/components/account/PastJourneyCard.tsx` — component rendering completed journey route, date, passengers, and distance.
- `tests/unit/travel-history.test.tsx` — new unit tests.
- `src/app/account/page.tsx` — one additive edit linking to `/account/history`.

## Files you read (frozen by Wave 0)

- `src/lib/demo-view-models.ts` — `frontend.travelHistory`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `history.*` keys.
- `src/components/shell/nav-items.ts` — `ACCOUNT_SUB_NAV_ITEMS`.
- `src/components/icons/` — `TicketIcon`, `StationIcon`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Travel history page renders past completed journeys deterministically.
  2. Summary distance calculations are correct and formatted with units.
  3. Clicking download ticket summary generates the simulated receipt.


---

<!-- ============ FILE: BUILD/backlog/W2_B2_coach-berth-selection.md ============ -->

# B2 — Coach and Berth Selection

**Wave 2. Runs in parallel with B3, B4, and B5. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Passengers booking train tickets want visual clarity on coach layouts and berth positions (Lower, Middle, Upper, Side Lower, Side Upper, Window).

Assets assigned in `00_MASTER_PLAN.md` §3: `CoachIcon`, `BerthIcon`, `TrainIcon`, plus the 6 berth SVG illustrations located in `public/images/berths/`.

### Binding Invariant
- **Honest berth preference**: The UI allows selecting coach and berth preferences, saving them into `draft.coachPreference` and `draft.berthPreference`.
- **Charting disclaimer**: The UI must clearly disclose that specific berth numbers are assigned during charting preparation by Indian Railways algorithms, avoiding false guarantees of specific berth allocations.

## Files you own

- `src/components/booking/CoachSelector.tsx` — coach type selector (Sleeper, AC 3-Tier, AC 2-Tier, etc.) with layout preview.
- `src/components/booking/BerthMap.tsx` — visual interactive seat map rendering berth SVGs and selection states.
- `src/app/book/[draftId]/passengers/CoachBerthSection.tsx` — integrated preference block in the passenger step.
- `tests/unit/coach-berth-selection.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `draft.coachPreference`, `draft.berthPreference`, `saveDraft`.
- `src/domain/booking/types.ts` — `BookingDraft`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `coach.*` keys.
- `src/components/icons/` — `CoachIcon`, `BerthIcon`, `TrainIcon`.
- `public/images/berths/*` — SVG berth diagrams.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Berth preferences update `draft.berthPreference` and `draft.coachPreference`.
  2. Visual berth map renders corresponding SVGs for each class.
  3. Allocation disclaimer is rendered.


---

<!-- ============ FILE: BUILD/backlog/W2_B3_return-journeys.md ============ -->

# B3 — Return Journeys

**Wave 2. Runs in parallel with B2, B4, and B5. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

The concept board's search surface (`design/ui-concept-10-screens.png`) features "One Way / Return / Multi City" tabs. In Round 1, these tabs were deliberately omitted because they led nowhere.

This brief implements round-trip search, return journey date picker, and coupled outbound/return train result presentation.

### Binding Invariant
- **Preserved state**: `session.searchSelection.tripType = 'return'` and `searchSelection.returnDate` store the return selection without altering one-way behavior when unset.
- **Date ordering**: Return date must be strictly on or after departure date.

## Files you own

- `src/components/plan/TripTypeTabs.tsx` — tab switcher between One Way, Return, Multi City.
- `src/components/plan/ReturnDatePicker.tsx` — return date selection field with validation.
- `src/app/plan/results/ReturnJourneyView.tsx` — side-by-side or stacked outbound + inbound train options.
- `tests/unit/return-journeys.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `searchSelection`, `setSearchSelection`.
- `src/domain/rail/types.ts` — `SearchSelection`, `TripType`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `trip.*` keys.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Selecting Return tab activates return date picker.
  2. Return date before departure date triggers validation message.
  3. One-way searches continue to execute identically.


---

<!-- ============ FILE: BUILD/backlog/W2_B4_multi-city.md ============ -->

# B4 — Multi-City Journeys

**Wave 2. Runs in parallel with B2, B3, and B5. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Passengers planning multi-stop railway itineraries (e.g. Mumbai → Surat → Ahmedabad → Delhi) need to chain journey legs into a unified itinerary plan.

### Binding Invariant
- **Strict chronologic chaining**: Leg `n+1` origin must connect from or relate to leg `n` destination, and leg `n+1` date must be on or after leg `n` date.
- **Max 3 legs**: Preserves mobile viewport constraints and clean search execution.

## Files you own

- `src/components/plan/MultiCityLegBuilder.tsx` — interactive builder allowing passengers to add, remove, and swap up to 3 journey legs.
- `src/components/plan/LegSummaryCard.tsx` — summary of intermediate stopovers and transit times.
- `src/app/plan/results/MultiCityResultsView.tsx` — results viewer showing trains for each successive leg.
- `tests/unit/multi-city.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `searchSelection.legs`, `setSearchSelection`.
- `src/domain/rail/types.ts` — `SearchLeg`, `SearchSelection`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `trip.*` keys.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Adding a second leg correctly populates `searchSelection.legs`.
  2. Inverted dates across consecutive legs display validation alert.
  3. Removing a leg updates the array without state corruption.


---

<!-- ============ FILE: BUILD/backlog/W2_B5_rail-madad.md ============ -->

# B5 — Rail Madad / Grievance Management

**Wave 2. Runs in parallel with B2, B3, and B4. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Rail Madad is the official Indian Railways grievance portal for onboard cleanliness, catering, safety, and staff assistance complaints.

Assets assigned in `00_MASTER_PLAN.md` §3: `SupportIcon`, `RefundIcon`, `SafetyIcon`.

### Binding Invariant
- **Context auto-attachment**: When filed during an active journey, the grievance automatically inherits train number, coach, berth, and PNR without asking the passenger to type them.
- **Honest status tracking**: Updates render chronological progress (`REGISTERED` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED`) using `RailProgress`.

## Files you own

- `src/app/account/grievances/page.tsx` — dedicated grievances dashboard.
- `src/app/account/grievances/GrievanceForm.tsx` — complaint filing form with incident categories (cleanliness, electrical, catering, staff, safety).
- `src/components/account/GrievanceCard.tsx` — complaint card with reference tracking number and status badge.
- `tests/unit/rail-madad.test.tsx` — unit tests.
- `src/app/account/page.tsx` — one additive entry linking to Rail Madad.

## Files you read (frozen by Wave 0)

- `src/domain/grievance/types.ts` — `GrievanceRecord`, `GrievanceCategory`, `GrievanceStatus`.
- `src/store/session.ts` — `session.grievances`, `addGrievance`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `grievance.*` keys.
- `src/components/shell/nav-items.ts` — `ACCOUNT_SUB_NAV_ITEMS`.
- `src/components/icons/` — `SupportIcon`, `RefundIcon`, `SafetyIcon`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Submitting grievance creates unique reference number and adds to store.
  2. Active journey context is auto-filled when journey is active.
  3. Status updates render accurately with `RailProgress`.


---

<!-- ============ FILE: BUILD/backlog/W3_B6_wallet.md ============ -->

# B6 — Wallet

**Wave 3. Runs in parallel with B7 (loyalty) and C5 (deep TDR). Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding here, and this is the wave where it bites hardest.**

---

## Why this exists

The concept board's tenth screen (`design/ui-concept-10-screens.png`, "Profile / Journey Hub") shows a "Quick Access" row on the profile hub with four tiles: **My Tickets · Wallet · Loyalty · Profile**. `00_MASTER_PLAN.md` §3 assigns this feature the icon assets `PaymentIcon` and `RefundIcon`, already built at `src/components/icons/PaymentIcon.tsx` / `RefundIcon.tsx`.

`02_SPEC.md` §9 lists "wallet ledger" in the Round-1 cut list — cut only because Round 1 had to ship the five signature moments first, not because it is a bad idea. It is now in scope.

This is a **money surface**. `00_MASTER_PLAN.md` §1 invariant 1 and invariant 4 are the two that bite: a balance that could be stale must say when it was last known, and a wallet transaction whose settlement state is not yet known must render as **unknown**, never as "failed" — and never with a retry that could double-process it. The whole point of this product is that unknown is not failure; this is the second surface (after payment recovery) where a judge can see that thesis applied somewhere new.

## Files you own — exclusive to this brief

- `src/domain/wallet/types.ts` — Wave 0 leaves this as an empty scaffold; you fill it in.
- `src/domain/wallet/machine.ts` — new file.
- `src/domain/wallet/service.ts` — new file, optional (deterministic derivation helpers, mirroring `src/domain/rail/service.ts`'s role — only add it if `demo-view-models.ts`'s `frontend.wallet` genuinely doesn't cover what the screen needs; see §2).
- `src/mocks/fixtures/wallet.ts` — new file, optional (e.g. quick-topup presets). Only add it if you need static catalog data; transactions themselves are scenario-derived, not fixture data.
- `src/app/account/wallet/page.tsx` — new route.
- `src/app/account/wallet/WalletLedger.tsx` — new file (the page's client component, following the `page.tsx` + colocated `PascalCase.tsx` pattern used throughout `src/app/journey/[id]/*`).
- `tests/unit/wallet.test.tsx` — new file.
- `src/app/account/page.tsx` — **one additive edit only**, described in §5. This is the one shared file this brief may touch; nothing else in it changes.

Everything else is forbidden, including every file listed in the next section.

## Files you must read but not edit

Frozen by Wave 0, consumed read-only:

- `src/store/session.ts` — read the `wallet` slice shape and whatever setter action Wave 0 added for it (it will follow the existing `setFoodCart` / `upsertServiceRequest` naming pattern — call it, do not add a new one).
- `src/i18n/en.json`, `src/i18n/hi.json` — use the `wallet.*` keys Wave 0 added, via `useT()` (`src/lib/use-t.ts`). Do not invent a local copy table the way `src/app/account/page.tsx` currently does — that page predates the shared i18n catalogue's coverage of this surface; your new page does not need that excuse.
- `src/lib/demo-view-models.ts` — read whatever `frontend.wallet` shape Wave 0 added to `DemoFrontendReadyState`. If it fully covers balance + transaction list, consume it as-is. If it only covers the balance and not per-transaction state, derive the rest yourself in your own files by reading `session.wallet.transactions` directly from the store and running it through your own `src/domain/wallet/machine.ts` — do not edit `demo-view-models.ts` to add it.
- `src/mocks/scenarios/scenarios.ts` — Wave 0's gate commits to adding "a wallet with a pending transaction" scenario. Read it to find which scenario id seeds that state; do not add your own.
- `src/domain/shared/primitives.ts` — `Paise`, `Observed`, `formatINR`. You will use these directly, not reimplement them.

Never read `_archive/`. `BUILD/01`–`06` plus this backlog are authoritative.

**Do not touch, under any circumstance:** `src/domain/services/{machine,types}.ts`, `src/domain/shared/schemas.ts`, `src/components/shell/nav-items.ts`, `src/mocks/scenarios/{types,derive}.ts`, and the shared test files `tests/unit/frontend-route-smoke.test.tsx`, `tests/unit/screens.test.tsx`, `tests/unit/e2e-flows.test.tsx`, `tests/unit/judge-path-simulation.test.tsx`. Every one of these is either frozen after Wave 0 or shared across every wave's builders; an edit from this brief would silently corrupt work seven other agents are doing this week. Your own `tests/unit/wallet.test.tsx` is where your coverage goes.

## 1. Components and primitives to reuse

Do not invent new versions of any of these:

- `Freshness` (`src/components/rail`) — every balance display. This is the literal mechanism for invariant 4's "say when it was last known."
- `RailProgress` (vertical orientation) — a transaction's lifecycle (`Requested ━ Processing ━ Settled`), the same primitive `RefundTimeline.tsx` uses for the refund rail. Do not build a second progress component.
- `Pill` (`src/components/ui`) — transaction status badges. Add no new `PillTone`; reuse `info` for pending/unknown and `cnf`/`cancelled` where they honestly apply, or render the unknown state as plain text next to `Freshness` if no tone fits — never invent a new colour to represent "unknown."
- `EmptyState`, `ErrorState`, `Button`, `Skeleton` (`src/components/ui`) — the standard states. `ErrorState` cannot be given "something went wrong" alone; it requires `preserved` and a next action, same as everywhere else in this codebase.
- `formatINR` (`src/domain/shared/primitives`) — every money display. Never a `₹` string built by hand, never a float.
- `PaymentIcon`, `RefundIcon` (`src/components/icons`) — the two assets named for this feature.
- The page shell pattern (`mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6`) used identically across `account/page.tsx`, `RefundTimeline.tsx`, `CancellationForm.tsx`.

## 2. Domain model

`src/domain/wallet/types.ts`:

```ts
export interface WalletTransaction {
  readonly id: DemoId<'wallettxn'>;
  readonly idempotencyKey: string;
  readonly kind: 'topup' | 'debit' | 'refund_credit';
  readonly amountP: Paise;
  readonly state: WalletTxnState;
  readonly at: IsoInstant;
  /** e.g. "12951 Mumbai Rajdhani fare" or "Wallet top-up" — never empty. */
  readonly note: string;
}
```

`src/domain/wallet/machine.ts` — a `defineMachine` table (same primitive as `bookingMachine`, `serviceMachine`; import from `src/domain/shared/machine.ts`) with **exactly the same shape of guarantee** as `bookingMachine`'s `PAYMENT_UNKNOWN`:

- States at minimum: `PENDING`, `UNKNOWN`, `SETTLED`, `REVERSED`.
- `UNKNOWN` has exactly one outward event (`reconcile` → `RECONCILING` → `SETTLED` or `REVERSED`), mirroring `src/domain/booking/machine.ts`'s `PAYMENT_UNKNOWN` row exactly. There is no event from `UNKNOWN` or `PENDING` to anything you name `FAILED`. A wallet debit that could not be confirmed is not a failure — it is unresolved, exactly like `PAYMENT_UNKNOWN`.
- Write a test in `tests/unit/wallet.test.tsx` asserting this by calling `walletMachine.reachableFrom('UNKNOWN')` and asserting the result never contains a state that reads as failure — the same style of assertion `booking-machine.test.ts` already uses for `bookingMachine`.

The balance itself: read `frontend.wallet` (Wave 0's addition to `DemoFrontendReadyState`) if it already wraps the number in `Observed<Paise>`. If it does not, wrap it yourself in your own page code using `observed()` from primitives — never render a bare number with no `updatedAt`.

## 3. Screen

Route: `/account/wallet`. Reached from the tile added in §5.

States: loading (Skeleton) · balance + ledger (ready) · empty ledger (no transactions yet — `EmptyState`, action "Plan a journey") · a transaction in `UNKNOWN`/`PENDING` state present in the ledger.

Content, top to bottom:

1. Balance, `formatINR`, with `Freshness` immediately beneath it.
2. A "Top up" primary action — simulated only, one denomination picker (Chip group, e.g. ₹100/₹200/₹500), one `Button variant="primary"`. The resulting transaction is idempotency-keyed off a value derived from the chosen amount and the current demo clock minute (same derivation style as `demoId()` / `PaymentAttempt.idempotencyKey` elsewhere) so tapping twice before the first completes cannot create two top-ups.
3. Transaction list, newest first, each row: kind, amount, `RailProgress` (vertical) or a short label + `Freshness`, and for a genuinely `UNKNOWN`/`PENDING` row: the literal word **"Unknown"** (never "Failed"), the same "money may have moved, we are checking" register the recovery screen (`Mobile-Recovery` pattern, `src/domain/booking/machine.ts` `paymentCopy()`) already uses — and **no retry affordance on that row**. If you want a "Check status" action, it may only ever call `reconcile`, never re-attempt the top-up itself.

## 4. Honesty constraints specific to this feature

- Money is `Paise`, always. `wallet.balanceP`, every `WalletTransaction.amountP` — integers, never a float, never a bare `number` in a prop without the branded type.
- A stale balance says so via `Freshness`, using the same `staleAfterMin` convention already established (5 minutes default).
- An `UNKNOWN`/`PENDING` transaction never renders the word "Failed," never offers a second "Top up" button that could double-charge while it is unresolved, and its only next action is a status check that maps to the machine's `reconcile` event.
- Nothing here is a real payment gateway. The top-up control's copy must make "Simulated" legible without relying on colour alone (invariant from `02_SPEC.md` §8 — no colour-only status).

## 5. The one shared-file edit: `src/app/account/page.tsx`

This brief owns the **only** edit any Wave 3 feature makes to the account hub. B7 (loyalty) explicitly does not touch this file — you add its entry point too, because the concept board draws Wallet and Loyalty as one adjacent tile pair on the same "Quick Access" row, and two builders editing the same file in parallel is exactly the failure mode `00_MASTER_PLAN.md` §0 exists to prevent.

Add one new section (matching the existing `<section aria-label=... className="rounded-xl border border-divider bg-white p-4">` pattern already used for Profile/Passengers/Trips/Ticket/Refund/Grievances) containing exactly two link tiles: **Wallet** → `/account/wallet`, **Loyalty** → `/account/loyalty`. Do this as a pure addition — do not reorder, rename, or restructure any existing section, and do not touch the `COPY` table's existing keys (adding two new ones for your two tile labels is fine).

B7's page at `/account/loyalty` will exist by the time this wave lands; a `Link` to it compiles and renders correctly regardless of build order within the wave. If `/account/loyalty` is genuinely missing when you finish, that is a gap to report to the orchestrator — do not build loyalty's screen yourself to compensate.

## Acceptance criteria

- `tests/unit/wallet.test.tsx` renders `/account/wallet` via `WalletLedger` (or `page.tsx`) directly (mock `next/navigation` per the existing convention in `tests/unit/journey-services.test.tsx`) and asserts **real derived content**: a formatted rupee balance (`formatINR` output, not a placeholder), at least one transaction's real amount and kind, and — using the `wallet_pending` (or whichever id Wave 0 seeded) scenario — that the pending transaction's row shows the literal text "Unknown" and does **not** show "Failed" anywhere on the page.
- A machine test asserting `UNKNOWN`/`PENDING` never reaches a failure-named state.
- A test asserting a second top-up tap with an unresolved first top-up does not create two transactions (idempotency).
- `account/page.tsx`'s existing tests (wherever `screens.test.tsx` or `frontend-route-smoke.test.tsx` cover it) still pass unmodified — your addition must be purely additive.

## UI polish

Deferred by user decision. Build the states correctly and consistently with existing primitives; do not spend time refining spacing, colour or typography beyond what the primitives already give you for free.

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline is **364 tests across 29 files** (`00_MASTER_PLAN.md` §4) — it may only grow. If `cancel-refund.test.tsx`, `judge-path-simulation.test.tsx`, or `screens.test.tsx` time out under parallel load, that is documented CPU contention (§4) — confirm by rerunning in isolation and say so explicitly rather than treating it as your bug.


---

<!-- ============ FILE: BUILD/backlog/W3_B7_loyalty.md ============ -->

# B7 — Loyalty

**Wave 3. Runs in parallel with B6 (wallet) and C5 (deep TDR). Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding here.**

---

## Why this exists

The concept board's tenth screen (`design/ui-concept-10-screens.png`, "Profile / Journey Hub") draws a "Quick Access" row on the profile hub with four tiles: **My Tickets · Wallet · Loyalty · Profile**. `00_MASTER_PLAN.md` §3 assigns this feature the same icon assets as wallet — `PaymentIcon`, `RefundIcon` (already built at `src/components/icons/`) — since loyalty redemption is, structurally, another small ledger next to the wallet.

`02_SPEC.md` §9 lists "loyalty" in the Round-1 cut list — cut for time, not for merit. It is now in scope.

Grouped with wallet and TDR under `00_MASTER_PLAN.md` §1's "new money surfaces" note: invariant 1 and invariant 4 apply here too, specifically wherever loyalty touches money — a points balance that could still change (pending crediting, a possible reversal) must say so, and any rupee-equivalent value a redemption implies must be real `Paise`, never a decorative float.

## Files you own — exclusive to this brief

- `src/domain/loyalty/types.ts` — Wave 0 leaves this as an empty scaffold; you fill it in.
- `src/domain/loyalty/tiers.ts` — new file: pure functions deriving tier from points (see §2). Prefer this over a full `defineMachine` unless you find you actually need transition guards — a tier is a derived read, not something a screen requests a transition into.
- `src/mocks/fixtures/loyalty.ts` — new file, optional (a small static redemption catalog — "500 points → ₹50 fare credit," etc. — if you build redemption; skip it if you keep the surface to balance + history for this pass).
- `src/app/account/loyalty/page.tsx` — new route.
- `src/app/account/loyalty/LoyaltyProgress.tsx` — new file (page's client component).
- `tests/unit/loyalty.test.tsx` — new file.

Everything else is forbidden. In particular: **`src/app/account/page.tsx` is not yours.** B6 (wallet) owns the one additive edit to that file this wave and adds your entry tile (`/account/loyalty`) as part of its own brief, because the concept board draws Wallet and Loyalty as one adjacent tile pair — two builders editing the same shared file in parallel is exactly what `00_MASTER_PLAN.md` §0 forbids. Build only the destination screen. If the tile pointing at `/account/loyalty` is missing when you finish, that is a gap to report to the orchestrator, not something to fix by editing `account/page.tsx` yourself.

## Files you must read but not edit

Frozen by Wave 0, consumed read-only:

- `src/store/session.ts` — read the `loyalty` slice (`{ points: number, tier: string }` per Wave 0's brief) and whatever setter action Wave 0 added for it. Call it; do not add a new one.
- `src/i18n/en.json`, `src/i18n/hi.json` — use the `loyalty.*` keys via `useT()` (`src/lib/use-t.ts`). Do not build a local copy table.
- `src/lib/demo-view-models.ts` — read whatever `frontend.loyalty` ("loyalty standing") shape Wave 0 added to `DemoFrontendReadyState`. Consume it; if it does not cover something you need (e.g. a points-history list), derive that yourself in your own files from `session.loyalty` directly, following the same pattern as B6's wallet ledger — never edit this file.
- `src/domain/shared/primitives.ts` — `Paise`, `Observed`, `formatINR`.

Never read `_archive/`.

**Do not touch, under any circumstance:** `src/app/account/page.tsx`, `src/domain/services/{machine,types}.ts`, `src/domain/shared/schemas.ts`, `src/components/shell/nav-items.ts`, `src/mocks/scenarios/{types,scenarios,derive}.ts`, and the shared test files `tests/unit/frontend-route-smoke.test.tsx`, `tests/unit/screens.test.tsx`, `tests/unit/e2e-flows.test.tsx`, `tests/unit/judge-path-simulation.test.tsx`.

## 1. Components and primitives to reuse

- `RailProgress` (horizontal) — tier progress ("Silver · 340 / 500 to Gold"), the same primitive that drives booking steps and the journey rail elsewhere. Do not build a bespoke progress bar.
- `Pill` — tier badge. Reuse the `info` tone; do not invent a new tone per tier (four new colours for four tiers is exactly the kind of scope creep `00_MASTER_PLAN.md` §5's "UI polish is explicitly deferred" exists to head off).
- `Freshness` — anywhere a points balance could still change (see §3).
- `EmptyState`, `ErrorState`, `Button` (`src/components/ui`).
- `formatINR` — the moment you show any rupee-equivalent of points, and only via this.
- `PaymentIcon`, `RefundIcon` (`src/components/icons`).
- The standard page shell (`mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6`).

## 2. Domain model

`src/domain/loyalty/types.ts`:

```ts
export const LOYALTY_TIERS = ['bronze', 'silver', 'gold', 'platinum'] as const;
export type LoyaltyTier = (typeof LOYALTY_TIERS)[number];

export interface LoyaltyEntry {
  readonly id: DemoId<'loyaltyentry'>;
  readonly kind: 'earn' | 'redeem';
  readonly points: number;
  readonly journeyId: DemoId<'journey'> | null;
  readonly at: IsoInstant;
  readonly note: string;
  /** Only present for 'earn': a journey's points are not final until completion. */
  readonly pending?: boolean;
}
```

Do not model `tier` as a bare `string` in your own new types even though the session slice's raw shape uses one (`{ points: number, tier: string }` per Wave 0) — narrow it to `LoyaltyTier` at the boundary where you read it out of the store, the same way the rest of this codebase never lets a stringly-typed value travel further than it has to.

`src/domain/loyalty/tiers.ts` — a pure, deterministic function `tierForPoints(points: number): LoyaltyTier` plus `pointsToNextTier(points: number): number | null` (null at the top tier). No `Math.random()`, no wall-clock reads — same constraint as everything else in this build (`00_MASTER_PLAN.md` §1 invariant 3).

## 3. Screen

Route: `/account/loyalty`. Reached from the tile B6 adds to `/account`.

States: loading (Skeleton) · standing + history (ready) · no history yet (`EmptyState`).

Content, top to bottom:

1. Current tier (`Pill`) and points balance.
2. Progress toward the next tier: `RailProgress` (horizontal) or a simple labelled bar built from the same design tokens — points earned vs. points needed, with the exact number remaining stated in text (never just a bar with no number, per `02_SPEC.md` §3's "code always first, meaning always second" grammar — here the grammar is "current standing, then what's next").
3. Points history, newest first. Any `earn` entry still `pending: true` (points credited but the journey has not yet completed, so the credit could still be reversed) must carry `Freshness` and a short honest note — "Pending until your journey completes" — never presented identically to a settled entry.
4. If you build redemption from `src/mocks/fixtures/loyalty.ts`: any listed reward's rupee-equivalent value renders via `formatINR` from a real `Paise` field, never a decorative "≈ ₹50" string assembled from a float.

## 4. Honesty constraints specific to this feature

- A pending points credit is not the same as a settled one, visually and textually — this is invariant 4 ("unknown is first-class, never defaulted") applied to a lower-stakes surface than payment, but the same rule: do not fold "might still change" into a number that reads as final.
- Any rupee-equivalent of points is `Paise`, formatted via `formatINR`. Never a float rupee value anywhere in this feature's code.
- No fabricated confidence or percentage on "how close to the next tier" beyond the literal points-remaining number — this mirrors invariant 4's ban on fake precision (`02_SPEC.md` §3's "never a percentage" rule for waitlist confidence; the same discipline applies here even though loyalty tiers are not a waitlist).
- Nothing here implies a real partnership, real redemption catalog, or real monetary instrument. If you add a redemption catalog, its copy must be legible as simulated, not relying on colour alone.

## Acceptance criteria

- `tests/unit/loyalty.test.tsx` renders `/account/loyalty` (mock `next/navigation` per the convention in `tests/unit/journey-services.test.tsx`) and asserts real derived content: the actual tier label, the actual points balance, and — using whichever scenario seeds a pending points entry (check Wave 0's scenario additions; if none seeds one, construct the loyalty state directly via `useSessionStore.setState` in the test) — that a pending entry is visibly distinguished from a settled one in the rendered text, not just in a `data-` attribute nobody reads.
- A `tiers.ts` test asserting `tierForPoints` is a pure function of its input across the tier boundaries (no off-by-one at a threshold).
- If a redemption catalog exists, a test asserting its displayed rupee value matches `formatINR` output for the underlying `Paise` field exactly.

## UI polish

Deferred by user decision. Build the states correctly; do not spend time on visual refinement beyond what the existing primitives already provide.

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline is **364 tests across 29 files** — it may only grow. If `cancel-refund.test.tsx`, `judge-path-simulation.test.tsx`, or `screens.test.tsx` time out under parallel load, that is documented CPU contention (`00_MASTER_PLAN.md` §4) — confirm by rerunning in isolation and say so explicitly rather than treating it as your bug.


---

<!-- ============ FILE: BUILD/backlog/W3_C5_deep-tdr.md ============ -->

# C5 — Deep TDR (Ticket Deposit Receipt)

**Wave 3. Runs in parallel with B6 (wallet) and B7 (loyalty). Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding here, and this is the wave where it bites hardest.**

---

## Why this exists

`01_BRIEF.md` §6 names TDR explicitly as one of the six disconnected things a real IRCTC journey scatters across portals — "PNR, catering, cancellation, TDR, live status or grievance" — and lists "deep TDR" in the cut list (§6, and again `02_SPEC.md` §9) as something cut only for Round-1 time pressure, not for lack of merit. `00_MASTER_PLAN.md` §3 names it plainly: "the full Ticket Deposit Receipt flow."

A TDR is what a passenger files when a confirmed e-ticket could not be used and the normal cancel-for-refund path does not apply cleanly — the train was cancelled, ran more than 3 hours late and they chose not to travel, an AC coach failed, a waitlisted ticket never confirmed and they did not travel, or similar. It is filed against a specific booking, reviewed, and resolved days later — the review window is exactly the kind of prolonged "we don't know yet" state this product's whole thesis is built to handle honestly.

`00_MASTER_PLAN.md` §1's closing note groups TDR with wallet, loyalty and refunds as a "new money surface": invariant 1 and invariant 4 apply directly. A TDR under review is not a rejection. Rendering "Under review" as "Rejected" before the machine has actually reached that state would be the exact same lie invariant 1 forbids for payment — just relocated to a new screen.

## Files you own — exclusive to this brief

- `src/domain/tdr/types.ts` — new file (no Wave 0 scaffold exists for this domain — Wave 0's scaffold list is `{wallet,loyalty,discover,stay,bus,grievance}`, and TDR is not on it; you create this domain from scratch, entirely your own, which is exactly why it carries no collision risk).
- `src/domain/tdr/machine.ts` — new file.
- `src/app/journey/[id]/tdr/page.tsx` — new route.
- `src/app/journey/[id]/tdr/TdrRequestForm.tsx` — new file (page's client component, following the `page.tsx` + colocated component pattern of `journey/[id]/cancel/` and `journey/[id]/refund/`).
- `tests/unit/tdr.test.tsx` — new file.
- `src/app/journey/[id]/JourneySpace.tsx` — **one additive edit only**, described in §5. This is the only shared file this brief touches.

Everything else is forbidden.

## Files you must read but not edit

Frozen by Wave 0, consumed read-only:

- `src/store/session.ts` — read the `tdrRequests` slice (a list, per Wave 0's brief) and whatever setter action Wave 0 added. Call it; do not add a new one.
- `src/i18n/en.json`, `src/i18n/hi.json` — use the `tdr.*` keys via `useT()`.
- `src/lib/demo-view-models.ts` — Wave 0's own brief lists what it adds to `DemoFrontendReadyState` ("wallet balance, loyalty standing, travel history, active wake-up alerts, open grievances") and **TDR is not in that list.** Do not expect a `frontend.tdr` field. Read `frontend.activeJourney`, `frontend.ticket`, `frontend.paymentAttempt` and `frontend.now` (all already present) and combine them with `session.tdrRequests` read directly from the store inside your own `TdrRequestForm.tsx` — exactly the way `CancellationForm.tsx` computes its own cancellation estimate locally rather than expecting the view model to do it. Never edit `demo-view-models.ts` to add a field.

Existing, not frozen by Wave 0, but **owned by other work and not yours to restructure** — read for pattern only:

- `src/app/journey/[id]/cancel/CancellationForm.tsx` and `src/app/journey/[id]/refund/RefundTimeline.tsx` — your closest structural analogues. Read both fully before writing `TdrRequestForm.tsx`; you are building the third member of this family (cancel / refund / TDR), and it should look like it belongs next to them, not like a different feature team built it.
- `src/domain/resolve/types.ts`, `src/domain/resolve/machine.ts` — `Cancellation`, `Refund`, `CancellationState`, `RefundState`. Do not import from these for your own domain types (TDR is its own domain, per above), but your `TdrRequest` type should carry the same sentence shape these do: what happened → current state → money impact → timeline → next action.

Never read `_archive/`.

**Do not touch, under any circumstance:** `src/app/account/page.tsx` (B6 owns the one Wave 3 edit to it, for wallet/loyalty tiles — TDR's entry point is journey-scoped, not account-scoped, so it does not belong there anyway), `src/app/journey/[id]/cancel/*`, `src/app/journey/[id]/refund/*`, `src/domain/services/{machine,types}.ts`, `src/domain/shared/schemas.ts`, `src/components/shell/nav-items.ts`, `src/mocks/scenarios/{types,scenarios,derive}.ts`, and the shared test files `tests/unit/frontend-route-smoke.test.tsx`, `tests/unit/screens.test.tsx`, `tests/unit/e2e-flows.test.tsx`, `tests/unit/judge-path-simulation.test.tsx`, `tests/unit/cancel-refund.test.tsx`.

## 1. Components and primitives to reuse

- `TicketCard` (`src/components/journey`) — show the ticket the TDR is being filed against, exactly as `CancellationForm.tsx` does.
- `RailProgress` (vertical) — the TDR's own lifecycle rail (`Filed ━ Under review ━ Outcome`), same primitive as the refund rail.
- `Pill` — passenger/ticket status badges, reusing `passengerBadge()`'s tone mapping style from `CancellationForm.tsx` (do not duplicate its exact function — write your own small equivalent scoped to your file, since you may not import from `cancel/CancellationForm.tsx`, which is not yours to depend on as a module boundary).
- `Freshness` — on the TDR's current state, always.
- `EmptyState`, `ErrorState`, `Button` (`src/components/ui`).
- `formatINR` — any refund estimate the TDR implies.

## 2. Domain model

`src/domain/tdr/types.ts`:

```ts
export const TDR_REASONS = [
  'train_cancelled',
  'train_late_over_3h',
  'ac_failure',
  'waitlisted_not_travelled',
  'party_partially_travelled',
] as const;
export type TdrReason = (typeof TDR_REASONS)[number];

export interface TdrRequest {
  readonly id: DemoId<'tdr'>;
  readonly idempotencyKey: string;
  readonly bookingId: DemoId<'booking'>;
  readonly reason: TdrReason;
  readonly state: TdrState;
  readonly requestedAt: IsoInstant;
  /** Present once the machine reaches a terminal state — never fabricated earlier. */
  readonly estimatedRefundP: Paise | null;
}
```

`src/domain/tdr/machine.ts` — a `defineMachine` table (`src/domain/shared/machine.ts`) with states at minimum `NONE`, `FILED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`. Unlike `bookingMachine`'s `PAYMENT_UNKNOWN`, `REJECTED` here is a **legitimate terminal outcome**, not a forbidden word — a real TDR can genuinely be rejected. The invariant is narrower and just as strict: **`REJECTED` may only be shown once the machine has actually transitioned into it.** `UNDER_REVIEW` must never render copy that reads as a rejection, a hint of a rejection, or a probability of one. There is no "likely to be rejected" — that would be inventing the exact fake confidence invariant 4 forbids.

Filing is idempotency-keyed off the booking id (one TDR per booking in this demo, mirroring `Cancellation.idempotencyKey`) — a second "File a TDR" tap for the same booking while one is already `FILED`/`UNDER_REVIEW` must not create a second request. Follow `CancellationForm.tsx`'s pattern of short-circuiting to a "already in progress" view when `frontend`-derived state shows one exists (see §3, second bullet).

## 3. Screen

Route: `/journey/[id]/tdr`. Gate exactly like `CancellationForm.tsx` and `RefundTimeline.tsx` do — in this order:

1. `!store.demoJourneyActive` → `EmptyState`, "No active journey," action to `/plan`.
2. `frontend.kind === 'unavailable'` → `ErrorState` with `frontend.error.message` and `preserved`.
3. `frontend.ticket.kind !== 'available'` → `ErrorState`, honest per ticket kind ("still checking" vs "no ticket to cancel" — same two-way split `CancellationForm.tsx` already makes).
4. An existing `TdrRequest` for this booking already in `session.tdrRequests` → short-circuit straight to the status view (rail + current state + estimated refund if terminal), with **no** form to file another one.
5. Otherwise: the filing form — ticket summary, reason picker (`Select` or a `Chip` group over `TDR_REASONS`, each with a plain-language label via `tdr.*` i18n keys, never the raw enum shown to a passenger), one `Button variant="primary"` "File TDR request," disabled until a reason is chosen.

On submit: create the `TdrRequest` in `FILED` state, immediately advance it through the machine to `UNDER_REVIEW` (mirroring how a real TDR is auto-acknowledged and then queued), and render the status view. A terminal outcome (`APPROVED`/`REJECTED`) is reached only through whatever scenario Wave 0 seeded ("a TDR under review," per its gate) — if that scenario's demo clock advances past a resolution point, your view must reflect it; if it does not, `UNDER_REVIEW` is the honest and complete state to show, indefinitely, exactly as `PAYMENT_UNKNOWN` never times out into a fabricated resolution.

## 4. Honesty constraints specific to this feature

- `UNDER_REVIEW` never renders as, or implies, `REJECTED`. No probability, no "likely," no colour that reads as a warning before the machine says so.
- `estimatedRefundP` is `null` until the machine reaches a terminal state — never show a number "in case" while review is ongoing. Once terminal, it is real `Paise`, formatted via `formatINR`.
- No duplicate filing: idempotency at the domain layer, not just a disabled button — the same discipline `04_ENGINEERING.md` §6 requires of payment.
- The reason a TDR was filed is always shown back to the user in plain language, never just as the enum key.

## 5. The one shared-file edit: `src/app/journey/[id]/JourneySpace.tsx`

Add exactly one new conditional link, following the existing pattern of the refund-update link at the bottom of the file (the `refund && isRefundOpen(refund.state)` block). Yours should read roughly: when the ticket is `available` and no `TdrRequest` already exists for this booking in `session.tdrRequests`, show a small link to `/journey/${activeJourney.id}/tdr` — "Travel didn't happen? File a TDR." This is a pure addition at the end of the existing JSX tree. Do not reorder, remove, or restructure any existing section (the offline banner, ticket card, route section, platform section, onboard-help grid, or the existing refund link) — `journey-services.test.tsx` and other suites already assert this file's current content, and your job is to extend it, not touch it.

## Acceptance criteria

- `tests/unit/tdr.test.tsx` renders the TDR flow end to end against a real scenario (mock `next/navigation` per the convention in `tests/unit/journey-services.test.tsx`): files a request, asserts it lands in `UNDER_REVIEW`, asserts the screen shows real derived content (the real PNR, the real reason label, not a placeholder), and asserts a second filing attempt does not create a second `TdrRequest`.
- A machine test asserting `REJECTED` is reachable only via an explicit terminal transition, and that no path exists from `UNDER_REVIEW` that a UI could accidentally read as a rejection while still under review (i.e. no state literally implies rejection short of `REJECTED` itself).
- A test asserting `JourneySpace.tsx`'s new link only appears when no TDR already exists for the booking, and that every pre-existing assertion about that file (offline banner, ticket, route, platform, onboard-help grid, refund link) still passes unmodified.

## UI polish

Deferred by user decision. Build the states correctly and consistently with existing primitives; do not spend time on visual refinement.

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline is **364 tests across 29 files** — it may only grow. If `cancel-refund.test.tsx`, `judge-path-simulation.test.tsx`, or `screens.test.tsx` time out under parallel load, that is documented CPU contention (`00_MASTER_PLAN.md` §4) — confirm by rerunning in isolation and say so explicitly rather than treating it as your bug.


---

<!-- ============ FILE: BUILD/backlog/W4_C1_discover.md ============ -->

# C1 — Discover & Destination Exploration

**Wave 4. Runs in parallel with C2, C3, C4, and C6. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Travel is about the destination. The Discover surface helps passengers explore tourist attractions, station culinary specialties, and heritage sights around their arrival station or across popular Indian Railways routes.

### Binding Invariant
- **Saved places bookmarking**: Passengers can bookmark places into `session.savedPlaces` with toggle persistence.
- **Station linkage**: Attractions link directly to station codes and display distance from station.

## Files you own

- `src/app/discover/page.tsx` — discover hub route.
- `src/app/discover/DiscoverFeed.tsx` — filterable feed of destination highlights and categories (heritage, nature, food, spiritual).
- `src/components/discover/AttractionCard.tsx` — place card with bookmark button, category pill, and distance.
- `tests/unit/discover.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/domain/discover/types.ts` — `SavedPlace`, `DestinationAttraction`.
- `src/store/session.ts` — `session.savedPlaces`, `toggleSavedPlace`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `discover.*` keys.
- `src/components/shell/nav-items.ts` — `DISCOVER_SUB_NAV_ITEMS`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Discover page renders attraction cards for seeded destination stations.
  2. Clicking bookmark toggles place in `session.savedPlaces`.
  3. Category filters update displayed cards without page reload.


---

<!-- ============ FILE: BUILD/backlog/W4_C2_tourism.md ============ -->

# C2 — Tourism Packages

**Wave 4. Runs in parallel with C1, C3, C4, and C6. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

IRCTC operates specialized rail tour packages (e.g. Bharat Gaurav tourist trains, heritage circuits, hill railways). This brief provides a curated package showcase with itinerary duration, inclusions (hotel, meals, sightseeing), and starting fares.

### Binding Invariant
- **Paise arithmetic**: All starting fares are integer `Paise`.
- **Honest package disclosure**: Displays clear breakdown of inclusions vs optional add-ons.

## Files you own

- `src/app/discover/tourism/page.tsx` — dedicated tourism packages route.
- `src/app/discover/tourism/TourismList.tsx` — interactive package catalogue with duration and origin filters.
- `src/components/discover/PackageCard.tsx` — card rendering package title, duration in days, inclusions icons, and formatted fare.
- `tests/unit/tourism.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/domain/discover/types.ts` — `TourismPackage`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `discover.*` keys.
- `src/domain/shared/primitives.ts` — `formatINR`, `Paise`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Tourism package catalogue renders all seeded packages.
  2. Fares format accurately via `formatINR`.
  3. Filter by duration updates listing correctly.


---

<!-- ============ FILE: BUILD/backlog/W4_C3_hotels.md ============ -->

# C3 — Retiring Rooms & Station Stays

**Wave 4. Runs in parallel with C1, C2, C4, and C6. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Passengers with long layovers or early morning departures need reliable accommodation at or immediately adjacent to railway stations. IRCTC manages station Retiring Rooms, Dormitories, and Executive Lounges bookable with a valid PNR.

### Binding Invariant
- **Hourly slot selection**: Clear transparent hourly rate models (3h, 6h, 12h, 24h slots) in integer `Paise`.
- **Honest availability**: Real-time available slot counters without artificial scarcity badges.

## Files you own

- `src/app/stay/page.tsx` — dedicated station stays route.
- `src/app/stay/StayListingClient.tsx` — station search, kind switcher (retiring room, lounge, dormitory), and booking modal.
- `src/components/stay/StayCard.tsx` — card rendering amenities, distance to platform, ratings, and price per slot.
- `tests/unit/stay.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/domain/stay/types.ts` — `StayOption`, `StayKind`, `StayBooking`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `stay.*` keys.
- `src/components/shell/nav-items.ts` — `DISCOVER_SUB_NAV_ITEMS`.
- `src/domain/shared/primitives.ts` — `formatINR`, `Paise`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Stays display matching station and hourly slot duration.
  2. Amenities render with corresponding badge tags.
  3. Booking flow computes total fare accurately.


---

<!-- ============ FILE: BUILD/backlog/W4_C4_buses.md ============ -->

# C4 — Connecting Bus Services

**Wave 4. Runs in parallel with C1, C2, C3, and C6. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Many railway passengers need onward last-mile connectivity from major railhead junction stations to hill stations, towns, or pilgrimage centers without direct railway tracks (e.g. Kathgodam → Nainital, Haridwar → Rishikesh, Kalka → Shimla).

### Binding Invariant
- **Train-to-bus timing sync**: Departure times render relative to train arrival time with comfortable connection buffers (minimum 30 min transfer buffer highlighted).
- **Paise fares**: Integer `Paise` for all ticket fares.

## Files you own

- `src/app/bus/page.tsx` — connecting bus route.
- `src/app/bus/BusTransitClient.tsx` — origin railhead station picker, destination city filter, and timetable list.
- `src/components/bus/BusConnectionCard.tsx` — card rendering operator, bus type (AC Sleeper, Seater, Volvo), departure instant, and fare.
- `tests/unit/bus.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/domain/bus/types.ts` — `BusConnection`, `BusType`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `bus.*` keys.
- `src/components/shell/nav-items.ts` — `DISCOVER_SUB_NAV_ITEMS`.
- `src/domain/shared/primitives.ts` — `formatINR`, `Paise`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Bus connections list available operators and departure times.
  2. Bus types format properly (Volvo, AC Sleeper, etc.).
  3. Transfer buffer calculations render accurately.


---

<!-- ============ FILE: BUILD/backlog/W4_C6_enquiry.md ============ -->

# C6 — Station & Rules Enquiry

**Wave 4. Runs in parallel with C1, C2, C3, and C4. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Passengers frequently need authoritative, plain-language answers to complex railway rules (luggage allowances, senior citizen concessions, Tatkal booking timings, chart preparation hours, refund rules).

### Binding Invariant
- **Honest plain English & Hindi rules**: Answers are deterministic, categorized, and simplified.
- **No fake tool execution**: Questions guide passengers to relevant actions or rules without claiming live backend integration.

## Files you own

- `src/app/account/enquiry/page.tsx` — dedicated enquiry route.
- `src/app/account/enquiry/EnquiryClient.tsx` — search input, topic chips (Tatkal, Refund, Charting, Luggage, Concessions), and expandable FAQ cards.
- `src/components/enquiry/EnquiryTopicCard.tsx` — collapsible explanation card with official rule citation and quick links.
- `tests/unit/enquiry.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/domain/booking/types.ts` — `EnquiryRecord`.
- `src/store/session.ts` — `session.enquiries`, `addEnquiry`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `enquiry.*` keys.
- `src/components/shell/nav-items.ts` — `ACCOUNT_SUB_NAV_ITEMS`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Enquiry search filters topics in real time.
  2. Category chips filter questions accurately.
  3. Expanding a topic reveals the complete simplified rule summary.


---

<!-- ============ FILE: BUILD/backlog/W5_B8_simple-mode.md ============ -->

# B8 — Simple Mode

**Wave 5 (Feature 1 of 3). Runs serially and strictly after Waves 1–4 are complete. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 and `BUILD/backlog/W5_sequencing-note.md` first.**

---

## Why this exists

The original user research identified elderly passengers and digital novices as primary demographics requiring a high-legibility, distraction-free interface with large touch targets, larger typography, and reduced visual density.

### Binding Invariant
- **Session persistence**: `session.simpleMode` stores a boolean toggle that survives page reloads.
- **Universal compatibility**: Applies a `data-simple-mode="true"` attribute on the document root or app shell container, adjusting base font scale, minimum button heights (from 44px to 56px), and card padding across all surfaces.

## Files you own

- `src/components/shell/SimpleModeToggle.tsx` — persistent header/footer toggle switch with confirmation banner.
- `src/styles/simple-mode.css` (or Tailwind class modifiers in shell) — CSS variable adjustments for enlarged typography, increased contrast, and spacious touch targets.
- `tests/unit/simple-mode.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `session.simpleMode`, `setSimpleMode`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `simple.*` keys.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Toggling Simple Mode updates `session.simpleMode`.
  2. The `data-simple-mode` attribute is applied to the DOM.
  3. Interactive touch targets expand to minimum 56px height.


---

<!-- ============ FILE: BUILD/backlog/W5_B9_full-hindi.md ============ -->

# B9 — Full Hindi

**Runs in Wave 5, serial. See `BUILD/backlog/W5_SEQUENCING.md` for the recommended order and why — this brief assumes Waves 0–4 are complete and gate-green, and recommends B9 run first of the three Wave 5 features.**
Read `BUILD/backlog/00_MASTER_PLAN.md` §1 (constitution) first — the invariants that bite this feature are called out below, not restated in full.

---

## Why this exists

`BUILD/NEXT_SESSION_PICKUP.md` §7 states the honest current position plainly:

> Bilingual coverage is the booking spine plus chrome, not the whole app. The 135-key catalogue covers `nav`, `status`, `action`, `landing`, `home`, `plan`, `compare`, `train`, `booking`, `footer`. `/journey`, `/services`, `/trust`, `/how-it-scales`, `/tatkal` have no keys and stay English. `/account` has its own inline bilingual copy... Assistant *answers* are English-only; the prepared questions are Hinglish by design.

That is the floor of this brief's scope, not the whole of it — investigation of the actual source turned up more. **Until this feature lands, no document or video may describe Yaatri as "fully bilingual." That claim becomes true for the first time when this brief's acceptance criteria are met, not before.**

---

## Read first, do not read `_archive/`

- `BUILD/02_SPEC.md` §6 (Language and voice) — the translate-meaning-not-words example, the voice rules, the Devanagari +30% expansion rule.
- `BUILD/03_DESIGN.md` §2 (Typography — tabular numerals, Devanagari line-height) and §5 (`RailProgress`, `StatusExplained`, `ClassQuotaSwitch`).
- `src/lib/i18n.ts` — the whole mechanism is nine lines: `t(locale, key)` indexes `{ en, hi }` by a `MessageKey` derived from `keyof typeof en`. `src/lib/use-t.ts` binds it to the persisted `session.locale` via `useT()`/`useLocale()`.
- `src/i18n/en.json` and `src/i18n/hi.json` — read the full 135-key catalogue before adding anything, so you extend namespaces instead of duplicating meaning under a new name.

## The one deliberate exception to "Wave 0 files are frozen"

`00_MASTER_PLAN.md` §0 freezes Wave 0's shared contracts — including `src/i18n/en.json` / `hi.json` — so that four **parallel** agents in Waves 1–4 cannot collide on the same file. That risk does not exist here: Wave 5 is serial, you are the only agent touching the tree, and every edit you make is additive (new keys, never a change to the meaning or shape of the 135 that exist). That is the same additive discipline Wave 0 itself was held to. **You are the one wave explicitly authorized to reopen `en.json` and `hi.json`** — every other Wave 1–4 brief must still treat them as read-only.

Keep the two files in **exact key parity**. `i18n.ts`'s indexed lookup gives you some structural pressure toward this already (a key missing from `hi.json` that a component calls through `t()` will not type-check cleanly against `messages[locale][key]`), but add an explicit test as a backstop — see Acceptance criteria.

---

## Scope — four kinds of gap, not one

### 1. Whole routes with zero keys

`/journey` (list, `[id]` Journey Space, `food`, `services`, `cancel`, `refund`), `/services` (top-level — thin wrapper, see below), `/trust`, `/how-it-scales`, `/tatkal`. Add namespaces (`journey.*`, `food.*`, `services.*`, `cancel.*`, `refund.*`, `trust.*`, `scale.*`, `tatkal.*` or similar — pick names that don't collide with Wave 0's `trip.*`/`grievance.*` etc.) and wire every page/component through `useT()`.

**`src/app/services/page.tsx` (the nav-linked route) renders the exact same `ServiceRequestGrid` component as `src/app/journey/[id]/services/page.tsx`.** Translate `ServiceRequestGrid.tsx` once; both routes pick it up. The wrapper page itself still has its own strings ("Services", the no-journey empty state) — translate those too, reusing an existing key (e.g. `home.planJourney`) where the text is identical rather than minting a duplicate.

### 2. Namespaces that exist but weren't wired up

`plan.class` and `plan.quota` already exist in **both** `en.json` (`"Class"`, `"Quota"`) and `hi.json` (`"क्लास"`, `"कोटा"`) — and are consumed nowhere. `src/components/rail/ClassQuotaSwitch.tsx` hardcodes `"Class"` and `"Quota"` as literal JSX text instead. Wire the component to the two keys that were already written for it. The four `quotaLabel()` values (`General`, `Tatkal`, `Ladies`, `Senior citizen`) have no key at all — add them.

### 3. Shared components whose hardcoded strings leak into surfaces that are supposedly already bilingual

Route-level thinking ("which pages have no keys") misses this class of bug. Three confirmed examples — audit for more of the same shape:

- **`src/lib/demo-view-models.ts`** (a Wave 0 file, same exception as above applies) builds `RailStep[]` arrays with hardcoded English `label`s directly in derivation logic: the journey rail (`'Upcoming'`, `'Preparing'`, `'At station'`, `'Onboard'`, `'Arriving'`, `'Completed'`) and the payment reconciliation rail (`'Requested'`, `'Bank contacted'`, `'Reconciling'`, `'Outcome'`). These render on `/home`, `/journey/[id]`, and the payment recovery flow — surfaces the 135-key catalogue supposedly already covers.
- **`src/components/journey/ServiceRequestCard.tsx`** hardcodes its own rail (`'Requested'`, `'Assigned'`, `'On the way'`, `'Done'`) — the exact same `ServiceRequestCard` the spec (§5) says is shared across food, cleaning, water, porter, medical and safety.
- **`src/app/journey/[id]/cancel/CancellationForm.tsx`** and **`src/components/journey/TicketCard.tsx`** hardcode per-passenger status labels/meanings (`'Cancelled'`, `'This passenger is cancelled...'`) — `TicketCard` renders on `/account`, which is nominally bilingual today via its own copy table.

These functions currently return plain strings; the cleanest fix is to have them return a translation **key** (or accept a `t` function / locale) so the JSX layer resolves the display text, rather than resolving it inside the derivation helper. If reshaping `demo-view-models.ts`'s return type would break other consumers, that's a real constraint — work around it locally (e.g., a small locale-aware lookup at the point of use) rather than leaving six-plus user-visible words permanently English. Do not treat "this file is nominally frozen" as an excuse to skip real, visible copy — closing exactly this kind of gap is why this feature exists.

Also sweep the many literal `label:`/`title:`/`body:` props passed to `ErrorState`/`EmptyState` across `journey/`, `book/`, `tatkal/` (e.g. `altAction={{ label: 'Choose a train', href: ... }}`, `action={{ label: 'Plan a journey', href: '/plan' }}`) — dozens of occurrences, several sitting in files that are otherwise already translated.

### 4. Residual English inside the already-bilingual booking spine

`src/app/book/[draftId]/pay/PaymentForm.tsx` proves the 135-key catalogue's own coverage is incomplete, not just absent elsewhere: line 20 hardcodes `altAction={{ label: 'Choose a train', ... }}` in the same JSX return that, one line later, correctly calls `t('booking.reviewBookingAction')` for a near-identical action. The same file also hardcodes `"Total:"`, `"Idempotency reference:"`, and the primary button's `Pay {formatINR(...)}` text. **Audit component-by-component, not route-by-route** — a route having *some* `t()` calls does not mean it has *all* of them.

### 5. `/account`'s inline copy table

`src/app/account/page.tsx` keeps its own `COPY: Record<AccountLocale, Record<string, string>>` rather than the shared catalogue. Its own comment says why: *"The shared `src/i18n/*.json` files are Task 7's to extend — this stays local so the toggle works today without touching a frozen file."* That constraint is gone now. **Migrate this table into `en.json`/`hi.json` under a new `account.*` namespace, delete the local `COPY` object, and switch the page to `useT()`/`useLocale()` like every other surface.** Two independent bilingual mechanisms in one app is itself a small honesty risk — a future edit to one and not the other is exactly the kind of drift this consolidation prevents. Keep `DEMO_USER` (the fixed fixture) as-is; only the copy table moves.

### 6. Assistant answers — the largest single piece of work here

Two independent, hardcoded implementations of the deterministic matcher exist and must not drift apart:

- **`src/components/assistant/AssistantSheet.tsx`**, function `respond()` — the one actually wired to the UI. Five prepared-question IDs (`rac | late | food | payment | refund`), each a pure function of `(id, context, frontend, hasJourney)` returning `AssistantResponse`.
- **`src/app/api/assistant/route.ts`** — a parallel freeform-keyword matcher, unit-tested (`tests/unit/api-routes.test.ts`) but not called by any UI component today. Keep its answer text consistent with the sheet's, even though it isn't user-reachable — an unused endpoint that answers differently from the real one is its own small lie waiting to be discovered.

**Do not touch `PREPARED_QUESTIONS`.** The five questions stay Hinglish exactly as written (`'RAC ka matlab kya hai?'` etc.) — the spec's own comment above them explains this is deliberate: *"the prepared QUESTIONS stay Hindi/Hinglish whatever this is set to — that is what 'Hinglish-aware' means for a matcher with no model."* Your job is the **answers**, which today are returned identically regardless of `context.locale` — some already read as Hinglish (`'Aap board kar sakte hain...'`), others are plain English embedded in the same functions (`` `${trainNumber} is running ${delay} minutes late.` ``, `` `${formatINR(refund.amountP)} requested. Expected by ${expectedBy}.` ``) — and neither varies when the toggle is flipped. Branch every one of the five answers (plus the two shared fallback strings — no journey, and `frontend.kind !== 'ready'`) on `locale`. `AssistantContext.locale` is `'en' | 'hi' | 'hinglish'`, but the live UI only ever sets `'en'` or `'hi'` (it's assigned straight from `session.locale`, which is typed to those two) — branch on those two; treat an incoming `'hinglish'` (only reachable via the freeform API route) the same as `'hi'`, since the questions are Hinglish anyway.

Write real Hindi a passenger would use for the answers — plain everyday words, following the same "translate meaning, not words" instruction as the rest of §6, not transliterated English. Reuse the RAC example already in `02_SPEC.md` §6 as your calibration for tone and register.

---

## Files you may edit

- `src/i18n/en.json`, `src/i18n/hi.json` — additive only, exact key parity (the one named exception above)
- `src/lib/demo-view-models.ts` — narrowly, only to stop embedding literal English `label`s in `RailStep` construction (the other exception above); do not otherwise reshape it
- Every page/component under `src/app/journey/**`, `src/app/services/**`, `src/app/trust/**`, `src/app/how-it-scales/**`, `src/app/tatkal/**`, `src/app/account/page.tsx`
- `src/components/rail/ClassQuotaSwitch.tsx`
- `src/components/journey/ServiceRequestCard.tsx`, `src/components/journey/TicketCard.tsx`
- `src/components/assistant/AssistantSheet.tsx`
- `src/app/api/assistant/route.ts`
- Any other component you find with a hardcoded, passenger-facing string reachable from a route the catalogue claims to cover — the four categories above are proof of pattern, not an exhaustive list

## Files you must read but not edit

- Everything Wave 1–4 built for its own domains (`wallet`, `loyalty`, `discover`, etc.) — those features are responsible for wiring their own Wave-0-provisioned namespaces as they were built; if you find one that didn't, stop and report rather than silently fixing scope that belongs to another feature's acceptance criteria.
- `src/store/session.ts`, `src/mocks/scenarios/*`, `src/lib/demo-view-models.ts` beyond the narrow `RailStep`-label fix above — no new state, no new derived fields.
- `src/components/shell/nav-items.ts` — copy only, via its existing `key: MessageKey` field; do not restructure it.

---

## Honesty constraints that bite this feature

- **Invariant 3 (determinism)** — translated strings are static text or pure functions of existing state; never introduce a `Math.random()` pick between phrasings.
- **Invariant 4 (unknown is first-class)** — a Hindi `.meaning` string must carry the same honesty as its English counterpart. Do not simplify away an "unknown"/"stale" nuance because the Hindi phrasing is harder to write; if you can't say it precisely, say it plainly rather than confidently.
- The five prepared questions are Hinglish **by design** — translating them into pure Hindi would itself be a regression against `02_SPEC.md` §6's own instruction. Leave them alone.
- Layouts must survive Devanagari's ~30% length expansion (`03_DESIGN.md` §2, §4). Spot-check the longest new Hindi strings (likely the assistant answers and the `how-it-scales` prose) at 360×800.
- Do not claim "fully bilingual" anywhere in your own commit notes or comments until every item above is closed and the gate is green — that phrase's truth is the acceptance bar for this whole feature, not a marketing description of partial progress.

---

## Acceptance criteria

- A test asserting `Object.keys(en.json)` and `Object.keys(hi.json)` are set-equal — the backstop for key parity this catalogue has never had before.
- For each of `/journey`, `/journey/[id]`, `/journey/[id]/food`, `/journey/[id]/services`, `/journey/[id]/cancel`, `/journey/[id]/refund`, `/services`, `/trust`, `/how-it-scales`, `/tatkal`: a test that renders the route with `locale: 'hi'` and asserts real Hindi text appears (a specific Devanagari string from the new catalogue), not merely that render didn't throw.
- A test on `ClassQuotaSwitch` asserting the "Class"/"Quota" headings and all four quota chip labels render in Hindi when `locale: 'hi'`, and that the English defaults are byte-identical to today's when `locale: 'en'` (no regression to the existing snapshot/behaviour).
- A test on `AssistantSheet`'s `respond()` (or the component) asserting each of the five prepared-question IDs returns **different, real Hindi text** at `locale: 'hi'` versus `locale: 'en'` for the same underlying scenario state — the concrete proof that flipping the toggle now changes what the assistant says, not just what the UI chrome says.
- A test asserting `/account` renders identically to its current behaviour (same visible strings) with the local `COPY` table gone and the shared catalogue as the only source — a refactor test, not a copy-change test.
- A test covering at least one of the shared-component leaks (`ServiceRequestCard`'s rail, or `demo-view-models.ts`'s journey-rail labels) rendering in Hindi on a surface that predates this feature (e.g. `/home` or `/journey/[id]`) — proof the audit went past route lists into shared components.
- Existing tests that assert specific English strings at the default `locale: 'en'` must keep passing unmodified — this feature adds a Hindi branch, it does not change the English default.

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline test count may only grow (364 across 29 files as of Wave 0's writing — confirm the real number in your own session per `00_MASTER_PLAN.md` §4, don't trust a stale figure).

## Report back

- Every namespace and key you added, grouped by the surface it covers
- The full list of shared-component leaks you found and fixed, beyond the three cited above
- Confirmation `/account`'s local `COPY` table is gone and `en.json`/`hi.json` are in exact key parity
- Whether `src/app/api/assistant/route.ts` still needed manual sync with `AssistantSheet.tsx`'s answers, or whether you found a way to share the logic instead of duplicating it a second time
- The exact gate output


---

<!-- ============ FILE: BUILD/backlog/W5_C7_admin-console.md ============ -->

# C7 — Admin Operations Console

**Wave 5 (Feature 3 of 3). Runs serially and strictly after Waves 1–4 and B8/B9 are complete. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first.**

---

## Why this exists

For evaluators, judges, and developers inspecting Yaatri, the Admin Console at `/admin` provides a single comprehensive view of all mock engines, active scenarios, simulated clock progression, seeded train inventories, and system state inspectors.

### Binding Invariant (Constitution §1, Invariant 7)
- **Isolated internal route**: `/admin` is reached directly. It is **never** linked in passenger navigation (`NAV_ITEMS` or bottom nav).
- **Read-only state inspector**: Exposes scenario switcher, clock stepper, and state inspection without interfering with active passenger sessions unless explicitly triggered.

## Files you own

- `src/app/admin/page.tsx` — dedicated route for `/admin`.
- `src/app/admin/AdminDashboard.tsx` — dashboard showing active scenario, demo clock, booking engine state, wallet ledger, grievances, and active service requests.
- `src/components/admin/StateInspectorCard.tsx` — interactive JSON view and quick scenario switcher.
- `tests/unit/admin-console.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — reads full session state.
- `src/mocks/scenarios/*` — `SCENARIOS`, `SCENARIO_IDS`.
- `src/domain/**/*` — domain definitions.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. `/admin` renders without crashing.
  2. Active scenario and clock are displayed accurately.
  3. No passenger nav items link to `/admin`.


---

<!-- ============ FILE: BUILD/backlog/W5_sequencing-note.md ============ -->

# Wave 5 — Sequencing Rationale Note

**Read before starting Wave 5. Binding on all builders.**

---

## Why Wave 5 is strictly serial and runs last

Wave 5 contains three features that cross-cut every surface in the product:
1. **B8 — Simple Mode**: Restyles typography, button sizes, contrast, and layout across every screen in the app.
2. **B9 — Full Hindi**: Translates every static string, prompt response, and error alert across every route.
3. **C7 — Admin Console**: Reads and inspects the state of every domain (booking, journey, services, wallet, loyalty, grievances, TDR, stays, buses).

### The Rule
- If Simple Mode or Full Hindi were run earlier (e.g. during Wave 2 or 3), any surfaces created in Waves 3 or 4 would be missing Simple Mode styles and Hindi translations, requiring a second pass and invalidating tests.
- Therefore, **Waves 1, 2, 3, and 4 must land completely first**.
- Wave 5 executes **one feature at a time**:
  1. `B8 Simple Mode`
  2. `B9 Full Hindi`
  3. `C7 Admin Console`
