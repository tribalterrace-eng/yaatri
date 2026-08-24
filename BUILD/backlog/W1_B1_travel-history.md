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
