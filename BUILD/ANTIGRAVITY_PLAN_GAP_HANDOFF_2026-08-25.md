# Yaatri — plan gap handoff for Antigravity

**Date:** 25 August 2026
**Scope:** Read-only comparison of the 24 August complete-frontend plan, current approved Rail Signal briefs, implementation, tests, tracker, and handoffs.
**Instruction:** Do not treat this document as authorization to delete features or change frozen contracts. Resolve items in priority order and preserve all existing deterministic/safety invariants.

**Resolution:** The listed frontend gaps were implemented and verified on 25 August 2026. Final evidence: lint/typecheck/build/diff/detector pass; 61 test files and 578 tests pass; responsive browser QA is recorded in the consolidated redesign handoff. Deployment is tracked separately.

## Outcome

The primary frontend is substantially implemented: all seven plan tasks have their required route/component/test files, all 21 planned route-smoke surfaces exist, the 12 approved food assets are present, Kirti Bhardwaj's approved persona asset is integrated, and the latest technical gate passed:

```text
lint                         PASS — 0 errors, 0 warnings
typecheck                     PASS
tests                         PASS — 61 files, 572 tests
production build              PASS — 34/34 pages
git diff --check              PASS
Impeccable detector            PASS — []
localhost /plan               HTTP 200
```

No P0 blocking defect was found. The remaining work is three P1 gaps, five P2 gaps, and documentation reconciliation.

## Audit health

| Dimension | Score | Main issue |
|---|---:|---|
| Accessibility and inclusion | 3/4 | Core Journey/Services copy is not fully localized. |
| Performance | 4/4 | Production build and asset usage are healthy. |
| Responsive design | 3/4 | Trust uses a wide scrolling table; latest changes lack a final viewport pass. |
| Theming | 3/4 | Raw colour literals remain in several components. |
| Implementation integrity | 3/4 | Three planned behaviors remain partial and handoffs are stale. |
| **Total** | **16/20 — Good** | **Finish the bounded gaps below; do not redesign.** |

## Verified remaining gaps

### P1 — Render the chart-preparing / waitlist Plan B in Journey Space

- `src/lib/demo-view-models.ts` already derives `chart.state`, `planBReady`, `nextEventAtMin`, and `countdownMin`.
- `src/app/journey/[id]/JourneySpace.tsx` does not consume `frontend.chart`; it only shows the waitlist basis and “Not a guarantee. Simulated.”
- Missing from the required signature moment: chart-preparing state/countdown, outcome notice, and reversible Plan B.
- Add focused Journey Space coverage; do not create a second state machine.

### P1 — Complete Hindi parity for Journey and Services

- Large user-visible sections in `src/app/journey/[id]/JourneySpace.tsx` remain hard-coded English, including phase/status, platform, route, food/help, and supporting copy.
- `src/app/journey/[id]/services/ServiceRequestGrid.tsx` also contains hard-coded English labels, errors, attached-context, urgent-confirmation, and review copy.
- Move the remaining copy into the existing English/Hindi catalogue with exact key parity and allow 30% Hindi expansion.

### P1 — Run one final browser QA pass after the latest fixes

The recorded viewport evidence predates the final free-text assistant, Account column rebalance, and Journey wake-up-panel placement. Recheck the complete judge path at:

- 360×800
- 390×844
- desktop
- keyboard/focus trap/Escape/focus return
- Hindi expansion, reduced motion, offline state, console/network errors, touch targets, and page-level overflow

Record the result once; fix one bounded batch only.

### P2 — Make Train Detail class/quota comparison genuinely interactive

`src/app/train/[trainId]/TrainDetail.tsx` renders class and quota values as static `<span>` elements and fetches only the current selection. The plan/spec calls for a class × quota availability/fare decision surface. Implement selection/comparison without duplicating `TrainRow`, search, quote, or availability contracts.

### P2 — Add visible payment processing and duplicate-submission protection

`src/app/book/[draftId]/pay/PaymentForm.tsx` exposes only `selecting | success | failed | inventory-lost`; submission transitions synchronously and the Pay control has no visible processing/disabled state. Add a deterministic processing state and prove repeat submission cannot create another attempt. Preserve the existing `PAYMENT_UNKNOWN → recovery` rule and idempotency key.

### P2 — Adapt Trust for 360px reading

`src/app/trust/page.tsx` uses a mandatory `min-w-[640px]` four-column table inside horizontal scrolling. It remains operable, but it is not the intended 360px-first reading layout. Use a mobile card/definition-list presentation while retaining the desktop table and identical truth content.

### P2 — Reconcile design tokens

Raw colour literals remain in components including `JourneyLiveHeader.tsx`, `Button.tsx`, `Pill.tsx`, `TrainRow.tsx`, and `JourneySpace.tsx`, despite the plan’s no-raw-hex rule. Replace only verified duplicates with the established Rail Signal semantic tokens; do not change the approved palette.

### P2 — Reconcile completion documents and attribution

- `docs/superpowers/plans/2026-08-24-complete-frontend.md` still has all 43 checkboxes unchecked.
- `BUILD/05_BUILD_PLAN.md` contains stale/contradictory status text for demo controls, mobile review, assistant route, offline/service worker, and Day 4 evidence.
- Both backend handoff copies still open with “Tasks 1 and 2 are complete” although later sections mark Tasks 3–6 complete.
- The backend handoff says `AssistantSheet` has no `fetch` or async path; it now has bounded free-text submission to `/api/assistant`.
- The consolidated handoff reports 556 tests; the current verified count is 572.
- Update `BUILD/CODEX_LOG.md` attribution for the latest assistant, Account, Journey, and plan-polish work truthfully.
- Keep one canonical backend handoff or clearly label the duplicate as a pointer.

## Decisions and known seams — do not “fix” blindly

- The 24 August plan forbids cut-list routes, but the current product intentionally includes later backlog surfaces such as return/multi-city, wallet, loyalty, TDR, enquiry, buses, stays, tourism, Simple Mode, and admin. This is scope divergence, not missing implementation. **Do not delete these routes without Kirti's explicit decision.**
- The historical plan names `bhartiya-rail-mark.png`; current approved authority intentionally replaces it with the original `yaatri-mark.svg` identity. Keep the current Yaatri brand.
- The latest user request explicitly asked for free-text chatbot behavior. This supersedes the older prepared-question-only line while retaining the closed-intent/no-high-consequence-action boundary.
- Cancellation confirmation outside the canonical partial-refund scenario remains local component state and does not survive navigation. Keep this documented for backend integration.
- Offline ticket behavior is truthful/readable, but durable service-worker payload caching remains an integration seam unless separately confirmed by current implementation evidence.

## Positive findings to preserve

- Unknown platform/payment/provider facts remain unknown; `PAYMENT_UNKNOWN` does not become failure.
- Journey-scoped services, food eligibility, cancellation/refund rails, Account, Trust, and assistant native handoffs are present.
- The assistant validates a closed action set and cannot execute payment, cancellation, identity, safety, or arbitrary URL/tool actions.
- Desktop Home/Plan/Journey/Services widths, centered calendar behavior, Kirti persona, ticket-first mobile Journey order, and phase-aware service hierarchy are implemented.
- Current lint, typecheck, full tests, build, diff check, and mechanical UI detector are green.

## Recommended execution order

1. Journey chart/Plan B and Hindi parity.
2. Payment processing guard and Train Detail matrix.
3. Trust mobile adaptation and token cleanup.
4. One final browser QA pass.
5. Reconcile tracker, handoffs, evidence counts, and attribution only after QA is green.
