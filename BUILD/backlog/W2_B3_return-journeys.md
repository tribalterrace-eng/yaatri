# B3 — Return Journeys

**Wave 2. Runs in parallel with B2, B4, and B5. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

The concept board's search surface (`design/ui-concept-10-screens.png`) features "One Way / Return / Multi City" tabs. In Round 1, these tabs were deliberately omitted because they led nowhere.

This brief implements round-trip search, return journey date picker, and coupled outbound/return train result presentation.

### Binding Invariant
- **Preserved state**: `session.searchSelection.tripType = 'return'` and `searchSelection.returnDate` store the return selection without altering one-way behavior when unset.
- **Date ordering**: Return date must be strictly on or after departure date.

## Files you own

- `src/components/plan/TripTypeTabs.tsx` — tab switcher between One Way, Return, Multi City.
- `src/components/plan/ReturnDatePicker.tsx` — return date selection field with validation.
- `src/app/plan/results/ReturnJourneyView.tsx` — side-by-side or stacked outbound + inbound train options.
- `tests/unit/return-journeys.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `searchSelection`, `setSearchSelection`.
- `src/domain/rail/types.ts` — `SearchSelection`, `TripType`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `trip.*` keys.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Selecting Return tab activates return date picker.
  2. Return date before departure date triggers validation message.
  3. One-way searches continue to execute identically.
