# C3 — Retiring Rooms & Station Stays

**Wave 4. Runs in parallel with C1, C2, C4, and C6. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Passengers with long layovers or early morning departures need reliable accommodation at or immediately adjacent to railway stations. IRCTC manages station Retiring Rooms, Dormitories, and Executive Lounges bookable with a valid PNR.

### Binding Invariant
- **Hourly slot selection**: Clear transparent hourly rate models (3h, 6h, 12h, 24h slots) in integer `Paise`.
- **Honest availability**: Real-time available slot counters without artificial scarcity badges.

## Files you own

- `src/app/stay/page.tsx` — dedicated station stays route.
- `src/app/stay/StayListingClient.tsx` — station search, kind switcher (retiring room, lounge, dormitory), and booking modal.
- `src/components/stay/StayCard.tsx` — card rendering amenities, distance to platform, ratings, and price per slot.
- `tests/unit/stay.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/domain/stay/types.ts` — `StayOption`, `StayKind`, `StayBooking`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `stay.*` keys.
- `src/components/shell/nav-items.ts` — `DISCOVER_SUB_NAV_ITEMS`.
- `src/domain/shared/primitives.ts` — `formatINR`, `Paise`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Stays display matching station and hourly slot duration.
  2. Amenities render with corresponding badge tags.
  3. Booking flow computes total fare accurately.
