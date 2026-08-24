# C7 — Admin Operations Console

**Wave 5 (Feature 3 of 3). Runs serially and strictly after Waves 1–4 and B8/B9 are complete. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first.**

---

## Why this exists

For evaluators, judges, and developers inspecting Yaatri, the Admin Console at `/admin` provides a single comprehensive view of all mock engines, active scenarios, simulated clock progression, seeded train inventories, and system state inspectors.

### Binding Invariant (Constitution §1, Invariant 7)
- **Isolated internal route**: `/admin` is reached directly. It is **never** linked in passenger navigation (`NAV_ITEMS` or bottom nav).
- **Read-only state inspector**: Exposes scenario switcher, clock stepper, and state inspection without interfering with active passenger sessions unless explicitly triggered.

## Files you own

- `src/app/admin/page.tsx` — dedicated route for `/admin`.
- `src/app/admin/AdminDashboard.tsx` — dashboard showing active scenario, demo clock, booking engine state, wallet ledger, grievances, and active service requests.
- `src/components/admin/StateInspectorCard.tsx` — interactive JSON view and quick scenario switcher.
- `tests/unit/admin-console.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — reads full session state.
- `src/mocks/scenarios/*` — `SCENARIOS`, `SCENARIO_IDS`.
- `src/domain/**/*` — domain definitions.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. `/admin` renders without crashing.
  2. Active scenario and clock are displayed accurately.
  3. No passenger nav items link to `/admin`.
