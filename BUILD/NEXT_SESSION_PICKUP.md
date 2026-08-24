# Yaatri — pick-up document

**Written 2026-08-24, end of frontend build session. Model-agnostic: any model or human can start from this file alone.**

Read this top to bottom before touching anything. It is written to be trusted — where something is unverified or a known gap, it says so rather than rounding up.

---

## 0. Rules of engagement (read first)

These carry over from the user's standing instructions and are not yours to relax:

- **Do not deploy, push, merge, or claim the frontend is complete without explicit user authorization and fresh verification evidence.** "The tests passed last session" is not fresh evidence.
- **The worktree is dirty by design.** Never `reset`, `checkout`, `clean`, or otherwise discard existing changes. Nothing here is committed; discarding is unrecoverable.
- **`src/app/%5F_demo` is correct and must not be renamed.** It is the URL-encoded source folder that serves the public route `/__demo`. It survives production build (verified — see §2).
- Product name is **Yaatri** everywhere in user-visible copy. Keep the abstract train-and-track mark; never restore an institutional wordmark or government emblem. Note the *asset filename* is still `public/images/brand/bhartiya-rail-mark.png` — that is deliberate, the plan's constraints name that file explicitly. Do not "fix" the filename.
- No raw hex, arbitrary radii/shadows, page-local status widgets, `Math.random()`, wall-clock reads, real integrations, or cut-list surfaces. Use existing shared primitives, tokens, icons, deterministic scenarios, and approved `public/images/` assets.

---

## 1. What this project is

A deterministic, clickable frontend prototype of an Indian Railways booking companion, built for a hackathon. **Every screen is driven by mock data; nothing talks to a real backend.** The product thesis is honesty under uncertainty: the UI must never claim to know something it does not.

That thesis is enforced in types, not in review comments. If you remember one thing from this document, make it §4.

---

## 2. Verified state as of this session's end

Run from `/Users/tribalterrace/Documents/yaatri`. All four gates were green on the final run:

```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```

- **lint** — clean, no output
- **typecheck** — clean, no output
- **tests** — see `CURRENT_COUNTS` below
- **build** — green; **all 21 page routes + 3 API routes emit**, and `/__demo` builds as a static route (this is the proof the `%5F_demo` encoding survives production, which had never previously been tested)

**Counts at handoff: 21 test files, 313 tests passing.** Confirmed on two consecutive clean full runs.

`tests/unit/frontend-route-smoke.test.tsx` covers **all 21 routes** — each rendered through its actual `page.tsx` default export, asserting real content (headings, PNRs, idempotency keys, formatted fares), not merely "did not throw".

*Caveat worth knowing:* while three build agents were running concurrently, three unrelated test files intermittently timed out under CPU contention. With the machine idle the suite is stable across repeated runs. If you see intermittent red on files unrelated to your change, suspect parallel load before suspecting the tests — but do confirm, rather than assuming it away.

Dev server: use the preview tooling, **never** `npm run dev` via a raw shell. Port 3000.

---

## 3. What exists

All seven planned tasks are complete and independently verified. Verification means the orchestrator re-ran the gate *and read the central invariant in the source*, rather than accepting a builder agent's report.

| Area | Routes | State |
|---|---|---|
| Foundation — view models, session store, scenarios | — | Complete, **frozen** (see §5) |
| Booking spine | `/`, `/home`, `/plan`, `/plan/results`, `/train/[trainId]`, `/book/[draftId]/{passengers,review,pay}` | Complete |
| Recovery + Tatkal | `/book/[draftId]/recovery`, `/tatkal` | Complete |
| Journey, food, services | `/journey`, `/journey/[id]`, `/journey/[id]/{food,services}`, `/services` | Complete |
| Cancellation + refund | `/journey/[id]/{cancel,refund}` | Complete (one known limitation, §7) |
| Assistant, Account, Trust, Scale | `/account`, `/trust`, `/how-it-scales`, assistant sheet | Complete |
| Demo control panel | `/__demo` | Complete |

The full frontend → backend contract, seam by seam, is in
`.superpowers/sdd/FRONTEND_COMPLETE/backend-handoff.md`. **Read that before writing any backend code.** It is the more detailed document; this one is the orientation.

The build ledger — every task, finding, and ruling — is in
`.superpowers/sdd/2026-08-24-complete-frontend/progress.md`.

---

### What is explicitly NOT built

The seven SDD tasks are complete, but the original day-plan (`BUILD/05_BUILD_PLAN.md`) contains items deliberately not built. Do not assume these exist:

- **No server-side assistant route and no model key anywhere.** The assistant is a deterministic client-side matcher. The original plan's D3-1 ("server-only, no key in client bundle") was superseded by building the deterministic fallback as the whole assistant.
- **No service worker.** Offline is presentation-only: the ticket stays readable and live-only fields show an honest notice. Nothing is cached for real offline use.
- **No deployment.** Not authorized. No hosting, no submission link.
- **Mobile review is partial** — 375px across five surfaces, not 360 *and* 390 across every surface.
- **Day 4 work** (E2E, a11y sweep, Lighthouse, video, submission) has not started.

`BUILD/05_BUILD_PLAN.md` now carries a dated status block listing each unticked box and why it is unticked.

---

## 4. Invariants you must not break

These are the load-bearing walls. Each one exists because a specific dishonest UI state was possible without it.

**1. `bookingMachine`: `PAYMENT_UNKNOWN` has exactly one exit — `reconcile`.**
No screen can render an unknown payment as a failure, because the machine offers no transition that would let it. `isMoneyAtRisk()` and `canRetryPayment()` gate every pay-shaped control. If you find yourself wanting a second exit, you are about to let the UI tell someone their money is gone when it is not.

**2. Discriminated unions carry the honesty.**
`DemoFrontendState` (`ready` / `unavailable`), `DemoTicketState` (`unknown` / `available` / `none`), `PassengerStatus` (`CNF` / `RAC` / `WL` / `CANCELLED`). Only `unknown` and `none` carry `meaning`; only `available` carries a real `Ticket`. **Narrow on `kind`. Never cast, never widen a union to make an error go away** — that error is the type system catching a lie before a user sees it.

**3. Determinism.**
All state derives from `session.scenarioId` + `session.clockMin`. No `Math.random()`. No wall-clock reads. The same scenario at the same clock renders identically every time — this is what makes the demo reproducible and the tests meaningful.

**4. Unknown is a first-class value, never a default.**
`platform` renders `.title` and `.meaning`, never the raw `.value`. A live feed that "helpfully" substitutes a default for unknown breaks the entire premise.

**5. `frontend.kind === 'ready'` is not "the user has a journey".**
It means "the view model is populated". `getDemoFrontendState` derives a journey from the scenario alone and never consults `session.demoJourneyActive`. A surface gating only on `kind` will report live train status to someone `/home` is simultaneously telling "No journey yet". Gate on `demoJourneyActive && frontend.kind === 'ready'`.
*This was a real bug found in the browser this session, in `/account` and the assistant; both are fixed. It will recur on the next surface someone adds.*

**6. The assistant may open a screen; it may never perform the action on it.**
It returns `NavigationIntent`s from a **closed** set of `IntentKind`s, never a URL. `routeFor` is the single place a URL is built. `allowedTools` is `[]` and empty on purpose.

---

## 5. Frozen files

These were frozen to allow safe parallel agent execution and remain the shared contract. Changing one invalidates work built on top of it — if you must, do it deliberately and re-verify everything downstream:

- `src/lib/demo-view-models.ts`
- `src/domain/**`
- `src/mocks/**`
- `src/i18n/**`
- shared UI primitives in `src/components/ui/**`

`src/store/session.ts` was unfrozen **once**, additively, to add persisted `locale`. That is the only deliberate exception, and it added fields without changing existing ones.

---

## 6. Corrected facts and traps

Things that cost time this session. Each one will bite again.

**The canonical journey id is `demo_journey_booking-12951`, not `demo_journey_12951`.**
The plan document contained the wrong value in a checklist line. A `booking-` prefix leaks in via `demoId('journey', bookingId.replace('demo_',''))`. **Never hardcode either string** — derive it from `frontend.activeJourney.id` the way the app does. The plan file has been corrected, but stale copies of the wrong id may exist in older notes.

**Synthetic browser clicks do not reach React handlers in this app.**
Driving the preview with `computer` click coordinates silently does nothing. Use `javascript_tool` and call `.click()` on the element. This is a tooling quirk, not an app bug.

**React state updates are not visible in the same JS evaluation.**
Click in one `javascript_tool` call, read the result in the *next* one. Querying the dialog in the same call that opened it returns `null`.

**`requestAnimationFrame` never fires while the preview pane is hidden.**
Anything observer- or animation-driven appears dead. This is why `AssistantLauncher`'s footer-avoidance could not be confirmed in-browser and was pinned by a jsdom test with a stubbed `IntersectionObserver` instead (`tests/unit/assistant-launcher.test.tsx`). If you need to verify rAF behaviour, expect the pane to be unavailable and test it deterministically.

**Console errors in the dev server log may be stale.**
A long-running dev session accumulates errors from code that has since been fixed. Confirm against a fresh `npm run build` before believing them.

**Background agents share one browser tab** and will navigate it out from under you. Do browser QA when no build agents are running.

---

## 7. Known limitations — stated, not hidden

**Cancellation persistence.** Outside the `partial_cancel_refund` scenario, a confirmed cancellation lives in local component state and does not survive navigation. This was a deliberate ruling, not an oversight: persisting it required unfreezing the approved Task 1 view model during parallel construction, and the builder correctly declined to fabricate persisted state instead. The canonical demo path is `partial_cancel_refund`, where cancellation and refund are fully deterministic and scenario-backed. A real backend closes this on its own.

**Bilingual coverage is the booking spine plus chrome, not the whole app.** The 135-key catalogue covers `nav`, `status`, `action`, `landing`, `home`, `plan`, `compare`, `train`, `booking`, `footer`. `/journey`, `/services`, `/trust`, `/how-it-scales`, `/tatkal` have no keys and stay English. `/account` has its own inline bilingual copy bound to the same persisted locale. Assistant *answers* are English-only; the prepared questions are Hinglish by design. **Do not describe the app as "fully bilingual".**

**The language toggle has two entry points** — the desktop header and the `/account` page (the only one reachable on mobile, since the header is `md:` and up). Both now write the same persisted `session.locale`. They were independent until this session; if you add a third, wire it to the store, not to local state.

**Assistant answers are English-only** even in Hindi mode. `context.locale` is now passed through honestly, but the answer strings are not translated.

---

## 8. What comes next

The frontend is feature-complete for the demo. The natural next phase is **backend integration**, and the entry point is `.superpowers/sdd/FRONTEND_COMPLETE/backend-handoff.md`, which gives the seam for every route.

The single governing rule for that work, restated from the handoff:

> Replace a mock with a real source **without changing what the UI is allowed to claim**. If a real integration cannot express "unknown", the integration is wrong — not the UI.

Suggested order, cheapest-risk first: stations/search → quotes → booking + **idempotent** payments (the reconciliation contract is the hard part and the most valuable to get right) → live journey feed → cancellations/refunds → assistant.

Before any of it, re-run the four gates in §2 to establish that the baseline is still green in *your* session rather than trusting this file.

---

## 9. Working agreement that produced this state

Kept because it worked, not as ceremony:

- **Freeze shared contracts before parallelising.** Four agents ran concurrently without conflict only because the view model, domain, mocks, i18n, and shared primitives were off-limits.
- **Verify by reading the invariant, not by reading the report.** Every task here was accepted only after independently re-running its gate and reading the specific line that makes its central claim true. Several agent reports were accurate; the ones that were not were caught this way.
- **Give agents one file list and forbid edits outside it.** Every cross-file conflict this session came from an agent touching something it did not own.
- **Record limitations in the ledger at the moment they are accepted.** A limitation written down is a decision; one discovered later is a bug.
