# B6 — Wallet

**Wave 3. Runs in parallel with B7 (loyalty) and C5 (deep TDR). Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding here, and this is the wave where it bites hardest.**

---

## Why this exists

The concept board's tenth screen (`design/ui-concept-10-screens.png`, "Profile / Journey Hub") shows a "Quick Access" row on the profile hub with four tiles: **My Tickets · Wallet · Loyalty · Profile**. `00_MASTER_PLAN.md` §3 assigns this feature the icon assets `PaymentIcon` and `RefundIcon`, already built at `src/components/icons/PaymentIcon.tsx` / `RefundIcon.tsx`.

`02_SPEC.md` §9 lists "wallet ledger" in the Round-1 cut list — cut only because Round 1 had to ship the five signature moments first, not because it is a bad idea. It is now in scope.

This is a **money surface**. `00_MASTER_PLAN.md` §1 invariant 1 and invariant 4 are the two that bite: a balance that could be stale must say when it was last known, and a wallet transaction whose settlement state is not yet known must render as **unknown**, never as "failed" — and never with a retry that could double-process it. The whole point of this product is that unknown is not failure; this is the second surface (after payment recovery) where a judge can see that thesis applied somewhere new.

## Files you own — exclusive to this brief

- `src/domain/wallet/types.ts` — Wave 0 leaves this as an empty scaffold; you fill it in.
- `src/domain/wallet/machine.ts` — new file.
- `src/domain/wallet/service.ts` — new file, optional (deterministic derivation helpers, mirroring `src/domain/rail/service.ts`'s role — only add it if `demo-view-models.ts`'s `frontend.wallet` genuinely doesn't cover what the screen needs; see §2).
- `src/mocks/fixtures/wallet.ts` — new file, optional (e.g. quick-topup presets). Only add it if you need static catalog data; transactions themselves are scenario-derived, not fixture data.
- `src/app/account/wallet/page.tsx` — new route.
- `src/app/account/wallet/WalletLedger.tsx` — new file (the page's client component, following the `page.tsx` + colocated `PascalCase.tsx` pattern used throughout `src/app/journey/[id]/*`).
- `tests/unit/wallet.test.tsx` — new file.
- `src/app/account/page.tsx` — **one additive edit only**, described in §5. This is the one shared file this brief may touch; nothing else in it changes.

Everything else is forbidden, including every file listed in the next section.

## Files you must read but not edit

Frozen by Wave 0, consumed read-only:

- `src/store/session.ts` — read the `wallet` slice shape and whatever setter action Wave 0 added for it (it will follow the existing `setFoodCart` / `upsertServiceRequest` naming pattern — call it, do not add a new one).
- `src/i18n/en.json`, `src/i18n/hi.json` — use the `wallet.*` keys Wave 0 added, via `useT()` (`src/lib/use-t.ts`). Do not invent a local copy table the way `src/app/account/page.tsx` currently does — that page predates the shared i18n catalogue's coverage of this surface; your new page does not need that excuse.
- `src/lib/demo-view-models.ts` — read whatever `frontend.wallet` shape Wave 0 added to `DemoFrontendReadyState`. If it fully covers balance + transaction list, consume it as-is. If it only covers the balance and not per-transaction state, derive the rest yourself in your own files by reading `session.wallet.transactions` directly from the store and running it through your own `src/domain/wallet/machine.ts` — do not edit `demo-view-models.ts` to add it.
- `src/mocks/scenarios/scenarios.ts` — Wave 0's gate commits to adding "a wallet with a pending transaction" scenario. Read it to find which scenario id seeds that state; do not add your own.
- `src/domain/shared/primitives.ts` — `Paise`, `Observed`, `formatINR`. You will use these directly, not reimplement them.

Never read `_archive/`. `BUILD/01`–`06` plus this backlog are authoritative.

**Do not touch, under any circumstance:** `src/domain/services/{machine,types}.ts`, `src/domain/shared/schemas.ts`, `src/components/shell/nav-items.ts`, `src/mocks/scenarios/{types,derive}.ts`, and the shared test files `tests/unit/frontend-route-smoke.test.tsx`, `tests/unit/screens.test.tsx`, `tests/unit/e2e-flows.test.tsx`, `tests/unit/judge-path-simulation.test.tsx`. Every one of these is either frozen after Wave 0 or shared across every wave's builders; an edit from this brief would silently corrupt work seven other agents are doing this week. Your own `tests/unit/wallet.test.tsx` is where your coverage goes.

## 1. Components and primitives to reuse

Do not invent new versions of any of these:

- `Freshness` (`src/components/rail`) — every balance display. This is the literal mechanism for invariant 4's "say when it was last known."
- `RailProgress` (vertical orientation) — a transaction's lifecycle (`Requested ━ Processing ━ Settled`), the same primitive `RefundTimeline.tsx` uses for the refund rail. Do not build a second progress component.
- `Pill` (`src/components/ui`) — transaction status badges. Add no new `PillTone`; reuse `info` for pending/unknown and `cnf`/`cancelled` where they honestly apply, or render the unknown state as plain text next to `Freshness` if no tone fits — never invent a new colour to represent "unknown."
- `EmptyState`, `ErrorState`, `Button`, `Skeleton` (`src/components/ui`) — the standard states. `ErrorState` cannot be given "something went wrong" alone; it requires `preserved` and a next action, same as everywhere else in this codebase.
- `formatINR` (`src/domain/shared/primitives`) — every money display. Never a `₹` string built by hand, never a float.
- `PaymentIcon`, `RefundIcon` (`src/components/icons`) — the two assets named for this feature.
- The page shell pattern (`mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6`) used identically across `account/page.tsx`, `RefundTimeline.tsx`, `CancellationForm.tsx`.

## 2. Domain model

`src/domain/wallet/types.ts`:

```ts
export interface WalletTransaction {
  readonly id: DemoId<'wallettxn'>;
  readonly idempotencyKey: string;
  readonly kind: 'topup' | 'debit' | 'refund_credit';
  readonly amountP: Paise;
  readonly state: WalletTxnState;
  readonly at: IsoInstant;
  /** e.g. "12951 Mumbai Rajdhani fare" or "Wallet top-up" — never empty. */
  readonly note: string;
}
```

`src/domain/wallet/machine.ts` — a `defineMachine` table (same primitive as `bookingMachine`, `serviceMachine`; import from `src/domain/shared/machine.ts`) with **exactly the same shape of guarantee** as `bookingMachine`'s `PAYMENT_UNKNOWN`:

- States at minimum: `PENDING`, `UNKNOWN`, `SETTLED`, `REVERSED`.
- `UNKNOWN` has exactly one outward event (`reconcile` → `RECONCILING` → `SETTLED` or `REVERSED`), mirroring `src/domain/booking/machine.ts`'s `PAYMENT_UNKNOWN` row exactly. There is no event from `UNKNOWN` or `PENDING` to anything you name `FAILED`. A wallet debit that could not be confirmed is not a failure — it is unresolved, exactly like `PAYMENT_UNKNOWN`.
- Write a test in `tests/unit/wallet.test.tsx` asserting this by calling `walletMachine.reachableFrom('UNKNOWN')` and asserting the result never contains a state that reads as failure — the same style of assertion `booking-machine.test.ts` already uses for `bookingMachine`.

The balance itself: read `frontend.wallet` (Wave 0's addition to `DemoFrontendReadyState`) if it already wraps the number in `Observed<Paise>`. If it does not, wrap it yourself in your own page code using `observed()` from primitives — never render a bare number with no `updatedAt`.

## 3. Screen

Route: `/account/wallet`. Reached from the tile added in §5.

States: loading (Skeleton) · balance + ledger (ready) · empty ledger (no transactions yet — `EmptyState`, action "Plan a journey") · a transaction in `UNKNOWN`/`PENDING` state present in the ledger.

Content, top to bottom:

1. Balance, `formatINR`, with `Freshness` immediately beneath it.
2. A "Top up" primary action — simulated only, one denomination picker (Chip group, e.g. ₹100/₹200/₹500), one `Button variant="primary"`. The resulting transaction is idempotency-keyed off a value derived from the chosen amount and the current demo clock minute (same derivation style as `demoId()` / `PaymentAttempt.idempotencyKey` elsewhere) so tapping twice before the first completes cannot create two top-ups.
3. Transaction list, newest first, each row: kind, amount, `RailProgress` (vertical) or a short label + `Freshness`, and for a genuinely `UNKNOWN`/`PENDING` row: the literal word **"Unknown"** (never "Failed"), the same "money may have moved, we are checking" register the recovery screen (`Mobile-Recovery` pattern, `src/domain/booking/machine.ts` `paymentCopy()`) already uses — and **no retry affordance on that row**. If you want a "Check status" action, it may only ever call `reconcile`, never re-attempt the top-up itself.

## 4. Honesty constraints specific to this feature

- Money is `Paise`, always. `wallet.balanceP`, every `WalletTransaction.amountP` — integers, never a float, never a bare `number` in a prop without the branded type.
- A stale balance says so via `Freshness`, using the same `staleAfterMin` convention already established (5 minutes default).
- An `UNKNOWN`/`PENDING` transaction never renders the word "Failed," never offers a second "Top up" button that could double-charge while it is unresolved, and its only next action is a status check that maps to the machine's `reconcile` event.
- Nothing here is a real payment gateway. The top-up control's copy must make "Simulated" legible without relying on colour alone (invariant from `02_SPEC.md` §8 — no colour-only status).

## 5. The one shared-file edit: `src/app/account/page.tsx`

This brief owns the **only** edit any Wave 3 feature makes to the account hub. B7 (loyalty) explicitly does not touch this file — you add its entry point too, because the concept board draws Wallet and Loyalty as one adjacent tile pair on the same "Quick Access" row, and two builders editing the same file in parallel is exactly the failure mode `00_MASTER_PLAN.md` §0 exists to prevent.

Add one new section (matching the existing `<section aria-label=... className="rounded-xl border border-divider bg-white p-4">` pattern already used for Profile/Passengers/Trips/Ticket/Refund/Grievances) containing exactly two link tiles: **Wallet** → `/account/wallet`, **Loyalty** → `/account/loyalty`. Do this as a pure addition — do not reorder, rename, or restructure any existing section, and do not touch the `COPY` table's existing keys (adding two new ones for your two tile labels is fine).

B7's page at `/account/loyalty` will exist by the time this wave lands; a `Link` to it compiles and renders correctly regardless of build order within the wave. If `/account/loyalty` is genuinely missing when you finish, that is a gap to report to the orchestrator — do not build loyalty's screen yourself to compensate.

## Acceptance criteria

- `tests/unit/wallet.test.tsx` renders `/account/wallet` via `WalletLedger` (or `page.tsx`) directly (mock `next/navigation` per the existing convention in `tests/unit/journey-services.test.tsx`) and asserts **real derived content**: a formatted rupee balance (`formatINR` output, not a placeholder), at least one transaction's real amount and kind, and — using the `wallet_pending` (or whichever id Wave 0 seeded) scenario — that the pending transaction's row shows the literal text "Unknown" and does **not** show "Failed" anywhere on the page.
- A machine test asserting `UNKNOWN`/`PENDING` never reaches a failure-named state.
- A test asserting a second top-up tap with an unresolved first top-up does not create two transactions (idempotency).
- `account/page.tsx`'s existing tests (wherever `screens.test.tsx` or `frontend-route-smoke.test.tsx` cover it) still pass unmodified — your addition must be purely additive.

## UI polish

Deferred by user decision. Build the states correctly and consistently with existing primitives; do not spend time refining spacing, colour or typography beyond what the primitives already give you for free.

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline is **364 tests across 29 files** (`00_MASTER_PLAN.md` §4) — it may only grow. If `cancel-refund.test.tsx`, `judge-path-simulation.test.tsx`, or `screens.test.tsx` time out under parallel load, that is documented CPU contention (§4) — confirm by rerunning in isolation and say so explicitly rather than treating it as your bug.
