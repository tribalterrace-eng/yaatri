# Yaatri build authority

Yaatri is an independent, future-facing redesign of the Indian railway passenger journey. It is a hackathon prototype, not an official product, operator replacement, or claim of affiliation. Read only the minimum context needed:

1. Direct user request.
2. This file and `.agents/rules/00-authority.md`.
3. `BUILD/CURRENT.md`.
4. `PRODUCT.md` and `DESIGN.md`.
5. `BUILD/03_DESIGN.md`.
6. Exactly one approved brief in `BUILD/surfaces/`.
7. `BUILD/04_ENGINEERING.md`, current Next.js documentation, then target source/tests.

Always-active rules are split under `.agents/rules/`; repeatable processes are under `.agents/workflows/`; specialized guidance is under `.agents/skills/`. Use the workflows as applicable.

The existing application is the baseline. Build on it incrementally. Do not scaffold a second frontend, duplicate a route, replace the shell, rewrite the whole application, or fork an existing state machine. Before modifying UI, identify one approved surface brief and propose the exact file set. Stop if the brief is missing, contradictory, or asks for scope outside its boundary. Preserve existing behavior, entered data, deterministic scenarios, tests, and contracts. Do not invent live railway data, payment outcomes, platform numbers, or affiliations.

Never load `_archive/`, superseded prompts, session handoffs, generated critiques or old brand sheets unless the user explicitly requests historical research. Do not use institutional railway marks, Ashoka/government emblems, flag-like compositions, or retired institutional branding.

Required evidence before completion: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `git diff --check`, and relevant 360×800, 390×844 and desktop viewport checks. Report failures and warnings honestly.
