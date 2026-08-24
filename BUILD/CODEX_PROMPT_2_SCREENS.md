# Codex — Session 2: the Day-1 screens + Compare

**Run AFTER Session 1 (engine) is committed AND the orchestrator has said the comparison components have landed. Paste the PROMPT section below into Codex verbatim from `~/Documents/yaatri`.**

(This supersedes `ANTIGRAVITY_PROMPT_D1.md` — the Antigravity seat is retired; Codex is the sole terminal builder.)

---

## PROMPT

You are building the Day-1 screens of Yaatri. Read first: `AGENTS.md` (law; this Next.js is newer than your training data — consult `node_modules/next/dist/docs/`), `BUILD/02_SPEC.md` §3–§4, `BUILD/03_DESIGN.md`. Visual references: `design/Mobile-Home.dc.html`, `design/Mobile-Compare.dc.html`, `design/Desktop-Compare.dc.html`, `design/Components.dc.html`.

Already built — REUSE, never re-implement, never edit:
- `src/components/shell|ui|rail|icons/**` — including `TrainRow`, `DateStrip`, `ClassQuotaSwitch`, `StatusExplained`, `RailProgress`, `Freshness` (check `src/components/rail/index.ts` for the exact exports and props).
- `src/domain/**` (contracts, machines, `src/domain/rail/service.ts` from Session 1), `src/app/api/**` (stations/search/quotes routes), `src/mocks/**`.
- Tailwind theme colors: `bg-navy`, `bg-canvas`, `text-slate`, `border-divider`, `bg-action`, `text-cnf/rac/wl/gnwl/cancelled`. zustand is installed.

### Tasks, in order

**A — Session store.** `src/store/session.ts`: zustand slice persisted to localStorage holding `DemoSession` (from `src/mocks/scenarios/types`). Actions: `setScenario(id)` (fresh clock+progress), `advanceClock(min)`, `reset()` (via `resetSession`), `recordDraft(id)`, `recordBooking(id, state)`, `recentSearches: SearchSelection[]` (max 3) + `addRecentSearch`. SSR-safe. Tests: `tests/unit/session-store.test.ts`.

**B — Landing (`/`).** Replace `src/app/page.tsx`: hero `/images/hero-station.webp`, wordmark, one sentence on what Yaatri is, ONE filled "Continue as demo" button (fresh session via store → `/home`), visible mock credentials (`demo@yaatri.example` / `yaatri-demo`, display only), independence disclaimer. No second filled CTA.

**C — Home (`/home`).** Replace the stub. Six contextual states from session scenario + clock (`phaseAt` + `SCENARIOS`): no-journey → planning entry + recent searches; upcoming → journey card per `Mobile-Home.dc.html` (PNR line, times, countdown, CNF pill, one "Open journey" button); travel-day/onboard/disruption variants change the lead card; completed-with-open-refund shows the refund line. Trust banner → `/trust`. Never a service-tile grid.

**D — Plan (`/plan`).** From/To autocomplete via `/api/stations?q=` (name, code, Hindi), swap button, date, class + quota selects (domain types), passengers. Identical From/To → field-level error, never clears the form. Search persists in the store across navigation. Recent searches tappable. Submit → `/plan/results`.

**E — Compare (`/plan/results`) ⭐ signature 1 — the most-judged screen.** POST `/api/journeys/search` with the selection + session. Render with `DateStrip` (change date re-queries, selection preserved), `ClassQuotaSwitch` (change class/quota re-queries, never resets the form), sort chips (Best chance / Fastest / Lowest fare — client-side sorts), and one `TrainRow` per result (availability via its `StatusExplained`, fare, freshness). States: loading skeletons, no-trains EmptyState (suggest nearby date), error via ErrorState with preserved=["your search"], stale Freshness line above the list. Row tap → `/train/[trainId]`. Must be complete and legible at 360px.

**F — Train detail (`/train/[trainId]`).** Route with clock times from `departsAt` + offsets (train via `getTrain` from `src/domain/rail/service.ts` — never import fixtures in a page), halt + food-delivery markers, class matrix, berth schematics (copy the 6 SVGs from `assets/Indian_Railway_Train_Class_Berth_SVG_Pack/svg/` into `public/images/berths/` first) labeled exactly "Explanatory schematic — actual coach layout varies.", fare via `/api/quotes`. One primary action: "Book this train" (routes to `/plan/results` for now — booking flow is Day 2; do NOT build it).

**G — Demo controls (`/__demo`).** All 12 scenarios from `SCENARIOS` with titles, session readout, reset, advance +30m. Unlisted.

**H — i18n skeleton.** `src/i18n/{en,hi}.json` (nav, five status meanings, primary actions) + minimal typed `t()`. Wire nothing yet.

### Hard rules
- Touch ONLY: `src/app/page.tsx`, `src/app/{home,plan,train,__demo}/**`, `src/store/**`, `src/lib/**`, `src/i18n/**`, `public/images/berths/**`, and `tests/unit/{session-store,screens}*.test.*`. Never `src/components/**`, `src/domain/**`, `src/app/api/**`, `BUILD/**` (except appending your log line to `BUILD/CODEX_LOG.md`).
- 360px first, no horizontal scroll, ≥44px targets, one filled CTA per screen, every status through the rail components (never a raw colored string), every time-sensitive value through `Freshness`.
- No new colors/gradients/shadows/dependencies. No `Math.random()`. No `Date.now()` in anything rendering scenario state.
- Correct entered data is never cleared by an error. Do not `git commit`.

Verify: `npx tsc --noEmit && npx vitest run && npm run build` all green, then walk `/`, `/home`, `/plan`, `/plan/results`, `/train/demo_train_12951`, `/__demo` at 360×800 in `npm run dev`. Append your line to `BUILD/CODEX_LOG.md`. Report what you built, skipped, and any spec conflict — never resolve a spec conflict silently.
