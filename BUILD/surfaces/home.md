# Home surface brief — Rail Signal

Job: orient a passenger and offer one clear next action. Hierarchy: current journey/context → freshness/confidence → primary action → secondary navigation.

Required states: no journey, upcoming, travel day/onboard, disruption, completed/open refund, loading, empty and error. Preserve PNR/route truth and independence disclaimer. Use Poppins/Noto Sans Devanagari, shared shell/cards/rail primitives, tabular railway data and approved manifest assets only.

Responsive/a11y: 360×800, 390×844 and desktop; no horizontal scroll; 44px targets; keyboard/focus; Hindi expansion; no colour-only status. Allowed files: `src/app/page.tsx`, `src/app/home/**`, shared components only by explicit approval, matching tests.

Acceptance: `npm run typecheck && npm run lint && npm test && npm run build`; visual review at all three viewports.
