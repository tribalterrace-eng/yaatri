# B8 — Simple Mode

**Wave 5 (Feature 1 of 3). Runs serially and strictly after Waves 1–4 are complete. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 and `BUILD/backlog/W5_sequencing-note.md` first.**

---

## Why this exists

The original user research identified elderly passengers and digital novices as primary demographics requiring a high-legibility, distraction-free interface with large touch targets, larger typography, and reduced visual density.

### Binding Invariant
- **Session persistence**: `session.simpleMode` stores a boolean toggle that survives page reloads.
- **Universal compatibility**: Applies a `data-simple-mode="true"` attribute on the document root or app shell container, adjusting base font scale, minimum button heights (from 44px to 56px), and card padding across all surfaces.

## Files you own

- `src/components/shell/SimpleModeToggle.tsx` — persistent header/footer toggle switch with confirmation banner.
- `src/styles/simple-mode.css` (or Tailwind class modifiers in shell) — CSS variable adjustments for enlarged typography, increased contrast, and spacious touch targets.
- `tests/unit/simple-mode.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `session.simpleMode`, `setSimpleMode`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `simple.*` keys.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Toggling Simple Mode updates `session.simpleMode`.
  2. The `data-simple-mode` attribute is applied to the DOM.
  3. Interactive touch targets expand to minimum 56px height.
