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
