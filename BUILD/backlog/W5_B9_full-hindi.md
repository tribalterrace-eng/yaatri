# B9 — Full Hindi

**Runs in Wave 5, serial. See `BUILD/backlog/W5_SEQUENCING.md` for the recommended order and why — this brief assumes Waves 0–4 are complete and gate-green, and recommends B9 run first of the three Wave 5 features.**
Read `BUILD/backlog/00_MASTER_PLAN.md` §1 (constitution) first — the invariants that bite this feature are called out below, not restated in full.

---

## Why this exists

`BUILD/NEXT_SESSION_PICKUP.md` §7 states the honest current position plainly:

> Bilingual coverage is the booking spine plus chrome, not the whole app. The 135-key catalogue covers `nav`, `status`, `action`, `landing`, `home`, `plan`, `compare`, `train`, `booking`, `footer`. `/journey`, `/services`, `/trust`, `/how-it-scales`, `/tatkal` have no keys and stay English. `/account` has its own inline bilingual copy... Assistant *answers* are English-only; the prepared questions are Hinglish by design.

That is the floor of this brief's scope, not the whole of it — investigation of the actual source turned up more. **Until this feature lands, no document or video may describe Yaatri as "fully bilingual." That claim becomes true for the first time when this brief's acceptance criteria are met, not before.**

---

## Read first, do not read `_archive/`

- `BUILD/02_SPEC.md` §6 (Language and voice) — the translate-meaning-not-words example, the voice rules, the Devanagari +30% expansion rule.
- `BUILD/03_DESIGN.md` §2 (Typography — tabular numerals, Devanagari line-height) and §5 (`RailProgress`, `StatusExplained`, `ClassQuotaSwitch`).
- `src/lib/i18n.ts` — the whole mechanism is nine lines: `t(locale, key)` indexes `{ en, hi }` by a `MessageKey` derived from `keyof typeof en`. `src/lib/use-t.ts` binds it to the persisted `session.locale` via `useT()`/`useLocale()`.
- `src/i18n/en.json` and `src/i18n/hi.json` — read the full 135-key catalogue before adding anything, so you extend namespaces instead of duplicating meaning under a new name.

## The one deliberate exception to "Wave 0 files are frozen"

`00_MASTER_PLAN.md` §0 freezes Wave 0's shared contracts — including `src/i18n/en.json` / `hi.json` — so that four **parallel** agents in Waves 1–4 cannot collide on the same file. That risk does not exist here: Wave 5 is serial, you are the only agent touching the tree, and every edit you make is additive (new keys, never a change to the meaning or shape of the 135 that exist). That is the same additive discipline Wave 0 itself was held to. **You are the one wave explicitly authorized to reopen `en.json` and `hi.json`** — every other Wave 1–4 brief must still treat them as read-only.

Keep the two files in **exact key parity**. `i18n.ts`'s indexed lookup gives you some structural pressure toward this already (a key missing from `hi.json` that a component calls through `t()` will not type-check cleanly against `messages[locale][key]`), but add an explicit test as a backstop — see Acceptance criteria.

---

## Scope — four kinds of gap, not one

### 1. Whole routes with zero keys

`/journey` (list, `[id]` Journey Space, `food`, `services`, `cancel`, `refund`), `/services` (top-level — thin wrapper, see below), `/trust`, `/how-it-scales`, `/tatkal`. Add namespaces (`journey.*`, `food.*`, `services.*`, `cancel.*`, `refund.*`, `trust.*`, `scale.*`, `tatkal.*` or similar — pick names that don't collide with Wave 0's `trip.*`/`grievance.*` etc.) and wire every page/component through `useT()`.

**`src/app/services/page.tsx` (the nav-linked route) renders the exact same `ServiceRequestGrid` component as `src/app/journey/[id]/services/page.tsx`.** Translate `ServiceRequestGrid.tsx` once; both routes pick it up. The wrapper page itself still has its own strings ("Services", the no-journey empty state) — translate those too, reusing an existing key (e.g. `home.planJourney`) where the text is identical rather than minting a duplicate.

### 2. Namespaces that exist but weren't wired up

`plan.class` and `plan.quota` already exist in **both** `en.json` (`"Class"`, `"Quota"`) and `hi.json` (`"क्लास"`, `"कोटा"`) — and are consumed nowhere. `src/components/rail/ClassQuotaSwitch.tsx` hardcodes `"Class"` and `"Quota"` as literal JSX text instead. Wire the component to the two keys that were already written for it. The four `quotaLabel()` values (`General`, `Tatkal`, `Ladies`, `Senior citizen`) have no key at all — add them.

### 3. Shared components whose hardcoded strings leak into surfaces that are supposedly already bilingual

Route-level thinking ("which pages have no keys") misses this class of bug. Three confirmed examples — audit for more of the same shape:

- **`src/lib/demo-view-models.ts`** (a Wave 0 file, same exception as above applies) builds `RailStep[]` arrays with hardcoded English `label`s directly in derivation logic: the journey rail (`'Upcoming'`, `'Preparing'`, `'At station'`, `'Onboard'`, `'Arriving'`, `'Completed'`) and the payment reconciliation rail (`'Requested'`, `'Bank contacted'`, `'Reconciling'`, `'Outcome'`). These render on `/home`, `/journey/[id]`, and the payment recovery flow — surfaces the 135-key catalogue supposedly already covers.
- **`src/components/journey/ServiceRequestCard.tsx`** hardcodes its own rail (`'Requested'`, `'Assigned'`, `'On the way'`, `'Done'`) — the exact same `ServiceRequestCard` the spec (§5) says is shared across food, cleaning, water, porter, medical and safety.
- **`src/app/journey/[id]/cancel/CancellationForm.tsx`** and **`src/components/journey/TicketCard.tsx`** hardcode per-passenger status labels/meanings (`'Cancelled'`, `'This passenger is cancelled...'`) — `TicketCard` renders on `/account`, which is nominally bilingual today via its own copy table.

These functions currently return plain strings; the cleanest fix is to have them return a translation **key** (or accept a `t` function / locale) so the JSX layer resolves the display text, rather than resolving it inside the derivation helper. If reshaping `demo-view-models.ts`'s return type would break other consumers, that's a real constraint — work around it locally (e.g., a small locale-aware lookup at the point of use) rather than leaving six-plus user-visible words permanently English. Do not treat "this file is nominally frozen" as an excuse to skip real, visible copy — closing exactly this kind of gap is why this feature exists.

Also sweep the many literal `label:`/`title:`/`body:` props passed to `ErrorState`/`EmptyState` across `journey/`, `book/`, `tatkal/` (e.g. `altAction={{ label: 'Choose a train', href: ... }}`, `action={{ label: 'Plan a journey', href: '/plan' }}`) — dozens of occurrences, several sitting in files that are otherwise already translated.

### 4. Residual English inside the already-bilingual booking spine

`src/app/book/[draftId]/pay/PaymentForm.tsx` proves the 135-key catalogue's own coverage is incomplete, not just absent elsewhere: line 20 hardcodes `altAction={{ label: 'Choose a train', ... }}` in the same JSX return that, one line later, correctly calls `t('booking.reviewBookingAction')` for a near-identical action. The same file also hardcodes `"Total:"`, `"Idempotency reference:"`, and the primary button's `Pay {formatINR(...)}` text. **Audit component-by-component, not route-by-route** — a route having *some* `t()` calls does not mean it has *all* of them.

### 5. `/account`'s inline copy table

`src/app/account/page.tsx` keeps its own `COPY: Record<AccountLocale, Record<string, string>>` rather than the shared catalogue. Its own comment says why: *"The shared `src/i18n/*.json` files are Task 7's to extend — this stays local so the toggle works today without touching a frozen file."* That constraint is gone now. **Migrate this table into `en.json`/`hi.json` under a new `account.*` namespace, delete the local `COPY` object, and switch the page to `useT()`/`useLocale()` like every other surface.** Two independent bilingual mechanisms in one app is itself a small honesty risk — a future edit to one and not the other is exactly the kind of drift this consolidation prevents. Keep `DEMO_USER` (the fixed fixture) as-is; only the copy table moves.

### 6. Assistant answers — the largest single piece of work here

Two independent, hardcoded implementations of the deterministic matcher exist and must not drift apart:

- **`src/components/assistant/AssistantSheet.tsx`**, function `respond()` — the one actually wired to the UI. Five prepared-question IDs (`rac | late | food | payment | refund`), each a pure function of `(id, context, frontend, hasJourney)` returning `AssistantResponse`.
- **`src/app/api/assistant/route.ts`** — a parallel freeform-keyword matcher, unit-tested (`tests/unit/api-routes.test.ts`) but not called by any UI component today. Keep its answer text consistent with the sheet's, even though it isn't user-reachable — an unused endpoint that answers differently from the real one is its own small lie waiting to be discovered.

**Do not touch `PREPARED_QUESTIONS`.** The five questions stay Hinglish exactly as written (`'RAC ka matlab kya hai?'` etc.) — the spec's own comment above them explains this is deliberate: *"the prepared QUESTIONS stay Hindi/Hinglish whatever this is set to — that is what 'Hinglish-aware' means for a matcher with no model."* Your job is the **answers**, which today are returned identically regardless of `context.locale` — some already read as Hinglish (`'Aap board kar sakte hain...'`), others are plain English embedded in the same functions (`` `${trainNumber} is running ${delay} minutes late.` ``, `` `${formatINR(refund.amountP)} requested. Expected by ${expectedBy}.` ``) — and neither varies when the toggle is flipped. Branch every one of the five answers (plus the two shared fallback strings — no journey, and `frontend.kind !== 'ready'`) on `locale`. `AssistantContext.locale` is `'en' | 'hi' | 'hinglish'`, but the live UI only ever sets `'en'` or `'hi'` (it's assigned straight from `session.locale`, which is typed to those two) — branch on those two; treat an incoming `'hinglish'` (only reachable via the freeform API route) the same as `'hi'`, since the questions are Hinglish anyway.

Write real Hindi a passenger would use for the answers — plain everyday words, following the same "translate meaning, not words" instruction as the rest of §6, not transliterated English. Reuse the RAC example already in `02_SPEC.md` §6 as your calibration for tone and register.

---

## Files you may edit

- `src/i18n/en.json`, `src/i18n/hi.json` — additive only, exact key parity (the one named exception above)
- `src/lib/demo-view-models.ts` — narrowly, only to stop embedding literal English `label`s in `RailStep` construction (the other exception above); do not otherwise reshape it
- Every page/component under `src/app/journey/**`, `src/app/services/**`, `src/app/trust/**`, `src/app/how-it-scales/**`, `src/app/tatkal/**`, `src/app/account/page.tsx`
- `src/components/rail/ClassQuotaSwitch.tsx`
- `src/components/journey/ServiceRequestCard.tsx`, `src/components/journey/TicketCard.tsx`
- `src/components/assistant/AssistantSheet.tsx`
- `src/app/api/assistant/route.ts`
- Any other component you find with a hardcoded, passenger-facing string reachable from a route the catalogue claims to cover — the four categories above are proof of pattern, not an exhaustive list

## Files you must read but not edit

- Everything Wave 1–4 built for its own domains (`wallet`, `loyalty`, `discover`, etc.) — those features are responsible for wiring their own Wave-0-provisioned namespaces as they were built; if you find one that didn't, stop and report rather than silently fixing scope that belongs to another feature's acceptance criteria.
- `src/store/session.ts`, `src/mocks/scenarios/*`, `src/lib/demo-view-models.ts` beyond the narrow `RailStep`-label fix above — no new state, no new derived fields.
- `src/components/shell/nav-items.ts` — copy only, via its existing `key: MessageKey` field; do not restructure it.

---

## Honesty constraints that bite this feature

- **Invariant 3 (determinism)** — translated strings are static text or pure functions of existing state; never introduce a `Math.random()` pick between phrasings.
- **Invariant 4 (unknown is first-class)** — a Hindi `.meaning` string must carry the same honesty as its English counterpart. Do not simplify away an "unknown"/"stale" nuance because the Hindi phrasing is harder to write; if you can't say it precisely, say it plainly rather than confidently.
- The five prepared questions are Hinglish **by design** — translating them into pure Hindi would itself be a regression against `02_SPEC.md` §6's own instruction. Leave them alone.
- Layouts must survive Devanagari's ~30% length expansion (`03_DESIGN.md` §2, §4). Spot-check the longest new Hindi strings (likely the assistant answers and the `how-it-scales` prose) at 360×800.
- Do not claim "fully bilingual" anywhere in your own commit notes or comments until every item above is closed and the gate is green — that phrase's truth is the acceptance bar for this whole feature, not a marketing description of partial progress.

---

## Acceptance criteria

- A test asserting `Object.keys(en.json)` and `Object.keys(hi.json)` are set-equal — the backstop for key parity this catalogue has never had before.
- For each of `/journey`, `/journey/[id]`, `/journey/[id]/food`, `/journey/[id]/services`, `/journey/[id]/cancel`, `/journey/[id]/refund`, `/services`, `/trust`, `/how-it-scales`, `/tatkal`: a test that renders the route with `locale: 'hi'` and asserts real Hindi text appears (a specific Devanagari string from the new catalogue), not merely that render didn't throw.
- A test on `ClassQuotaSwitch` asserting the "Class"/"Quota" headings and all four quota chip labels render in Hindi when `locale: 'hi'`, and that the English defaults are byte-identical to today's when `locale: 'en'` (no regression to the existing snapshot/behaviour).
- A test on `AssistantSheet`'s `respond()` (or the component) asserting each of the five prepared-question IDs returns **different, real Hindi text** at `locale: 'hi'` versus `locale: 'en'` for the same underlying scenario state — the concrete proof that flipping the toggle now changes what the assistant says, not just what the UI chrome says.
- A test asserting `/account` renders identically to its current behaviour (same visible strings) with the local `COPY` table gone and the shared catalogue as the only source — a refactor test, not a copy-change test.
- A test covering at least one of the shared-component leaks (`ServiceRequestCard`'s rail, or `demo-view-models.ts`'s journey-rail labels) rendering in Hindi on a surface that predates this feature (e.g. `/home` or `/journey/[id]`) — proof the audit went past route lists into shared components.
- Existing tests that assert specific English strings at the default `locale: 'en'` must keep passing unmodified — this feature adds a Hindi branch, it does not change the English default.

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline test count may only grow (364 across 29 files as of Wave 0's writing — confirm the real number in your own session per `00_MASTER_PLAN.md` §4, don't trust a stale figure).

## Report back

- Every namespace and key you added, grouped by the surface it covers
- The full list of shared-component leaks you found and fixed, beyond the three cited above
- Confirmation `/account`'s local `COPY` table is gone and `en.json`/`hi.json` are in exact key parity
- Whether `src/app/api/assistant/route.ts` still needed manual sync with `AssistantSheet.tsx`'s answers, or whether you found a way to share the logic instead of duplicating it a second time
- The exact gate output
