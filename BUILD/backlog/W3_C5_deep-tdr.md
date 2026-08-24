# C5 — Deep TDR (Ticket Deposit Receipt)

**Wave 3. Runs in parallel with B6 (wallet) and B7 (loyalty). Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding here, and this is the wave where it bites hardest.**

---

## Why this exists

`01_BRIEF.md` §6 names TDR explicitly as one of the six disconnected things a real IRCTC journey scatters across portals — "PNR, catering, cancellation, TDR, live status or grievance" — and lists "deep TDR" in the cut list (§6, and again `02_SPEC.md` §9) as something cut only for Round-1 time pressure, not for lack of merit. `00_MASTER_PLAN.md` §3 names it plainly: "the full Ticket Deposit Receipt flow."

A TDR is what a passenger files when a confirmed e-ticket could not be used and the normal cancel-for-refund path does not apply cleanly — the train was cancelled, ran more than 3 hours late and they chose not to travel, an AC coach failed, a waitlisted ticket never confirmed and they did not travel, or similar. It is filed against a specific booking, reviewed, and resolved days later — the review window is exactly the kind of prolonged "we don't know yet" state this product's whole thesis is built to handle honestly.

`00_MASTER_PLAN.md` §1's closing note groups TDR with wallet, loyalty and refunds as a "new money surface": invariant 1 and invariant 4 apply directly. A TDR under review is not a rejection. Rendering "Under review" as "Rejected" before the machine has actually reached that state would be the exact same lie invariant 1 forbids for payment — just relocated to a new screen.

## Files you own — exclusive to this brief

- `src/domain/tdr/types.ts` — new file (no Wave 0 scaffold exists for this domain — Wave 0's scaffold list is `{wallet,loyalty,discover,stay,bus,grievance}`, and TDR is not on it; you create this domain from scratch, entirely your own, which is exactly why it carries no collision risk).
- `src/domain/tdr/machine.ts` — new file.
- `src/app/journey/[id]/tdr/page.tsx` — new route.
- `src/app/journey/[id]/tdr/TdrRequestForm.tsx` — new file (page's client component, following the `page.tsx` + colocated component pattern of `journey/[id]/cancel/` and `journey/[id]/refund/`).
- `tests/unit/tdr.test.tsx` — new file.
- `src/app/journey/[id]/JourneySpace.tsx` — **one additive edit only**, described in §5. This is the only shared file this brief touches.

Everything else is forbidden.

## Files you must read but not edit

Frozen by Wave 0, consumed read-only:

- `src/store/session.ts` — read the `tdrRequests` slice (a list, per Wave 0's brief) and whatever setter action Wave 0 added. Call it; do not add a new one.
- `src/i18n/en.json`, `src/i18n/hi.json` — use the `tdr.*` keys via `useT()`.
- `src/lib/demo-view-models.ts` — Wave 0's own brief lists what it adds to `DemoFrontendReadyState` ("wallet balance, loyalty standing, travel history, active wake-up alerts, open grievances") and **TDR is not in that list.** Do not expect a `frontend.tdr` field. Read `frontend.activeJourney`, `frontend.ticket`, `frontend.paymentAttempt` and `frontend.now` (all already present) and combine them with `session.tdrRequests` read directly from the store inside your own `TdrRequestForm.tsx` — exactly the way `CancellationForm.tsx` computes its own cancellation estimate locally rather than expecting the view model to do it. Never edit `demo-view-models.ts` to add a field.

Existing, not frozen by Wave 0, but **owned by other work and not yours to restructure** — read for pattern only:

- `src/app/journey/[id]/cancel/CancellationForm.tsx` and `src/app/journey/[id]/refund/RefundTimeline.tsx` — your closest structural analogues. Read both fully before writing `TdrRequestForm.tsx`; you are building the third member of this family (cancel / refund / TDR), and it should look like it belongs next to them, not like a different feature team built it.
- `src/domain/resolve/types.ts`, `src/domain/resolve/machine.ts` — `Cancellation`, `Refund`, `CancellationState`, `RefundState`. Do not import from these for your own domain types (TDR is its own domain, per above), but your `TdrRequest` type should carry the same sentence shape these do: what happened → current state → money impact → timeline → next action.

Never read `_archive/`.

**Do not touch, under any circumstance:** `src/app/account/page.tsx` (B6 owns the one Wave 3 edit to it, for wallet/loyalty tiles — TDR's entry point is journey-scoped, not account-scoped, so it does not belong there anyway), `src/app/journey/[id]/cancel/*`, `src/app/journey/[id]/refund/*`, `src/domain/services/{machine,types}.ts`, `src/domain/shared/schemas.ts`, `src/components/shell/nav-items.ts`, `src/mocks/scenarios/{types,scenarios,derive}.ts`, and the shared test files `tests/unit/frontend-route-smoke.test.tsx`, `tests/unit/screens.test.tsx`, `tests/unit/e2e-flows.test.tsx`, `tests/unit/judge-path-simulation.test.tsx`, `tests/unit/cancel-refund.test.tsx`.

## 1. Components and primitives to reuse

- `TicketCard` (`src/components/journey`) — show the ticket the TDR is being filed against, exactly as `CancellationForm.tsx` does.
- `RailProgress` (vertical) — the TDR's own lifecycle rail (`Filed ━ Under review ━ Outcome`), same primitive as the refund rail.
- `Pill` — passenger/ticket status badges, reusing `passengerBadge()`'s tone mapping style from `CancellationForm.tsx` (do not duplicate its exact function — write your own small equivalent scoped to your file, since you may not import from `cancel/CancellationForm.tsx`, which is not yours to depend on as a module boundary).
- `Freshness` — on the TDR's current state, always.
- `EmptyState`, `ErrorState`, `Button` (`src/components/ui`).
- `formatINR` — any refund estimate the TDR implies.

## 2. Domain model

`src/domain/tdr/types.ts`:

```ts
export const TDR_REASONS = [
  'train_cancelled',
  'train_late_over_3h',
  'ac_failure',
  'waitlisted_not_travelled',
  'party_partially_travelled',
] as const;
export type TdrReason = (typeof TDR_REASONS)[number];

export interface TdrRequest {
  readonly id: DemoId<'tdr'>;
  readonly idempotencyKey: string;
  readonly bookingId: DemoId<'booking'>;
  readonly reason: TdrReason;
  readonly state: TdrState;
  readonly requestedAt: IsoInstant;
  /** Present once the machine reaches a terminal state — never fabricated earlier. */
  readonly estimatedRefundP: Paise | null;
}
```

`src/domain/tdr/machine.ts` — a `defineMachine` table (`src/domain/shared/machine.ts`) with states at minimum `NONE`, `FILED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`. Unlike `bookingMachine`'s `PAYMENT_UNKNOWN`, `REJECTED` here is a **legitimate terminal outcome**, not a forbidden word — a real TDR can genuinely be rejected. The invariant is narrower and just as strict: **`REJECTED` may only be shown once the machine has actually transitioned into it.** `UNDER_REVIEW` must never render copy that reads as a rejection, a hint of a rejection, or a probability of one. There is no "likely to be rejected" — that would be inventing the exact fake confidence invariant 4 forbids.

Filing is idempotency-keyed off the booking id (one TDR per booking in this demo, mirroring `Cancellation.idempotencyKey`) — a second "File a TDR" tap for the same booking while one is already `FILED`/`UNDER_REVIEW` must not create a second request. Follow `CancellationForm.tsx`'s pattern of short-circuiting to a "already in progress" view when `frontend`-derived state shows one exists (see §3, second bullet).

## 3. Screen

Route: `/journey/[id]/tdr`. Gate exactly like `CancellationForm.tsx` and `RefundTimeline.tsx` do — in this order:

1. `!store.demoJourneyActive` → `EmptyState`, "No active journey," action to `/plan`.
2. `frontend.kind === 'unavailable'` → `ErrorState` with `frontend.error.message` and `preserved`.
3. `frontend.ticket.kind !== 'available'` → `ErrorState`, honest per ticket kind ("still checking" vs "no ticket to cancel" — same two-way split `CancellationForm.tsx` already makes).
4. An existing `TdrRequest` for this booking already in `session.tdrRequests` → short-circuit straight to the status view (rail + current state + estimated refund if terminal), with **no** form to file another one.
5. Otherwise: the filing form — ticket summary, reason picker (`Select` or a `Chip` group over `TDR_REASONS`, each with a plain-language label via `tdr.*` i18n keys, never the raw enum shown to a passenger), one `Button variant="primary"` "File TDR request," disabled until a reason is chosen.

On submit: create the `TdrRequest` in `FILED` state, immediately advance it through the machine to `UNDER_REVIEW` (mirroring how a real TDR is auto-acknowledged and then queued), and render the status view. A terminal outcome (`APPROVED`/`REJECTED`) is reached only through whatever scenario Wave 0 seeded ("a TDR under review," per its gate) — if that scenario's demo clock advances past a resolution point, your view must reflect it; if it does not, `UNDER_REVIEW` is the honest and complete state to show, indefinitely, exactly as `PAYMENT_UNKNOWN` never times out into a fabricated resolution.

## 4. Honesty constraints specific to this feature

- `UNDER_REVIEW` never renders as, or implies, `REJECTED`. No probability, no "likely," no colour that reads as a warning before the machine says so.
- `estimatedRefundP` is `null` until the machine reaches a terminal state — never show a number "in case" while review is ongoing. Once terminal, it is real `Paise`, formatted via `formatINR`.
- No duplicate filing: idempotency at the domain layer, not just a disabled button — the same discipline `04_ENGINEERING.md` §6 requires of payment.
- The reason a TDR was filed is always shown back to the user in plain language, never just as the enum key.

## 5. The one shared-file edit: `src/app/journey/[id]/JourneySpace.tsx`

Add exactly one new conditional link, following the existing pattern of the refund-update link at the bottom of the file (the `refund && isRefundOpen(refund.state)` block). Yours should read roughly: when the ticket is `available` and no `TdrRequest` already exists for this booking in `session.tdrRequests`, show a small link to `/journey/${activeJourney.id}/tdr` — "Travel didn't happen? File a TDR." This is a pure addition at the end of the existing JSX tree. Do not reorder, remove, or restructure any existing section (the offline banner, ticket card, route section, platform section, onboard-help grid, or the existing refund link) — `journey-services.test.tsx` and other suites already assert this file's current content, and your job is to extend it, not touch it.

## Acceptance criteria

- `tests/unit/tdr.test.tsx` renders the TDR flow end to end against a real scenario (mock `next/navigation` per the convention in `tests/unit/journey-services.test.tsx`): files a request, asserts it lands in `UNDER_REVIEW`, asserts the screen shows real derived content (the real PNR, the real reason label, not a placeholder), and asserts a second filing attempt does not create a second `TdrRequest`.
- A machine test asserting `REJECTED` is reachable only via an explicit terminal transition, and that no path exists from `UNDER_REVIEW` that a UI could accidentally read as a rejection while still under review (i.e. no state literally implies rejection short of `REJECTED` itself).
- A test asserting `JourneySpace.tsx`'s new link only appears when no TDR already exists for the booking, and that every pre-existing assertion about that file (offline banner, ticket, route, platform, onboard-help grid, refund link) still passes unmodified.

## UI polish

Deferred by user decision. Build the states correctly and consistently with existing primitives; do not spend time on visual refinement.

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline is **364 tests across 29 files** — it may only grow. If `cancel-refund.test.tsx`, `judge-path-simulation.test.tsx`, or `screens.test.tsx` time out under parallel load, that is documented CPU contention (`00_MASTER_PLAN.md` §4) — confirm by rerunning in isolation and say so explicitly rather than treating it as your bug.
