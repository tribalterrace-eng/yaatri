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
