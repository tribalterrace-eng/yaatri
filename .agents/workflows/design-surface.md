# /design-surface

Input: user request plus one existing or requested surface. Read `GEMINI.md`, rules, `PRODUCT.md`, `BUILD/03_DESIGN.md`, and target source. Produce/update only `BUILD/surfaces/<surface>.md` with job, hierarchy, states, responsive/a11y requirements, assets, allowed files and acceptance commands. Do not modify application source. Stop for explicit approval before implementation.

Gate: brief names exact routes/files and includes `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and 360×800/390×844/desktop checks.
