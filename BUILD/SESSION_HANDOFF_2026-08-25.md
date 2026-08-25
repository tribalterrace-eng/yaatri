# Yaatri — session handoff, 25 Aug 2026

**Scope of this session:** close the remaining Journey Case / date-validation / Planning / accessibility gaps, then run an independent completion audit.
**Outcome:** `COMPLETION VERDICT: YES` — every acceptance condition backed by fresh command output and real-browser evidence.
**Authority note:** this file is a session record, not product authority. Authority order remains: active prompt → `BUILD/CLAUDE_MASTER_CONTEXT.md` → `PRODUCT.md` → `DESIGN.md` → surface brief → `BUILD/demo-case.md` → source. Do not treat this file as a brief.

---

## 0. Read this first if you are the next agent

Three things that will save you an hour:

1. **The repo is `~/Documents/yaatri`.** The old `~/Documents/IRCTC REIMAIGINED ` path (trailing space) does not exist. A session pointed there will fail on every file operation.
2. **Everything is uncommitted.** 64 changed files under `src/`/`tests/` sit on top of `5481e5e`. Nothing has been committed. Take a checkpoint before any destructive git operation.
3. **jsdom cannot catch this codebase's most common defect class.** Layout overflow and touch-target failures are invisible to the test suite. A fully green gate hid six real defects this session. Drive the app in a real browser.

---

## 1. Verified state

### Baseline at session start
| Check | Result |
|---|---|
| Test files / tests | 52 / 482 passing |
| `npm run typecheck` | 0 errors |
| `npm run lint` | 0 errors, **4 warnings** (`next/image`) |
| `npm run build` | passes |
| `git diff --check` | clean |

### State at session end
| Check | Result |
|---|---|
| Test files / tests | **57 / 543 passing** |
| `npm run typecheck` | 0 errors |
| `npm run lint` | **0 errors, 0 warnings** |
| `npm run build` | passes |
| `git diff --check` | clean |

No existing assertion was weakened, skipped, deleted, or given a longer timeout. Test-count growth is new coverage only.

---

## 2. The core architectural change — one Journey Case

### The real root cause
The prompt described the defect as one line in `AssistantSheet.tsx`:

```ts
const journeyCase = hasJourney ? DEMO_JOURNEY_CASE : null;
```

That was the symptom. The actual cause is structural: **the scenario engine (`src/mocks/scenarios/`) models a single seeded train** — `phaseAtMin`, `delayMin`, `platformConfirmed`, `platform`. It has no representation for a multi-leg journey with a transfer node. So the canonical two-leg Mumbai → Delhi → Dehradun case could not live in a scenario, and `src/mocks/fixtures/journey-case.ts` grew as a **parallel data source**. Home/Journey Space/Services read the scenario; Journey Control read the fixture. That divergence is the "two products stitched together" problem at the data layer.

Worth noting: the comment directly above the defective line already claimed *"There is no fallback case: an absent journey stays absent rather than borrowing the demo ledger"* — while the code did exactly that. Do not trust comments in this area; verify against behaviour.

### The fix
New domain contract: `src/domain/assistant/journey-case-selector.ts`

```ts
export const CANONICAL_JOURNEY_CASE_SCENARIO = 'mumbai_delhi_dehradun_transfer';

export type JourneyCaseResolution =
  | { kind: 'NONE' }                                            // no active journey
  | { kind: 'CASE'; case: JourneyCase }                         // this scenario owns this case
  | { kind: 'UNAVAILABLE'; scenarioId: ScenarioId; reason: string };

export function resolveJourneyCase(input: {
  scenarioId: ScenarioId;
  journeyActive: boolean;
}): JourneyCaseResolution;

export function journeyCaseView(journeyCase: JourneyCase): JourneyCaseView;
```

- The case is bound to **its own deterministic scenario**, added additively to `SCENARIO_IDS` and `SCENARIOS`:
  `mumbai_delhi_dehradun_transfer` — `delayMin: 38`, `platformConfirmed: false`, phases `PREPARING → AT_STATION → ONBOARD → ARRIVING → COMPLETED`.
  `delayMin` is 38 (not 47) specifically so scenario-derived surfaces agree with the fixture.
- `journeyCaseView()` returns `null` for any fact the case genuinely does not know, so a caller cannot render a placeholder as fact.
- **Invariant to preserve:** no component may import `DEMO_JOURNEY_CASE` directly. Doing so reintroduces the defect. Enforce with:
  ```bash
  grep -rn "DEMO_JOURNEY_CASE" src/components/ src/app/
  ```
  This must return nothing.

### Continuity, verified in-browser on the canonical scenario
Home · Journey Control · Journey Space · Services · **trips list** all agree on:

| Fact | Value |
|---|---|
| Case ID | `demo_case_mumbai_delhi_dehradun_01` |
| PNR | `demo_pnr_MDD_48271` |
| Route | Mumbai → Delhi → Dehradun |
| Seat | CNF · coach D2 · berth 31 |
| First-leg delay | +38 min |
| Transfer | 12 min · Uncertain, New Delhi self-transfer |
| Source / freshness | Simulated · Updated 09:32 |
| Platform / exit side / station route / step-free | `Unknown` (preserved, not inferred) |

Journey Control specifics confirmed: impact-first disruption, two-leg graph with explicit transfer node, evidence + limitations, reversible Plan B with trade-offs and unresolved list, decline path recording `09:32 · DECLINED`, linked return holding **"Not assessed yet — It is not being changed"** (never "unaffected"), station handoff exposing only known facts.

On an **unrelated** scenario the assistant renders *"Journey Control case unavailable for this scenario."* with **zero** canonical leakage (no Dehradun, no `MDD_48271`, no 12-minute transfer).

---

## 3. Date validation

`src/domain/rail/arp.ts` was already correct and was **not** rewritten. The gap was wiring. `validateJourneyDate` / `calculateDateEligibility` now govern every entry point:

- Store default derives from `getCurrentIstTime().dateStr` — the hard-coded `'2026-08-24'` literal is gone.
- 5-day strip, return-date strip and per-leg multi-city strips disable past/out-of-window dates with the reason folded into `aria-label` (not colour-only).
- `submit()` re-validates and **early-returns** before `router.push`, moves focus to the offending section, preserves all entered data.
- Recent-search restore and persisted-selection hydration both route through `resolveSafeSearchSelection`.
- No hard-coded "60 days" or "two months" constant anywhere.

**Verified live:** 25 Aug 2026 + 60 = **24 Oct 2026** ("Bookable through"), with origin-station basis and simulated-rule label shown.

Stale-date recovery, verified in-browser — injected a past date with class 2A / passengers 4:

> **Your saved date needed updating**
> Your saved date, 2026-08-15, is no longer bookable (Past dates cannot be booked). We moved it to 2026-08-25 — pick a different date below if you'd prefer.

…in an `aria-live` region, with class and passengers preserved and no navigation. **No invalid date can reach `/plan/results`.**

---

## 4. Planning experience

Restructured into progressive disclosure: **Stage 1** route + date (5-day strip, full ARP calendar, exact bookable-through, origin basis) → **Stage 2** travellers → **Stage 3** collapsed "Travel preferences" showing selected values (`Class 3A · General`) → **Stage 4** consequence preview (route, date, bookable-through, class, quota, passengers, ARP rule, source/freshness, limitations, simulated boundary + non-affiliation line).

Return and Multi City preserved behind **"More journey types"**. One primary action: **Search trains**.

Removed from the primary path: **Popular Corridors**, the **scenic promotional image** and its fare-marketing copy, and the **large quota-policy card**. Desktop side area now carries route context and the ARP/consequence preview instead of marketing.

---

## 5. Defects found ONLY by driving a real browser

The gate was green when each of these was live. This is the section to remember.

| # | Defect | Severity | Status |
|---|---|---|---|
| 1 | Trips list (`src/app/journey/page.tsx`) showed `12951 · Mumbai Rajdhani · BCT→NDLS · CNF B1-58` while Home/detail/Services showed the MDD case — it was never wired to the selector | P1 | Fixed |
| 2 | Journey Space promised a named outlet **"Kota Refreshments"** with cutoff and prices (₹180/₹160/₹200/₹120) during **PREPARING**, directly beside "Nothing to do yet" — while `BUILD/demo-case.md` states food is `UNKNOWN` for this case and forbids a cafe/provider promise | P1 | Fixed |
| 3 | "NEEDS ATTENTION" chip overflowed its `justify-between` parent, pushing the page to **389px at 360px** | P1 | Fixed |
| 4 | `TicketCard.tsx` badge row overflowed to **369px at 360px** | P1 | Fixed |
| 5 | Persisted `searchSelection` **never hydrated** into the Plan form — class/date/passengers all silently fell back to defaults | P2 | Fixed |
| 6 | `signal` was never a defined theme colour, so `text-signal` / `ring-signal/50` / `border-signal/30` painted **nothing** | P2 | Fixed |

### Notes on the two most instructive ones

**#5 — the zustand-persist + Next SSR trap.** `const [selection] = useState(saved)` captures the store value at first render, which under SSR precedes rehydration. The form then never re-syncs. Fixed with a post-mount effect using `useSessionStore.persist.hasHydrated()` / `onFinishHydration()`, guarded by a single-adoption ref and a `userEditedRef` so a late rehydration cannot clobber in-session edits. Applied after mount, never during render, so no hydration mismatch. **If you add another persisted-state-driven form, you will hit this again.**

**#3 / #4 — four instances of one species.** Every overflow was a non-wrapping `flex` badge/status row whose content exceeded 360px. Fix pattern in all cases:
```
flex items-center gap-1.5  →  flex flex-wrap items-center gap-x-1.5 gap-y-1
```
plus `min-w-0` / `max-w-full` where a child refused to shrink. Given four occurrences, **a shared badge-row primitive or a lint rule would likely prevent the fifth.** Currently each is fixed individually and nothing structurally prevents recurrence.

---

## 6. Accessibility, i18n, viewports — all browser-measured

- **Touch targets:** zero controls under 44×44 across `/home`, `/plan`, `/journey`, `/journey/[id]`, `/journey/[id]/services`. Fixed: `min-h-9`/`min-h-10` → `min-h-11` in AssistantSheet, TripTypeTabs, WakeUpAlertCard; "Full Calendar & ARP Rules" (was 16px); "View ticket details" (was 20px); "View full menu →" (16px) and four "+ Add" buttons (28px). Station inputs measure 23px internally but sit inside 48px field wrappers — acceptable, the wrapper is the hit target.
- **Overflow:** `scrollWidth === clientWidth` at **360**, **390**, and **640** (= 1280 desktop at 200% zoom) on every route.
- **Keyboard/dialog:** skip link expands to 44×138 on real Tab (programmatic `.focus()` does not trigger `:focus-visible` — test with a real key press). Dialog labelled via `aria-labelledby`, focus contained, Escape closes (document-level capture listener), focus restored.
- **Hindi:** 323/323 key parity, zero missing. Devanagari is ~4% *shorter* in character count, so a synthetic **+30% expansion applied to every text node** was used as the real stress test — still zero overflow at 360px.
- **Reduced motion:** zero infinite/looping animations remain; `animate-bounce` removed repo-wide; `globals.css` stops travel and looping under `prefers-reduced-motion`.
- **Console:** no errors, no warnings, no hydration mismatches across all surfaces exercised.

---

## 7. Truthfulness scans — all clean

Zero runtime occurrences of: retired **Bhartiya Rail** branding · retired raster assets (deleted from disk; only approved Yaatri SVGs remain) · `Online` connectivity badge (now "Simulated") · microphone/voice affordance · fabricated staff dispatch · guaranteed emergency response · fabricated platform/provider/ETA/fee · stale 120-day ARP claim · arbitrary assistant URL/tool execution.

Services renders **"Price unavailable · No wait time provided"** rather than inventing a fee or ETA, and keeps urgent assistance separate with explicit no-dispatch copy.

Removed this session: `'…payment recovery, live train status, khana aur refund…'` → **`live` deleted** from that fallback string.

**Accepted nuance:** "Live" survives elsewhere as the product's own feature vocabulary (`home.liveChartBerth`, `journeyControl.live`, "View live status") on screens whose data is labelled Simulated at display time. Only the genuinely claim-like *"live **train** status"* was removed. If a reviewer objects to the feature name itself, that is a naming decision, not a new claim.

---

## 8. Files

**New this session (8):**
```
src/domain/assistant/journey-case-selector.ts
src/components/plan/searchValidation.ts
src/components/plan/ConsequencePreview.tsx
tests/unit/journey-case-cross-surface.test.tsx
tests/unit/journey-list-case.test.tsx
tests/unit/journey-space-food-gate.test.tsx
tests/unit/plan-date-guardrails.test.tsx
tests/unit/plan-progressive-disclosure.test.tsx
```

**Modified this session (principal):**
```
src/mocks/scenarios/types.ts          (+ scenario id, additive)
src/mocks/scenarios/scenarios.ts      (+ canonical scenario spec)
src/components/assistant/AssistantSheet.tsx
src/components/assistant/JourneyControl.tsx
src/app/home/page.tsx
src/app/journey/page.tsx
src/app/journey/[id]/JourneySpace.tsx
src/app/journey/[id]/services/ServiceRequestGrid.tsx
src/app/plan/page.tsx
src/app/api/assistant/route.ts
src/store/session.ts
src/components/journey/{JourneySummaryCard,InTransitFoodCard,TicketCard,WakeUpAlertCard}.tsx
src/components/plan/{TripTypeTabs,ReturnDatePicker,MultiCityLegBuilder,LegSummaryCard}.tsx
src/components/rail/DateStrip.tsx
tests/unit/{multi-city,return-journeys,assistant-journey-control}.test.tsx
tests/unit/wave0-shared-contracts.test.ts   (scenario count 17 → 18)
```

Two test edits were justified, not weakened: `assistant-journey-control.test.tsx` now selects `mumbai_delhi_dehradun_transfer` (under the old bug *any* scenario surfaced the case, so the default passed by accident), and the scenario-count assertion tracks the additive scenario.

Note: a number of files already showed as modified/untracked **before** this session (`JourneyControl.tsx`, `ArpCalendarModal.tsx`, `ArpWindowNote.tsx`, `journey-case.ts`, `arp.ts`, the ARP/service capability fixtures, and four test files). Those are prior work, not this session's.

---

## 9. Open items

1. **Nothing is committed.** 64 files on top of `5481e5e`. This is the single largest risk right now.
2. **No structural guard against overflow regressions** — four instances fixed individually; a shared badge-row primitive or lint rule is the durable fix.
3. **jsdom cannot regress-guard layout.** Viewport correctness is only as good as the last manual browser pass. Re-check 360/390 after any header, badge, or chip change.
4. `BUILD/SUBMISSION_ASSETS.md` attribution flag and the video + 250-word summary remain the owner's items (deliberately not chased here).

---

## 10. Verification commands

```bash
npm run typecheck
npm run lint
npm test -- --maxWorkers=1
npm run build
git diff --check
```

Expected: 0 type errors · 0 lint errors and 0 warnings · **57 files / 543 tests** · build passes · clean whitespace.

Browser checks that the suite cannot perform:
```js
// per route, at 360 and 390 — must be equal
document.documentElement.scrollWidth === document.documentElement.clientWidth

// must be empty
[...document.querySelectorAll('button,a[href],[role="button"]')]
  .filter(b => { const c = b.getBoundingClientRect();
                 return c.width && c.height && (c.height < 44 || c.width < 44); })
```

Canonical scenario is selectable from `/__demo` as
**"Mumbai → Delhi → Dehradun — tight transfer after a 38-minute delay"**.
