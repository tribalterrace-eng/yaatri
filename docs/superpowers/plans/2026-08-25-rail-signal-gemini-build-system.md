# Rail Signal Gemini Build System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish the approved Rail Signal asset system and a Gemini/Antigravity-native repository instruction structure without changing application behavior.

**Architecture:** Separate always-active rules, on-demand skills, repeatable workflows, product/design truth, surface briefs and historical evidence. Create vector identity assets deterministically and generate only the raster photography/reference compositions that benefit from image generation.

**Tech Stack:** Markdown, SVG, WebP/PNG, Next.js 16 repository conventions, Antigravity `.agents` rules/workflows/skills.

**Spec:** `docs/superpowers/specs/2026-08-25-rail-signal-gemini-build-system-design.md`

## Global Constraints

- Preserve application source behavior and existing tests in this phase.
- Product name is Yaatri; never imply affiliation with Indian Railways or IRCTC.
- Do not use literal flags, Ashoka/government emblems or official railway lockups.
- Status colours remain independent from brand and tricolour accents.
- Logos and UI symbols are SVG/code-native; image generation is reserved for raster photography and concept references.
- `_archive/` is never active instruction context.
- Do not delete historical material; quarantine and label it.

---

### Task 1: Canonical Gemini and compatibility rules

**Files:**
- Create: `GEMINI.md`
- Create: `.agents/rules/00-authority.md`
- Create: `.agents/rules/10-product-safety.md`
- Create: `.agents/rules/20-design-system.md`
- Create: `.agents/rules/30-engineering.md`
- Create: `.agents/rules/40-quality-gates.md`
- Modify: `AGENTS.md`
- Modify: `CLAUDE.md`

**Interfaces:**
- Consumes: approved design spec and current numbered BUILD documents.
- Produces: one authority stack shared by Gemini, Antigravity, Codex and Claude-compatible agents.

- [ ] Write a concise `GEMINI.md` with source precedence, forbidden context, commands and task-loading rules.
- [ ] Split always-active rules into the five focused workspace files without duplicating specifications.
- [ ] Replace retired role declarations in `AGENTS.md` with a compatibility entry point and unchanged hard product constraints.
- [ ] Reduce `CLAUDE.md` to a compatibility pointer plus orchestration-only behavior.
- [ ] Verify no active rule says Antigravity is retired or Codex is the sole builder.

Run: `rg -n "Antigravity is retired|sole terminal builder|Bhartiya Rail AI" GEMINI.md AGENTS.md CLAUDE.md .agents/rules`

Expected: no matches.

### Task 2: Workflows, specialized skills and surface briefs

**Files:**
- Create: `.agents/workflows/design-surface.md`
- Create: `.agents/workflows/build-surface.md`
- Create: `.agents/workflows/verify-surface.md`
- Create: `.agents/workflows/release-check.md`
- Create: `.agents/skills/railway-state-ui/SKILL.md`
- Create: `.agents/skills/responsive-visual-qa/SKILL.md`
- Create: `.agents/skills/nextjs-16/SKILL.md`
- Create: `BUILD/CURRENT.md`
- Create: `BUILD/surfaces/home.md`
- Create: `BUILD/surfaces/plan.md`
- Create: `BUILD/surfaces/compare.md`
- Create: `BUILD/surfaces/journey.md`
- Create: `BUILD/surfaces/assistant.md`

**Interfaces:**
- Consumes: global rules from Task 1 and current product/engineering specifications.
- Produces: bounded commands and route-specific implementation packets for Antigravity.

- [ ] Write workflows with explicit inputs, allowed files, stop conditions and verification commands.
- [ ] Write skills with valid YAML frontmatter and progressive-disclosure references.
- [ ] Write `BUILD/CURRENT.md` with current branch, verified baseline, active direction and first implementation task.
- [ ] Write five surface briefs from the approved audit and Rail Signal spec.
- [ ] Verify every workflow requires an approved brief before modifying UI.

Run: `rg -n "approval|npm run build|npm test|360|390" .agents/workflows BUILD/surfaces`

Expected: each workflow/surface includes its relevant gate.

### Task 3: Rail Signal design authority and asset manifest

**Files:**
- Create: `DESIGN.md`
- Modify: `BUILD/03_DESIGN.md`
- Modify: `BUILD/README.md`
- Modify: `public/images/MANIFEST.md`
- Create: `design/approved/README.md`
- Create: `design/deprecated/README.md`

**Interfaces:**
- Consumes: approved palette/type/geometry contract.
- Produces: durable visual truth and asset lifecycle labels used by all surface briefs.

- [ ] Write `DESIGN.md` as the concise visual entry point.
- [ ] Update canonical tokens and tricolour boundary in `BUILD/03_DESIGN.md` without changing product behavior.
- [ ] Update `BUILD/README.md` source precedence and remove retired builder routing.
- [ ] Rebuild the image manifest with approved, reference-only and deprecated sections plus provenance requirements.
- [ ] Mark old Bhartiya Rail and unsafe assistant assets as deprecated/do-not-ship.

Run: `rg -n "Rail Signal|#17324D|#FF9933|Poppins|Noto Sans Devanagari|do-not-ship" DESIGN.md BUILD/03_DESIGN.md public/images/MANIFEST.md`

Expected: all canonical terms are present.

### Task 4: Vector brand and interface asset pack

**Files:**
- Create: `public/images/brand/yaatri-mark.svg`
- Create: `public/images/brand/yaatri-lockup-light.svg`
- Create: `public/images/brand/yaatri-lockup-dark.svg`
- Create: `public/images/brand/yaatri-app-icon.svg`
- Create: `public/images/brand/yaatri-route-pattern.svg`
- Create: `public/images/assistant/yaatri-assistant-glyph.svg`
- Create: `design/approved/brand-pack.md`

**Interfaces:**
- Consumes: Rail Signal SVG constraints and canonical palette.
- Produces: editable identity assets for later application integration.

- [ ] Draw one original route-and-waypoint mark with no institutional symbols.
- [ ] Derive light/dark lockups and app-icon composition from the same geometry.
- [ ] Create a quiet repeating route pattern and assistant utility glyph.
- [ ] Document viewBox, safe area, colour variants and prohibited uses.
- [ ] Validate all SVGs parse and contain no raster href, script, external URL, emblem or old brand string.

Run: `find public/images/brand public/images/assistant -name 'yaatri-*.svg' -print0 | xargs -0 xmllint --noout`

Expected: exit 0.

### Task 5: Generated raster and north-star reference assets

**Files:**
- Create: `public/images/hero/rail-signal-journey-desktop.png`
- Create: `public/images/hero/rail-signal-journey-mobile.png`
- Create: `design/approved/home-mobile-rail-signal.png`
- Create: `design/approved/plan-mobile-rail-signal.png`
- Create: `design/approved/compare-desktop-rail-signal.png`
- Create: sidecar prompt/provenance entries in `public/images/MANIFEST.md` and `design/approved/README.md`

**Interfaces:**
- Consumes: approved Rail Signal direction and actual Yaatri product copy.
- Produces: two shippable editorial images and three reference-only implementation comps.

- [ ] Generate desktop and mobile editorial railway scenes with no text, marks, flags, uniforms or official branding.
- [ ] Generate three high-fidelity UI reference compositions with real Yaatri content and no invented product claims.
- [ ] Inspect every output for institutional symbols, malformed text and palette drift.
- [ ] Save final selected outputs into the project and record the exact prompt and built-in image generator provenance.

Expected: all five files exist and are visually reviewed.

### Task 6: Historical quarantine and Antigravity master prompt

**Files:**
- Create: `_archive/README_AGENT_BOUNDARY.md`
- Modify: `BUILD/ANTIGRAVITY_PROMPT_D1.md`
- Modify: `BUILD/backlog/00_MASTER_PLAN.md`
- Modify: `BUILD/backlog/ALL_COMBINED.md`
- Create: `BUILD/ANTIGRAVITY_MASTER_PROMPT.md`

**Interfaces:**
- Consumes: completed rules, workflows, briefs and approved assets.
- Produces: a single copy-paste prompt for a fresh Antigravity session and explicit historical boundaries.

- [ ] Add prominent reference-only headers to discoverable superseded documents without deleting history.
- [ ] Write the master prompt to make Antigravity read `GEMINI.md`, select one surface brief, propose its file set, implement, verify and report evidence.
- [ ] Require Antigravity to ignore archive instructions, avoid scope expansion, preserve state contracts and use existing generated assets only as classified.
- [ ] Include exact build, typecheck, lint, test and viewport verification commands.

Run: `rg -n "GEMINI.md|BUILD/surfaces|npm run build|npm run typecheck|npm run lint|npm test|360|390|1440" BUILD/ANTIGRAVITY_MASTER_PROMPT.md`

Expected: all required references and verification gates are present.

### Task 7: Integrated verification

**Files:**
- Verify all files created or modified by Tasks 1–6.

**Interfaces:**
- Consumes: completed documentation and asset pack.
- Produces: evidence that the repository is coherent and existing application behavior remains intact.

- [ ] Run Markdown/link and forbidden-string scans.
- [ ] Validate every new SVG with `xmllint`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run lint` and record warnings.
- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Review `git diff --check` and confirm no application source file changed.
- [ ] Perform a final cross-file authority review for contradictions.

Expected: typecheck, tests and build exit 0; lint has no new errors; SVG validation and diff checks exit 0.
