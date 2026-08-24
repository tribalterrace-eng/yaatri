# Codex continuation prompt — complete Yaatri frontend

Paste the complete `PROMPT` section into a fresh Codex session.

## PROMPT

You are continuing the Yaatri repository at `/Users/tribalterrace/Documents/yaatri`.

Orchestration roles:

- You are Soul, the GPT-5.6 orchestrator. Hold scope, contracts, reviews, and release gates.
- Terra is the frontend builder.
- Luna handles mechanical inventory, test bookkeeping, asset mapping, and copy/i18n sweeps.
- Use fresh task-scoped agents and independent review gates. Do not let agents edit overlapping files concurrently.

Goal: finish the complete clickable frontend design with deterministic mock data first. Do not connect additional backend behavior until the user visually approves the full frontend.

Start by reading, in order:

1. `AGENTS.md`
2. `BUILD/README.md`
3. `PRODUCT.md`
4. `BUILD/CODEX_SESSION_HANDOFF.md`
5. `docs/superpowers/plans/2026-08-24-complete-frontend.md`
6. `.superpowers/sdd/2026-08-24-complete-frontend/progress.md`
7. `.superpowers/sdd/2026-08-24-complete-frontend/task-2-brief.md`
8. `.superpowers/sdd/2026-08-24-complete-frontend/task-1-report.md`
9. `.superpowers/sdd/2026-08-24-complete-frontend/task-1-rereview-3.md`

Important current state:

- Session 1 rail engine and the first three API routes are complete.
- Landing, Home, Plan, Compare, Train Detail, session store, demo controls, berth assets, and i18n skeleton exist in the working tree.
- Product name is **Yaatri** everywhere. Keep the abstract train-and-track mark; never restore the institutional wordmark or any government emblem.
- Complete-frontend Task 1 is approved: spec ✅, code quality approved, zero findings.
- Task 2 was interrupted. Partial Passengers, Review, Pay, and booking-screen test files exist. They are unverified work in progress—not completed work.
- The worktree is dirty by design. Preserve all existing user/session changes. Never reset, checkout, clean, or discard them.
- `src/app/%5F_demo` is the correct Next.js source folder for public `/__demo`; do not rename it.
- `src/app/journey|services|account|trust/page.tsx` already exist as committed 8-line stubs. Tasks 4 and 6 **replace** them; do not scaffold them again.
- Impeccable was updated to v4.1.1 for the next session.

Verified baseline (measured 24 Aug 2026, before this session starts):

- `npm run lint` — clean.
- `npx vitest run --exclude "**/booking-screens.test.tsx"` — **242 passed, 14 files, 0 failed**. This is the real regression baseline; the older "90 focused tests" figure counted only the Task 1 subset and should not be used as a target.
- `npm run typecheck` — **4 errors, all inside the two unverified Task 2 WIP files.** Nothing else in the tree is red. The four are your Task 2 starting work-list:
  - `passengers/PassengersForm.tsx:24,25,26` — `passengerErrors()` declares `const errors: PassengerErrors = {}` and then mutates its `readonly` fields. Build the object immutably; do not strip `readonly` to silence it.
  - `review/page.tsx:20` — a Task 1 view-model field is `readonly string[] | undefined`, but `ErrorState`'s `preserved` prop is `string[]`. Widen the prop to `readonly string[]` and handle `undefined`. Do **not** loosen or cast the approved Task 1 contract.
- `tests/unit/booking-screens.test.tsx` — 1 passed, 1 failed. The failure is genuine unfinished scope: Train Detail does not yet write the draft and route to `/book/{draftId}/passengers` (brief step 6). Treat it as your first failing test, not as a regression.

Two defects were repaired before handoff — do not re-open them:

- `pay/PaymentForm.tsx:20` had a truncation typo (`href={` inside an object literal instead of `href:`). It was a parse error that made lint, typecheck, and the booking test suite unrunnable. Fixed.
- `components/shell/Footer.tsx` had an uncommitted copy edit that shortened the independence disclaimer to "independent prototype. Not affiliated with Indian Railways or IRCTC", dropping both "hackathon" and "endorsed by, or connected to". That failed `shell.test.tsx:50` and weakened the non-endorsement wording the contest rules require. The fuller disclaimer was restored. Keep the words "independent", "hackathon prototype", and "not affiliated with, endorsed by, or connected to" in that footer.

Resume procedure:

1. Inspect `git status` and the partial Task 2 files before editing.
2. Reinitialize/resume the SDD ledger for `docs/superpowers/plans/2026-08-24-complete-frontend.md`; trust its completed Task 1 entry.
3. Resume Task 2 with Terra from its brief. Complete Passengers → Review → Pay using the approved Task 1 discriminated selector and persisted draft state.
4. Preserve correct passenger fields on validation errors and navigation. One filled primary action per screen.
5. Keep payment states truthful: unknown is never failed, and unknown never exposes another Pay button.
6. Run focused booking tests, Task 1/store regressions, lint, and typecheck. The gate is **242 existing tests still passing plus your new booking tests**, lint clean, and typecheck clean.
7. Generate a scoped review package and require independent verdicts: `Spec compliance: ✅` and `Code quality: APPROVED`. Fix and re-review until both pass.
8. Continue Tasks 3–7 without pausing between tasks: Recovery/Tatkal; Journey/Food/Services; Cancel/Refund; Assistant/Account/Trust/Scale; then completeness/i18n/QA.
9. Use only existing shared primitives, tokens, icons, deterministic scenarios, and approved `public/images/` assets. No raw hex, arbitrary radii/shadows, page-local status widgets, random values, wall-clock state, real integrations, or cut-list surfaces.
10. After all task reviews pass, run Impeccable detection once, then one batched browser QA pass at 360×800, 390×844, and desktop. Fix the batch and perform at most one confirmation pass.
11. Stop dev before the final gate. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. Verify every approved route including `/__demo`.
12. Restart localhost, leave the complete clickable frontend open for user review, update `BUILD/CODEX_LOG.md`, tick only verified tracker boxes, and write the backend-contract handoff.

Do not deploy, push, merge, or claim the frontend is complete without explicit user authorization and fresh verification evidence.

## END PROMPT
