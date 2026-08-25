# REFERENCE ONLY — historical backlog; not active agent authority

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
