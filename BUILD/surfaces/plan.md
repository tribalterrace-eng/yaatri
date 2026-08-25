# Plan surface brief — Rail Signal

## Advanced-date contract (approved)

Date availability is a rule/contract, never a hard-coded “two months” constant. The standard ARP is 60 days excluding the journey date, effective 2024-11-01; opening-day booking is available after 08:00 IST. Some intercity day trains have shorter windows, and foreign tourist quota can differ. Source: [IRCTC/Railway Board ARP circular](https://contents.irctc.co.in/en/ARP_Change_to_60_days.pdf) and [IRCTC terms and conditions](https://contents.irctc.co.in/en/Terms%20and%20conditions.pdf).

The date rule/domain response must expose: `minJourneyDate`, `maxJourneyDate`, `opensAt`, `originDateBasis`, `ruleCode`, and `sourceUpdatedAt`. `originDateBasis` must state that opening-day eligibility is calculated from the train’s originating station, not the passenger’s boarding station. `ruleCode` identifies standard ARP, shorter intercity ARP, foreign-tourist/quota exception, or another explicit rule; `sourceUpdatedAt` is freshness metadata.

UX: mobile uses a full-calendar bottom sheet; desktop uses a full-calendar popover. Retain the quick 5-day strip for comparison. Show an exact “Bookable through [date]” label. Disable past and out-of-window dates with an inline reason (for example, “Opens 08:00 IST on [date]” or “This train’s ARP is shorter”). Provide quick jumps: Today, Tomorrow, Next weekend, 30 days, and Opening day (60 days). Show the origin-station date caveat beside the calendar. After train selection, re-run date eligibility and refine the calendar for train-specific/intercity or quota exceptions.

Job: search and compare journeys without losing entered data. Hierarchy: origin/destination/date → class/quota → freshness/results → one primary continuation.

Required states: initial, station suggestions, full calendar open, disabled past/out-of-window dates with reasons, exact bookable-through label, opening-day after-08:00 state, origin-station caveat, train-selected exception refinement, no results, availability/RAC/WL/GNWL, stale/unknown and error. Explain codes inline, never invent platform data, preserve date/class/quota and use tabular times/fares. Allowed files: `src/app/plan/**`, `src/app/plan/results/**`, matching tests; shared primitives only.

Responsive/a11y: 360×800, 390×844 and desktop; 44px targets, focus, Hindi expansion, colour-independent statuses and no overflow. Acceptance: `npm run typecheck && npm run lint && npm test && npm run build` plus viewport review.

Acceptance tests must prove: standard max date is journey-date-minus/plus the 60-day excluding-journey rule (not a literal “two months” calculation); opening-day is disabled before 08:00 IST and enabled after; past/out-of-window dates expose inline reasons; quick jumps resolve; origin-station basis is visible; and post-selection shorter-ARP/foreign-tourist rules refine the available dates. Contract fixtures assert all six fields above.
