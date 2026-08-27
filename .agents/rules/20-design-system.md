---
name: design-system
description: Rail Signal visual contract for Yaatri surfaces.
---

# Design system

Use canonical tokens and components in `BUILD/03_DESIGN.md`. Rail Signal uses Poppins + Noto Sans Devanagari, warm canvas `#F6F4EE`, navy `#0B4A1E` (deep green, 2026-08-26 rebrand), white cards, warm context `#FFF4E8`, the `--gradient-primary` green→saffron (`#0B4A1E → #1E7A3C → #FF9933`) fill for the brand mark and one primary action per decision area, blue `#2F6BFF`, and restrained orange `#F26A2E`. This gradient is an explicit, owner-approved exception to the general no-saffron-plus-green-in-a-logo rule — see the override note at the top of `BUILD/03_DESIGN.md`; it does not extend to tricolour stripes, flag shapes, or emblems. Controls 8px, cards 12px, sheets 20px, full pills only for compact chips/statuses. Use tabular numerals and shared tokens only.

Keep full-resolution generated source images under `design/approved/masters/`. Production UI consumes only the approved optimized WebP/AVIF/SVG derivative listed in `public/images/MANIFEST.md`. Never overwrite or degrade a master to meet delivery size; generate a derivative and keep `public/` within the existing tested asset budget.
