# Yaatri UI/UX redesign — Session 2 Shell + Home handoff

**Date:** 25 August 2026
**Status:** Phase 1 complete and verified.
**Next scope:** Session 3 / Phase 2 Plan and calendar only.

## Completed

- Replaced the collision-prone floating Ask pill with an in-flow, keyboard-accessible Quick Help/Journey Control shell row.
- The launcher says Journey Control only when the canonical Journey Case resolves; NONE and UNAVAILABLE states say Quick Help.
- Established shared mobile safe-area variables for BottomNav, content, footer and BottomSheet.
- Redesigned canonical active Home around the truthful Mumbai → Delhi → Dehradun case, including the simulated boundary, +38-minute first-leg delay, uncertain 12-minute transfer, freshness, `demo_pnr_MDD_48271`, D2/31, and explicit unknown platform/step-free route.
- Preserved unavailable, ordinary active, no-journey, completed/refund and existing scenario-derived Home behavior.
- Expanded desktop Home to a useful width near 1280px with an 8/12 lead journey region and 4/12 support region. Mobile remains one column and DOM reading order stays lead-first.
- Localized the new Home and launcher copy in English and Hindi, including delay, confidence, unknown, refund and canonical-case presentation.
- Corrected all visible shell controls to meet the 44×44px target.

## Truth and authority

Home and the launcher resolve cases only through `resolveJourneyCase`; no production component imports `DEMO_JOURNEY_CASE` directly. Known values remain known, unknown platform/accessibility facts remain Unknown, and the assistant still prepares/explains/navigates without executing protected actions.

## Files changed in Session 2

Production:

```text
src/app/home/page.tsx
src/components/shell/AppShell.tsx
src/components/shell/AssistantLauncher.tsx
src/components/shell/BottomNav.tsx
src/components/shell/DesktopNav.tsx
src/components/shell/Footer.tsx
src/components/shell/SimpleModeToggle.tsx
src/components/ui/BottomSheet.tsx
src/styles/tokens.css
src/i18n/en.json
src/i18n/hi.json
```

Tests and record:

```text
tests/unit/assistant-account-trust.test.tsx
tests/unit/assistant-launcher.test.tsx
tests/unit/journey-case-cross-surface.test.tsx
tests/unit/shell.test.tsx
BUILD/CODEX_LOG.md
```

No `src/app/plan/**` production file was changed.

## Final technical evidence

```text
npm run typecheck                 PASS
npm run lint                      PASS — no warnings
npm test -- --maxWorkers=1        PASS — 57 files, 548 tests
npm run build                     PASS — 34/34 pages generated
git diff --check                  PASS
```

The test harness emitted the existing jsdom warning `Not implemented: navigation to another Document`; it did not fail the suite.

## Final clean-browser evidence

One clean server remains running at `127.0.0.1:3000` (PID 1183, verified Yaatri cwd).

| Check | Result |
|---|---|
| 360×800 | No horizontal overflow; no dock/card/nav overlap; visible controls at least 44×44px |
| 390×844 | No horizontal overflow; Quick Help is in flow and does not cover Home content |
| 1440×900 | 1216px useful content width; approximately 803px lead + 389px support; no undersized visible controls |
| 1280 at 200% equivalent | CSS viewport 640×450; no horizontal overflow |
| Hindi / +30% expansion | Rendered without horizontal overflow or clipped controls |
| Keyboard/dialog | Skip link visible on Tab; focus enters dialog; Tab/Shift+Tab contained; Escape closes; focus returns to launcher |
| Reduced motion | No infinite or meaningful residual animations |
| Console/network | 0 errors, 0 warnings, no failed requests or hydration warnings |
| CASE/NONE/UNAVAILABLE | Journey Control only for canonical CASE; Quick Help otherwise |

Screenshots:

```text
/private/tmp/.playwright-cli/page-2026-08-25T08-40-42-554Z.png  360×800
/private/tmp/.playwright-cli/page-2026-08-25T08-40-48-569Z.png  390×844
/private/tmp/.playwright-cli/page-2026-08-25T08-46-24-451Z.png  1440×900 final
/private/tmp/.playwright-cli/page-2026-08-25T08-43-18-124Z.png  200% equivalent
```

## Before → after

- Floating Ask control with collision-hiding logic → in-flow truthful Quick Help/Journey Control entry.
- Narrow desktop phone/tablet column → bounded 8/12 + 4/12 desktop workspace.
- Generic active Home → railway-specific Journey Case control surface with route, disruption, transfer, freshness, evidence, known seat and explicit unknowns.
- Partial English-only new copy → English/Hindi parity across the Phase 1 presentation.

## Remaining risks

- The worktree remains broadly dirty and uncommitted; preserve unrelated changes and do not use destructive cleanup.
- Localized canonical impact/original-plan copy currently assumes the single resolvable demo case. A future multi-case implementation should model localized presentation per case.
- Re-run browser QA after any future shell, dock, header, badge or mobile spacing change.

## Session 3 / Phase 2 Plan feedback

- Compose From and To as one connected route object with a functional rail/connector.
- Replace the written Swap control with an integrated icon-only control whose accessible target is at least 44×44px.
- Preserve rule-derived ARP behavior, origin-station basis, disabled-date reasons, hydration recovery, return/multi-city disclosure and one Search trains action.
- Use a bounded desktop planning workspace with an adjacent consequence/context column; do not center a narrow phone-shaped form in large empty side fields.
- Preserve DOM reading order and mobile single-column behavior.
- Do not expand Journey, Services, marketplace or unrelated product scope during that phase.
