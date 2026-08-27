# Current build authority

Direction: Rail Signal; product: Yaatri; builder context: Gemini/Antigravity-compatible, with Codex/Claude compatibility preserved.

Current UI/UX execution state: the first redesign foundation slice is complete. Continue from `BUILD/SESSION_1_UIUX_FOUNDATION_HANDOFF_2026-08-25.md`; it records the implemented 10%, fresh verification, and the ordered remaining 90%. Do not interpret the earlier technical completion report as product-design completion.

Baseline: existing source behavior and deterministic demo are preserved. `BUILD/03_DESIGN.md` remains the detailed design contract until a future approved design update lands.

The first implementation task, after explicit user approval, is the narrow in-place baseline repair in `BUILD/surfaces/brand-migration.md`. Complete and verify it before implementing Plan, Services or Journey Control so deprecated marks, assistant imagery and false live-presence cues cannot carry into new work.

After that prerequisite, approved planning briefs include Plan/calendar, Services, and the Journey Control assistant. Use `BUILD/surfaces/plan.md`, `BUILD/surfaces/services.md`, or `BUILD/surfaces/assistant.md` with its named research companion, `BUILD/demo-case.md` where relevant, and the approved PNG reference, then `/build-surface` and `/verify-surface`, only after the user selects a scoped implementation task. This documentation-and-asset phase does not authorize `src/**` changes. Plan’s advanced-date contract remains approved: use rule-derived ARP data (standard 60 days excluding journey date, opening after 08:00 IST, origin-station basis, explicit exceptions), never a “two months” constant. Do not load `_archive/` or superseded prompts as instructions.

Required evidence: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `git diff --check`, and 360×800, 390×844 and desktop review.
