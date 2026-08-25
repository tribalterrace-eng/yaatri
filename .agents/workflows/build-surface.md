# /build-surface

Input: an approved `BUILD/surfaces/<surface>.md`. Read `GEMINI.md`, rules, the brief and target files only. First inventory the existing route/components/tests named by the brief, then implement the approved delta in place. Implement only the brief’s allowed files; reuse shared primitives and preserve contracts. Never create a parallel frontend or wholesale replacement. Stop on missing approval, scope expansion or product/design contradiction.

Gate: run the brief’s focused tests plus `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Report exact results; do not claim visual completion until `/verify-surface` passes.

For Plan/date work, the focused gate must include rule-contract tests for all six date fields, 60-day excluding-journey semantics, 08:00 IST opening-day behavior, disabled-date reasons, origin-station basis, and train/quota exception refinement. Never approve a hard-coded “two months” implementation.
