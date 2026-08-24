# B5 — Rail Madad / Grievance Management

**Wave 2. Runs in parallel with B2, B3, and B4. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Rail Madad is the official Indian Railways grievance portal for onboard cleanliness, catering, safety, and staff assistance complaints.

Assets assigned in `00_MASTER_PLAN.md` §3: `SupportIcon`, `RefundIcon`, `SafetyIcon`.

### Binding Invariant
- **Context auto-attachment**: When filed during an active journey, the grievance automatically inherits train number, coach, berth, and PNR without asking the passenger to type them.
- **Honest status tracking**: Updates render chronological progress (`REGISTERED` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED`) using `RailProgress`.

## Files you own

- `src/app/account/grievances/page.tsx` — dedicated grievances dashboard.
- `src/app/account/grievances/GrievanceForm.tsx` — complaint filing form with incident categories (cleanliness, electrical, catering, staff, safety).
- `src/components/account/GrievanceCard.tsx` — complaint card with reference tracking number and status badge.
- `tests/unit/rail-madad.test.tsx` — unit tests.
- `src/app/account/page.tsx` — one additive entry linking to Rail Madad.

## Files you read (frozen by Wave 0)

- `src/domain/grievance/types.ts` — `GrievanceRecord`, `GrievanceCategory`, `GrievanceStatus`.
- `src/store/session.ts` — `session.grievances`, `addGrievance`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `grievance.*` keys.
- `src/components/shell/nav-items.ts` — `ACCOUNT_SUB_NAV_ITEMS`.
- `src/components/icons/` — `SupportIcon`, `RefundIcon`, `SafetyIcon`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Submitting grievance creates unique reference number and adds to store.
  2. Active journey context is auto-filled when journey is active.
  3. Status updates render accurately with `RailProgress`.
