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
