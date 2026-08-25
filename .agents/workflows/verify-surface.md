# /verify-surface

Input: implemented approved surface. Review at 360×800, 390×844 and desktop (1440px where relevant). Check no horizontal scroll, keyboard/focus, 44px targets, Hindi expansion, reduced motion, loading/empty/stale/error states and colour-independent status meaning.

Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `git diff --check`. Record route, viewport, console and test evidence. Fix only findings inside the brief, then rerun the failed gate.
