# Wave 0 — Shared contract extension

**Runs alone. Nothing else may start until this lands and is verified.**
Read `BUILD/backlog/00_MASTER_PLAN.md` first — its constitution is binding here too.

---

## Why this exists

Twenty-one features follow this wave, and every one of them needs to add state, copy, a derived view, a scenario, or a nav entry. If they each edit those shared files while running in parallel, every feature conflicts with every other feature.

So you extend all of them **once, now, for all 21 features**, additively. Then these files are frozen again and later waves consume them read-only.

**This means deliberately adding things nothing uses yet.** That is correct and intended. A field with no consumer is not dead code here — it is the contract Wave 1–5 builds against. Do not "clean up" unused additions.

## Files you own — no other agent is running

- `src/store/session.ts`
- `src/i18n/en.json`, `src/i18n/hi.json`
- `src/lib/demo-view-models.ts`
- `src/mocks/scenarios/types.ts`, `scenarios.ts`, `derive.ts`
- `src/mocks/fixtures/*` (additive only)
- `src/domain/services/machine.ts` and `types.ts`
- `src/domain/shared/schemas.ts`
- `src/components/shell/nav-items.ts`
- New empty domain scaffolds: `src/domain/{wallet,loyalty,discover,stay,bus,grievance}/types.ts`

**Everything you add must be additive.** Do not change the shape or meaning of an existing field — downstream code and 364 existing tests depend on them.

---

## 1. `ServiceKind` — extend the union

Current: `food · cleaning · water · linen · temperature · porter · wheelchair · elderly-assistance · medical · security`

Add: `toilet`, `women-safety`, `blanket`, `pillow`

Two rulings, both from `_archive/.../ONBOARD_JOURNEY.md`, which lists these as distinct items:

- **`women-safety` is separate from `security`.** Do not merge them or treat one as an alias. `SafetyIcon` and `SecurityIcon` are both drawn and distinct.
- **`blanket` and `pillow` split out of `linen`.** Keep `linen` — it does not disappear.

Add `women-safety` to `URGENT_SERVICES` alongside `medical` and `security`: it bypasses any cutoff and can never be quietly auto-cancelled.

## 2. Session state

Add these slices with sensible empty defaults, and add each to the `partialize` list so it persists:

| Slice | Shape | For |
|---|---|---|
| `wakeUpAlerts` | list of `{ id, journeyId, beforeStationCode, leadMin, state }` | A2 |
| `pnrLookups` | recent lookup list | A3 |
| `grievances` | list of grievance records | B5 |
| `wallet` | `{ balanceP: Paise, transactions: [] }` | B6 |
| `loyalty` | `{ points: number, tier: string }` | B7 |
| `tdrRequests` | list | C5 |
| `savedPlaces` | list, shared by Discover/tourism/hotels/buses | C1–C4 |
| `enquiries` | list | C6 |
| `simpleMode` | `boolean`, default `false` | B8 |

**`searchSelection` needs extending, carefully** — it is consumed by `/plan`, `/plan/results` and existing tests:
- add `tripType: 'one-way' | 'return' | 'multi-city'`, **defaulting to `'one-way'`**
- add `returnDate: string | null`, default `null`
- add `legs: SearchLeg[]`, default `[]`

Defaults must make every existing test and screen behave exactly as it does today. A one-way search must be byte-identical in behaviour after your change.

**`draft` needs `coachPreference` and `berthPreference`** (nullable) for B2.

All money is integer `Paise`. Never a float.

## 3. i18n

Add key namespaces for every planned feature, in **both** `en.json` and `hi.json` — the two files must stay exactly in sync:

`wakeup.*` · `pnr.*` · `history.*` · `coach.*` · `trip.*` (return/multi-city) · `grievance.*` · `wallet.*` · `loyalty.*` · `tdr.*` · `discover.*` · `stay.*` · `bus.*` · `enquiry.*` · `simple.*`

Hindi must be **real Hindi**, not English placeholders — B9 later translates the *existing* surfaces, and it should not also have to fix yours. If you are unsure of a term, prefer the plain everyday word a passenger would use over a formal railway one.

Note for later: `ClassQuotaSwitch` hardcodes its "Class"/"Quota" labels in English. Leave it — B9 owns that.

## 4. View model

Extend `DemoFrontendState` additively so later waves can read derived views without touching this file: wallet balance, loyalty standing, travel history, active wake-up alerts, open grievances.

**Invariant 5 applies to everything you add.** `frontend.kind === 'ready'` means "the view model is populated", *not* "the user has a journey". Anything journey-scoped must remain gate-able on `demoJourneyActive`. Do not make any new field imply a journey exists.

Anything that could be stale or unknown must be modelled as a discriminated union with a `meaning`, never as a bare value with a default.

## 5. Scenarios

Add scenarios covering the new surfaces — at minimum: a wake-up alert firing, a PNR lookup that finds nothing, a wallet with a pending transaction, a grievance mid-flight, a TDR under review.

Keep every existing scenario id and behaviour unchanged. The 12 current scenarios are demo paths and several tests pin them.

## 6. Navigation

The mobile bottom nav is **five items and must stay five** — it is a thumb-reach constraint, not a style choice. Do not add a sixth.

New top-level surfaces (Discover, wallet, loyalty, history, Rail Madad, enquiry, TDR) need a home. **Decide and document one approach** — a `/more` hub, or grouping under `/account` — and record the ruling at the top of `nav-items.ts` so all five later waves follow it rather than each inventing their own. Provision the entries now.

The admin console (C7) is **not** in passenger navigation. It is a separate surface, reached directly.

---

## Gate

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

Baseline is **364 tests across 29 files** and it may only grow. Since your changes touch contracts every test depends on, a drop here means you changed the meaning of an existing field — find it, do not paper over it.

Add tests for the new contracts: the extended `ServiceKind` union, the `searchSelection` defaults preserving one-way behaviour, and the new session slices persisting.

## Report back

- Every field, key and scenario you added, grouped by the feature that will consume it
- **Your navigation ruling and its reasoning** — five later waves depend on it
- Anything a later feature will need that you could not provide, and why
- The exact gate output
