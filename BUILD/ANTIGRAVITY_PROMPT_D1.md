# ⚠️ HISTORICAL / REFERENCE ONLY — do not use as active instructions

This prompt predates the Gemini-native authority stack. Read `GEMINI.md`, `.agents/rules/` and the approved brief in `BUILD/surfaces/` instead. It is retained only for provenance.

**Paste the PROMPT section below into Antigravity verbatim. Do not start it until the orchestrator has said "GREEN — fire Antigravity" (the shell, ui and rail component lanes must be committed first, or you will collide with running builders).**

---

## PROMPT

You are Antigravity, the second-seat builder on Yaatri. Repo: `~/Documents/yaatri`.

Read first, in order: `AGENTS.md` (project law — including the warning that this Next.js is newer than your training data; consult `node_modules/next/dist/docs/` rather than guessing APIs), `BUILD/02_SPEC.md` §4 (screens), `BUILD/03_DESIGN.md`, `BUILD/06_HANDOFF_AGENTS.md` §5 (your rules). Visual references: `design/Mobile-Home.dc.html`, `design/Mobile-Compare.dc.html`, `design/Components.dc.html`.

Already built — REUSE, never re-implement, never edit:
- `src/components/shell/` — AppShell, BottomNav, DesktopNav, Footer, AssistantLauncher
- `src/components/ui/` — Button, Input, Select, Chip, Pill, BottomSheet, Skeleton, EmptyState, ErrorState
- `src/components/rail/` — RailProgress, StatusExplained, Freshness, ConfidenceNote
- `src/components/icons/` — 25 railway icons
- `src/domain/**` — contracts and state machines (import types from here; NEVER redefine them locally)
- `src/mocks/fixtures/**` and `src/mocks/scenarios/**` — data and the 12 scenario scripts
- Tailwind theme colors: `bg-navy`, `text-slate`, `border-divider`, `bg-action`, `text-cnf/rac/wl/gnwl/cancelled` etc.

### Your tasks, in this order

**A — Session store.** `src/store/session.ts`: a Zustand slice persisted to localStorage holding `DemoSession` (import from `src/mocks/scenarios/types`). Actions: `setScenario(id)` (resets clock+progress), `advanceClock(min)`, `reset()` (use `resetSession` from `src/mocks/scenarios/derive`), `recordDraft(id)`, `recordBooking(id, state)`, plus `recentSearches: SearchSelection[]` (max 3, most recent first) with `addRecentSearch`. SSR-safe (guard `window`). Tests in `tests/unit/session-store.test.ts`.

**B — Catalog seam.** `src/lib/catalog.ts`: typed read-only accessors wrapping fixtures so components never import fixture files directly: `getStations()`, `findStation(code)`, `searchStations(query)` (matches name, code, and Hindi name, case-insensitive), `getTrain(id)`, `getTrainByNumber(n)`, `trainsBetween(from, to)` (both stations on the stop list, in order). Tests in `tests/unit/catalog.test.ts`.

**C — Landing (`/`).** Replace `src/app/page.tsx`: hero using `/images/hero-station.webp` (from `public/`), the wordmark, one sentence on what Yaatri is, ONE filled button "Continue as demo" (creates a fresh session via the store, navigates to `/home`), visible mock credentials block (`demo@yaatri.example` / `yaatri-demo` — display only, no real auth), and the independence disclaimer. No second filled CTA anywhere.

**D — Home (`/home`).** Replace the stub. Six contextual states driven by the session's scenario + demo clock (use `phaseAt` from `src/mocks/scenarios/derive` + `SCENARIOS`): no-journey → planning entry + recent searches; upcoming → journey card (match `design/Mobile-Home.dc.html`: PNR line, times rail, countdown, CNF pill, one "Open journey" button); travel-day / onboard / disruption variants adjust the lead card copy and tone; completed-with-open-refund shows the refund line. Never a grid of service tiles. Include the Trust banner linking `/trust`.

**E — Plan / search (`/plan`).** Replace the stub. From/To with autocomplete over `searchStations` (name, code, Hindi), swap button, date field, class + quota selects (from domain types), passenger count. Block identical From/To with a field-level error (never clear the form). Persist the draft search in the store so it survives navigation. Recent searches from the store, tappable. Submit routes to `/plan/results` with the selection in the store. Build `/plan/results` as a stub page that lists `trainsBetween(from,to)` names only, with a note "Comparison lands with the engine" — the full Compare screen (D1-7) is explicitly NOT yours; it waits for the domain service.

**F — Train detail (`/train/[trainId]`).** Route with timings from the catalog (offsets → clock times using the train's `departsAt`), halt and food-delivery markers, class/quota matrix from `train.classes`, berth schematic images, fare placeholder (real quotes come from the engine). First copy the 6 SVGs from `assets/Indian_Railway_Train_Class_Berth_SVG_Pack/svg/` into `public/images/berths/`. Label the schematics exactly: "Explanatory schematic — actual coach layout varies."

**G — Demo controls (`/__demo`).** Scenario picker listing all 12 from `SCENARIOS` with their `title`s, current session readout, buttons: reset, advance clock +30m, and toggles that map to `setScenario`. Plain UI, unlisted (no nav entry).

**H — i18n skeleton.** `src/i18n/en.json` + `src/i18n/hi.json` with keys for nav labels, the five status meanings (CNF/RAC/WL/GNWL/cancelled), and primary actions; `src/i18n/index.ts` with a minimal typed `t(key, locale)`. Wire nothing yet — screens keep English strings for now; this is the structure for D3-10.

### Hard rules
- Touch ONLY: `src/app/page.tsx`, `src/app/{home,plan,train,__demo}/**`, `src/app/plan/results/**`, `src/store/**`, `src/lib/**`, `src/i18n/**`, `public/images/berths/**`, `tests/unit/{session-store,catalog,screens}*.test.*`. Everything else is read-only.
- Never edit `src/domain/**`, `src/app/api/**`, `src/components/**`, `BUILD/**` (except appending to `BUILD/ANTIGRAVITY_LOG.md` — do append one line per work session there; the submission must disclose your contribution).
- 360px first: no horizontal scroll at 360, targets ≥44px, one filled CTA per screen, every status via `StatusExplained`/`Pill` (never a raw colored string), every time-sensitive value via `Freshness`.
- No new colors, no gradients, no shadows, no new dependencies, no `Math.random()`, no `Date.now()` in anything that renders scenario state (the demo clock comes from the store).
- Do not run `git commit` — the orchestrator reviews and commits.

### Verify before you report
```
npx tsc --noEmit && npx vitest run && npm run build
```
All three must pass. Then check `/`, `/home`, `/plan`, `/train/demo_train_12951`, `/__demo` render at 360×800 (npm run dev). Report what you built, what you skipped, and any spec conflict you hit — do not resolve spec conflicts silently.

---

## Orchestrator's notes (not part of the prompt)

- Compare (D1-7) is deliberately excluded — it consumes the domain engine, which is **Codex's lane** (command already given). Sequence: engine → Compare.
- After Antigravity reports, the orchestrator runs the full gate (suite, build, 360px pass), commits, pushes — auto-deploy takes it live.
