# B2 — Coach and Berth Selection

**Wave 2. Runs in parallel with B3, B4, and B5. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Passengers booking train tickets want visual clarity on coach layouts and berth positions (Lower, Middle, Upper, Side Lower, Side Upper, Window).

Assets assigned in `00_MASTER_PLAN.md` §3: `CoachIcon`, `BerthIcon`, `TrainIcon`, plus the 6 berth SVG illustrations located in `public/images/berths/`.

### Binding Invariant
- **Honest berth preference**: The UI allows selecting coach and berth preferences, saving them into `draft.coachPreference` and `draft.berthPreference`.
- **Charting disclaimer**: The UI must clearly disclose that specific berth numbers are assigned during charting preparation by Indian Railways algorithms, avoiding false guarantees of specific berth allocations.

## Files you own

- `src/components/booking/CoachSelector.tsx` — coach type selector (Sleeper, AC 3-Tier, AC 2-Tier, etc.) with layout preview.
- `src/components/booking/BerthMap.tsx` — visual interactive seat map rendering berth SVGs and selection states.
- `src/app/book/[draftId]/passengers/CoachBerthSection.tsx` — integrated preference block in the passenger step.
- `tests/unit/coach-berth-selection.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `draft.coachPreference`, `draft.berthPreference`, `saveDraft`.
- `src/domain/booking/types.ts` — `BookingDraft`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `coach.*` keys.
- `src/components/icons/` — `CoachIcon`, `BerthIcon`, `TrainIcon`.
- `public/images/berths/*` — SVG berth diagrams.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Berth preferences update `draft.berthPreference` and `draft.coachPreference`.
  2. Visual berth map renders corresponding SVGs for each class.
  3. Allocation disclaimer is rendered.
