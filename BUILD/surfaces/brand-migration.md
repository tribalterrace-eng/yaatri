# Brand migration brief — Rail Signal baseline repair

**Status:** prerequisite implementation brief; execute only after the user explicitly approves this narrow task.
**Job:** replace deprecated brand and assistant references in place so the existing application can safely use the approved Rail Signal assets. This is not a redesign, assistant feature, route change, data-contract change or live-capability implementation.

## Why this must happen first

`public/images/MANIFEST.md` classifies the legacy Bhartiya Rail mark and old assistant rasters as deprecated/non-shipping. The existing application still references them, while the active independent identity is the original Yaatri route-and-waypoint SVG pack and the small assistant UI asset is `yaatri-assistant-glyph.svg`. Complete this migration before a Plan, Services or Journey Control implementation task so the implementation baseline does not conflict with its own asset authority.

## Exact in-place file scope

| File | Required delta |
| --- | --- |
| `src/app/page.tsx` | Replace `/images/brand/bhartiya-rail-mark.png` with `/images/brand/yaatri-mark.svg`; preserve layout, accessible behavior and existing product copy. |
| `src/app/layout.tsx` | Replace metadata icon with `/images/brand/yaatri-app-icon.svg`; preserve the independent-prototype metadata boundary. |
| `src/components/shell/Footer.tsx` | Replace the legacy mark with `/images/brand/yaatri-mark.svg`; preserve the existing demo-control behavior. |
| `src/components/shell/DesktopNav.tsx` | Replace the legacy mark with `/images/brand/yaatri-mark.svg`; preserve navigation and shell geometry. |
| `src/components/assistant/AssistantSheet.tsx` | Replace `assistant_avatar.jpg` with `/images/assistant/yaatri-assistant-glyph.svg` in small header/response placements. Replace the green **Online** cue with a truthful, non-status-only local/simulated explanation; retain the five prepared deterministic questions and existing fallback. Do not add a microphone, voice input, free-form model claim, network call or tool execution. |
| `public/manifest.json` | Replace legacy PNG icon entries with `/images/brand/yaatri-app-icon.svg`; update type/sizes only when verified from the SVG, without inventing raster outputs. |
| `public/sw.js` | Replace the precached legacy mark with the approved app icon and bump the cache version so an old offline cache cannot preserve the retired asset. |
| Matching unit/shell/assistant tests | Update expected asset paths and truthful assistant-presence copy; add coverage for the retired-path ban and the absence of live/audio claims. |

Do not touch unrelated routes, shells, styling tokens, service workers beyond the named cache asset/version, image-generation files, fixtures, state machines, payment/account code, or product copy outside the listed assistant presence text.

## Asset and truth rules

- Shell/product marks use `yaatri-mark.svg`; PWA/metadata uses the square `yaatri-app-icon.svg`; small assistant UI uses `yaatri-assistant-glyph.svg`.
- Do not render deprecated `bhartiya-rail-mark.png`, `app_icon.png`, `iconography_system.png`, `assistant_avatar.jpg`, `assistant_mascot_sheet.jpg`, or `mascot_standing.jpg`.
- Do not add official railway/IRCTC/government identity, a literal flag, tricolour stripe, institutional uniform, human-agent claim, “Online” connectivity cue, microphone, audio recording affordance, provider status, dispatch, or model claim.
- The assistant may say that answers come from the current simulated journey; it must not imply a live model, live railway lookup, voice listener or network call.
- Preserve existing visible focus, 44px targets, dialog behavior, reduced-motion behavior, English/Hinglish readability and deterministic response semantics.

## Acceptance evidence

- [ ] Targeted tests cover the updated shell/assistant asset paths, assistant open/close behavior, five prepared questions, deterministic fallback and no payment/cancellation/money action.
- [ ] A targeted source scan has no old-brand/old-avatar paths in the listed implementation, PWA manifest or service-worker files, and no visible `Online`, microphone or audio claim in AssistantSheet.
- [ ] PWA metadata and service-worker cache reference the approved app icon; a fresh offline/dev inspection does not retain the old mark after cache-version change.
- [ ] Desktop, 390×844 and 360×800 inspection confirms marks are crisp, the SVG glyph is legible at its small placements, focus behavior remains correct and no layout shift/overflow occurs.
- [ ] `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and `git diff --check` pass. Report exact outputs and any residual legacy reference outside this approved scope rather than changing it.
