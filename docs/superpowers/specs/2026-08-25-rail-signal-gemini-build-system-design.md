# Rail Signal and Gemini-Native Build System

## Objective

Replace Yaatri's conflicting visual and agent-instruction layers with one independent Rail Signal identity and one Gemini/Antigravity-native delivery system. Preserve the working product, truthful railway-state grammar, Next.js architecture, tests, and deterministic demo behavior.

## Visual Direction

Rail Signal combines a warm paper canvas with railway-navy structure and restrained Indian colour references. It borrows warmth, quiet surfaces, and high-contrast hierarchy from the supplied Ditto reference without copying its floral shapes, neon palette, universal pills, typography, or marketing-SaaS composition.

### Canonical palette

- Railway navy `#17324D`: headings, structural surfaces, route rails and dark ticket panels.
- Warm canvas `#F6F4EE`: page background.
- White `#FFFFFF`: operational cards, forms and sheets.
- Warm context `#FFF4E8`: selected or explanatory areas only.
- Saffron action `#FF9933`: one primary filled action per decision area, always with navy or ink text.
- Interactive blue `#2F6BFF`: links, focus, selected informational controls and non-primary actions.
- Signal orange `#F26A2E`: small emphasis and Tatkal context only.
- India green `#2F7D32`: sparse atmospheric support only.
- Existing CNF, RAC, WL, pending, error and emergency colours remain semantically independent.

Never compose saffron, white and green as a flag, stripe, logo, government-style lockup or status system. Never imply affiliation with Indian Railways or IRCTC.

### Typography and geometry

Poppins remains the Latin product face and Noto Sans Devanagari remains the Hindi face. Use tabular numerals for railway data. Product screens do not adopt a serif. Controls use 8px radii, operational cards 12px, sheets 20px, and full pills only for compact chips and statuses.

### Asset system

Create logos, route marks, interface symbols and patterns as SVG. Use raster generation only for editorial railway photography and approved reference compositions. Every active raster must have provenance and an entry in `public/images/MANIFEST.md`.

The Yaatri mark must be abstract, original and independent: a forward route/track gesture and journey waypoint, without wheels, government emblems, flag bands, Ashoka forms, official railway lockups or text embedded in the core mark.

## Instruction Architecture

Use a concise `GEMINI.md` as the project entry point. Workspace-wide rules live in `.agents/rules/`; repeatable slash-command processes live in `.agents/workflows/`; specialized on-demand knowledge lives in `.agents/skills/`. `AGENTS.md` and `CLAUDE.md` remain compatibility entry points and direct agents to the same authority stack.

Canonical order:

1. Direct user request.
2. `GEMINI.md` and `.agents/rules/00-authority.md`.
3. `PRODUCT.md`.
4. `DESIGN.md`.
5. Current surface brief under `BUILD/surfaces/`.
6. `BUILD/04_ENGINEERING.md` and current Next.js documentation.
7. Existing implementation and tests.

`_archive/`, superseded prompts, session handoffs and old brand reference sheets are evidence only. Agents must not load them unless the user explicitly asks for historical research.

## Surface Brief Contract

Home, Plan, Compare, Journey and Assistant each receive a concise brief specifying user job, hierarchy, required states, responsive behavior, accessibility, approved assets, allowed files and acceptance commands. An implementation task loads only the global rules, the relevant surface brief, and target source files.

## Required Workflows

- `/design-surface`: inspect truth, create or update a surface brief and stop for approval before code.
- `/build-surface`: implement one approved surface without expanding scope.
- `/verify-surface`: build, typecheck, lint, test and visually inspect 360px, 390px and desktop.
- `/release-check`: verify brand, accessibility, deterministic demo, clean build and submission-critical routes.

## Completion Criteria

- Gemini/Antigravity sees one non-contradictory authority stack.
- Retired Antigravity/Codex role declarations no longer control active work.
- Active brand assets contain only Yaatri identity.
- New logo pack and visual assets are saved in the project with manifests and provenance.
- Home and Plan north-star reference compositions express Rail Signal.
- All documentation names exact verification commands and forbids unverified completion claims.
- Existing source behavior is unchanged in this phase.
