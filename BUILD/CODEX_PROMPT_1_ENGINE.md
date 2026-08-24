# Codex — Session 1: the engine

**Paste the PROMPT section below into Codex, verbatim, from `~/Documents/yaatri`. Run this session FIRST — the screens session depends on it.**

---

## PROMPT

Read `AGENTS.md` fully (note its warning: this Next.js is newer than your training data — consult `node_modules/next/dist/docs/` rather than guessing App Router APIs), then `BUILD/04_ENGINEERING.md` §6–§8 and `BUILD/02_SPEC.md` §5.

Your lane this session: `src/domain/rail/service.ts`, `src/app/api/stations/route.ts`, `src/app/api/journeys/search/route.ts`, `src/app/api/quotes/route.ts`, and `tests/unit/rail-service.test.ts`. Nothing else — do not touch `src/components/**`, `src/app/(pages)`, `src/store/**`.

Everything you need already exists:
- `src/domain/**` — contracts (Station, Train, TrainSearchResult, FareQuote, Availability…), the booking/journey machines, `src/domain/shared/primitives.ts` (paise, iso, Observed, Maybe, demoId), `src/domain/shared/envelope.ts` (ApiEnvelope, apiOk/apiFail), `src/domain/shared/requests.ts` (Zod schemas — SearchRequestSchema, QuoteRequestSchema).
- `src/mocks/fixtures/**` — 20 stations, 12 trains, food.
- `src/mocks/scenarios/**` — the 12 scenario scripts (`SCENARIOS`), `DemoSession`/`freshSession` in types.ts, and `derive.ts` (fnv1a, derivePnr, deriveTransactionRef, deriveBerth, phaseAt).

Build:

1. **`src/domain/rail/service.ts`** — pure functions, no I/O, no state:
   - `getTrain(id: string): Train | undefined`, `getTrainByNumber(n: string): Train | undefined`, `stationByCode(code: string): Station | undefined` — thin lookups so pages never import fixtures directly.
   - `searchStations(query: string): Station[]` — case-insensitive match on name, code, and Hindi name.
   - `searchJourneys(req: SearchRequest, session: DemoSession): TrainSearchResult[]` — trains where both stations appear on the stop list in order AND the train runs on that weekday (derive weekday from the requested date string arithmetically — do NOT use `new Date()` for "today", only for parsing the requested date). Departure/arrival instants from the train's `departsAt` + stop offsets on the requested date (IST offset +05:30). Availability comes from the active scenario: the scenario's `availability` seed applies to the FIRST result; others get deterministic bands derived via `fnv1a(train.number + req.date + req.trainClass)` (spread across AVAILABLE/RAC/WL sensibly). Wrap in `observed(...)` with `updatedAt` derived from session clock against a fixed scenario epoch `2026-08-24T14:30:00+05:30` plus `clockMin` — never `Date.now()`. WL/RAC bands must carry confidence + basis (basis string: "Based on this train's last 30 days at this quota. Simulated.").
   - `quoteFor(req: QuoteRequest, session: DemoSession): FareQuote` — fare derived deterministically: base from distance between the two stops × per-km rate per class (pick sensible constants), fees/GST/tatkal per `FareBreakdown`, all integer paise via `paise()`/`rupees()`, quote id via `demoId('quote', ...)`, expiry = scenario epoch + clockMin + 15min.
2. **Route handlers** (`export async function GET/POST`): parse with the Zod schemas (`safeParse`; on failure return `apiFail` with code `VALIDATION_FAILED`, a plain-language message, `recoverable: true`). Request bodies for search/quotes accept an optional `session` field `{scenarioId, clockMin}` (validate scenarioId against `SCENARIO_IDS`; default `freshSession()`). Responses: `apiOk(data, { source: 'simulated', updatedAt: <derived clock instant> })`. `/api/stations?q=` is GET.
3. **Tests** in `tests/unit/rail-service.test.ts`: determinism — the same request + session twice returns deeply identical results; both-stations-in-order filtering excludes wrong-direction trains; weekday filtering works; every WL/RAC result carries confidence AND basis; fares are integers; validation failure envelope shape.

Hard rules: no `Math.random()`; no `Date.now()`; no fixture imports anywhere outside `src/domain/rail/service.ts` and existing mocks; money only via `paise()`/`rupees()`; components untouched. Do not `git commit` — the orchestrator reviews and commits.

Verify: `npx tsc --noEmit && npx vitest run` all green (do not break the existing 190+ tests), then `npm run build` clean.

When done: append one line to `BUILD/CODEX_LOG.md` — date + what you built — and report a summary including anything you deviated on.
