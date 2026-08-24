# B7 — Loyalty

**Wave 3. Runs in parallel with B6 (wallet) and C5 (deep TDR). Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding here.**

---

## Why this exists

The concept board's tenth screen (`design/ui-concept-10-screens.png`, "Profile / Journey Hub") draws a "Quick Access" row on the profile hub with four tiles: **My Tickets · Wallet · Loyalty · Profile**. `00_MASTER_PLAN.md` §3 assigns this feature the same icon assets as wallet — `PaymentIcon`, `RefundIcon` (already built at `src/components/icons/`) — since loyalty redemption is, structurally, another small ledger next to the wallet.

`02_SPEC.md` §9 lists "loyalty" in the Round-1 cut list — cut for time, not for merit. It is now in scope.

Grouped with wallet and TDR under `00_MASTER_PLAN.md` §1's "new money surfaces" note: invariant 1 and invariant 4 apply here too, specifically wherever loyalty touches money — a points balance that could still change (pending crediting, a possible reversal) must say so, and any rupee-equivalent value a redemption implies must be real `Paise`, never a decorative float.

## Files you own — exclusive to this brief

- `src/domain/loyalty/types.ts` — Wave 0 leaves this as an empty scaffold; you fill it in.
- `src/domain/loyalty/tiers.ts` — new file: pure functions deriving tier from points (see §2). Prefer this over a full `defineMachine` unless you find you actually need transition guards — a tier is a derived read, not something a screen requests a transition into.
- `src/mocks/fixtures/loyalty.ts` — new file, optional (a small static redemption catalog — "500 points → ₹50 fare credit," etc. — if you build redemption; skip it if you keep the surface to balance + history for this pass).
- `src/app/account/loyalty/page.tsx` — new route.
- `src/app/account/loyalty/LoyaltyProgress.tsx` — new file (page's client component).
- `tests/unit/loyalty.test.tsx` — new file.

Everything else is forbidden. In particular: **`src/app/account/page.tsx` is not yours.** B6 (wallet) owns the one additive edit to that file this wave and adds your entry tile (`/account/loyalty`) as part of its own brief, because the concept board draws Wallet and Loyalty as one adjacent tile pair — two builders editing the same shared file in parallel is exactly what `00_MASTER_PLAN.md` §0 forbids. Build only the destination screen. If the tile pointing at `/account/loyalty` is missing when you finish, that is a gap to report to the orchestrator, not something to fix by editing `account/page.tsx` yourself.

## Files you must read but not edit

Frozen by Wave 0, consumed read-only:

- `src/store/session.ts` — read the `loyalty` slice (`{ points: number, tier: string }` per Wave 0's brief) and whatever setter action Wave 0 added for it. Call it; do not add a new one.
- `src/i18n/en.json`, `src/i18n/hi.json` — use the `loyalty.*` keys via `useT()` (`src/lib/use-t.ts`). Do not build a local copy table.
- `src/lib/demo-view-models.ts` — read whatever `frontend.loyalty` ("loyalty standing") shape Wave 0 added to `DemoFrontendReadyState`. Consume it; if it does not cover something you need (e.g. a points-history list), derive that yourself in your own files from `session.loyalty` directly, following the same pattern as B6's wallet ledger — never edit this file.
- `src/domain/shared/primitives.ts` — `Paise`, `Observed`, `formatINR`.

Never read `_archive/`.

**Do not touch, under any circumstance:** `src/app/account/page.tsx`, `src/domain/services/{machine,types}.ts`, `src/domain/shared/schemas.ts`, `src/components/shell/nav-items.ts`, `src/mocks/scenarios/{types,scenarios,derive}.ts`, and the shared test files `tests/unit/frontend-route-smoke.test.tsx`, `tests/unit/screens.test.tsx`, `tests/unit/e2e-flows.test.tsx`, `tests/unit/judge-path-simulation.test.tsx`.

## 1. Components and primitives to reuse

- `RailProgress` (horizontal) — tier progress ("Silver · 340 / 500 to Gold"), the same primitive that drives booking steps and the journey rail elsewhere. Do not build a bespoke progress bar.
- `Pill` — tier badge. Reuse the `info` tone; do not invent a new tone per tier (four new colours for four tiers is exactly the kind of scope creep `00_MASTER_PLAN.md` §5's "UI polish is explicitly deferred" exists to head off).
- `Freshness` — anywhere a points balance could still change (see §3).
- `EmptyState`, `ErrorState`, `Button` (`src/components/ui`).
- `formatINR` — the moment you show any rupee-equivalent of points, and only via this.
- `PaymentIcon`, `RefundIcon` (`src/components/icons`).
- The standard page shell (`mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6`).

## 2. Domain model

`src/domain/loyalty/types.ts`:

```ts
export const LOYALTY_TIERS = ['bronze', 'silver', 'gold', 'platinum'] as const;
export type LoyaltyTier = (typeof LOYALTY_TIERS)[number];

export interface LoyaltyEntry {
  readonly id: DemoId<'loyaltyentry'>;
  readonly kind: 'earn' | 'redeem';
  readonly points: number;
  readonly journeyId: DemoId<'journey'> | null;
  readonly at: IsoInstant;
  readonly note: string;
  /** Only present for 'earn': a journey's points are not final until completion. */
  readonly pending?: boolean;
}
```

Do not model `tier` as a bare `string` in your own new types even though the session slice's raw shape uses one (`{ points: number, tier: string }` per Wave 0) — narrow it to `LoyaltyTier` at the boundary where you read it out of the store, the same way the rest of this codebase never lets a stringly-typed value travel further than it has to.

`src/domain/loyalty/tiers.ts` — a pure, deterministic function `tierForPoints(points: number): LoyaltyTier` plus `pointsToNextTier(points: number): number | null` (null at the top tier). No `Math.random()`, no wall-clock reads — same constraint as everything else in this build (`00_MASTER_PLAN.md` §1 invariant 3).

## 3. Screen

Route: `/account/loyalty`. Reached from the tile B6 adds to `/account`.

States: loading (Skeleton) · standing + history (ready) · no history yet (`EmptyState`).

Content, top to bottom:

1. Current tier (`Pill`) and points balance.
2. Progress toward the next tier: `RailProgress` (horizontal) or a simple labelled bar built from the same design tokens — points earned vs. points needed, with the exact number remaining stated in text (never just a bar with no number, per `02_SPEC.md` §3's "code always first, meaning always second" grammar — here the grammar is "current standing, then what's next").
3. Points history, newest first. Any `earn` entry still `pending: true` (points credited but the journey has not yet completed, so the credit could still be reversed) must carry `Freshness` and a short honest note — "Pending until your journey completes" — never presented identically to a settled entry.
4. If you build redemption from `src/mocks/fixtures/loyalty.ts`: any listed reward's rupee-equivalent value renders via `formatINR` from a real `Paise` field, never a decorative "≈ ₹50" string assembled from a float.

## 4. Honesty constraints specific to this feature

- A pending points credit is not the same as a settled one, visually and textually — this is invariant 4 ("unknown is first-class, never defaulted") applied to a lower-stakes surface than payment, but the same rule: do not fold "might still change" into a number that reads as final.
- Any rupee-equivalent of points is `Paise`, formatted via `formatINR`. Never a float rupee value anywhere in this feature's code.
- No fabricated confidence or percentage on "how close to the next tier" beyond the literal points-remaining number — this mirrors invariant 4's ban on fake precision (`02_SPEC.md` §3's "never a percentage" rule for waitlist confidence; the same discipline applies here even though loyalty tiers are not a waitlist).
- Nothing here implies a real partnership, real redemption catalog, or real monetary instrument. If you add a redemption catalog, its copy must be legible as simulated, not relying on colour alone.

## Acceptance criteria

- `tests/unit/loyalty.test.tsx` renders `/account/loyalty` (mock `next/navigation` per the convention in `tests/unit/journey-services.test.tsx`) and asserts real derived content: the actual tier label, the actual points balance, and — using whichever scenario seeds a pending points entry (check Wave 0's scenario additions; if none seeds one, construct the loyalty state directly via `useSessionStore.setState` in the test) — that a pending entry is visibly distinguished from a settled one in the rendered text, not just in a `data-` attribute nobody reads.
- A `tiers.ts` test asserting `tierForPoints` is a pure function of its input across the tier boundaries (no off-by-one at a threshold).
- If a redemption catalog exists, a test asserting its displayed rupee value matches `formatINR` output for the underlying `Paise` field exactly.

## UI polish

Deferred by user decision. Build the states correctly; do not spend time on visual refinement beyond what the existing primitives already provide.

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline is **364 tests across 29 files** — it may only grow. If `cancel-refund.test.tsx`, `judge-path-simulation.test.tsx`, or `screens.test.tsx` time out under parallel load, that is documented CPU contention (`00_MASTER_PLAN.md` §4) — confirm by rerunning in isolation and say so explicitly rather than treating it as your bug.
