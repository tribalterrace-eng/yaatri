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
