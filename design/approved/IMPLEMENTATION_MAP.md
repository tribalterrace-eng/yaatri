# Approved PNG implementation map

These PNGs are reference compositions for Gemini/Antigravity. They do not override source code, domain contracts, surface briefs or truthfulness rules.

## Precedence

1. Product/domain/source truth.
2. Approved surface brief in `BUILD/surfaces/`.
3. `BUILD/03_DESIGN.md` and Rail Signal tokens.
4. This reference composition.
5. Generated text inside the PNG (lowest authority; replace it).

Never copy generated train names, timing, fares, statuses, availability, percentages, provider names, platform numbers, confidence, service ETAs or marketing copy without a current authoritative source. If a source is missing, render an explicit unknown/unavailable state.

## Map

| PNG / target viewport | Authoritative brief | Zones/components to implement | Illustrative-only content |
|---|---|---|---|
| `home-mobile-rail-signal.png` (390×844 reference) | `BUILD/surfaces/home.md` | Home journey context, state-aware lead card, freshness/status, one primary action, shell/bottom nav and Quick Help safe area; reuse JourneySummaryCard/TicketCard/StatusExplained/Freshness | Generated train, PNR, delay, platform, countdown, passenger names and action copy |
| `plan-mobile-rail-signal.png` (390×844 reference) | `BUILD/surfaces/plan.md` | Search fields, station suggestions, advanced date trigger, 5-day comparison strip, class/quota controls, one primary Find trains action; reuse Input/DateStrip/ClassQuotaSwitch | Generated route/date, result count, availability, fare, recent-journey data and helper copy |
| `plan-calendar-mobile-rail-signal.png` (390×844 reference) | `BUILD/surfaces/plan.md` | Full calendar bottom sheet, rule-derived min/max/opening date, disabled-date reason, quick jumps, origin-station caveat and exact Bookable-through label | Calendar month, selected date, ARP text and date examples are illustrative; use the approved ARP contract/source |
| `compare-desktop-rail-signal.png` (1440×900 target) | `BUILD/surfaces/compare.md` | Route/date context, five-day strip, filter controls, aligned TrainRows, status meaning/freshness, selected row and continuation | Train names/numbers, timings, fares, confidence, recommendation and Quick Help wording |
| `services-mobile-rail-signal.png` (390×844 reference) | `BUILD/surfaces/services.md` | Zone 1 journey context strip; Zone 2 one Now/next phase-relevant recommendation; Zone 3 active request cards using ServiceRequestCard + RailProgress + StatusExplained/Freshness; Zone 4 grouped practical help; Zone 5 separate Emergency & safety area. Use `/services` and `/journey/[id]/services` route roles. | Generated train, phase, next stop, timing, availability, provider, fee, ETA, urgency, request state and copy; never infer an onboard cafe or live dispatch |
| `porter-request-mobile-rail-signal.png` (390×844 reference) | `BUILD/surfaces/services.md` | Native request sheet: labelled dialog, read-only journey/coach/berth/station context, need/note fields, known/unknown price, cancellation/refund rule, approximate ETA only when supplied, simulated-data label, idempotent confirmation and lifecycle rail | Generated porter identity, meeting point, fee, ETA, station/platform, availability and confirmation status; no assistant execution |
| `assistant-journey-control-mobile.png` (852×1846 PNG; 390×844 target) | `BUILD/surfaces/assistant.md` | **Case header** with current phase/simulated boundary; **attention/disruption** strip with observed change; **two-leg graph** with transfer connector and scoped leg selection; **impact** card; reversible **Plan B** with trade-off; **evidence** card with source/freshness/confidence/limitation; phase-aware **suggestions/composer** and closed native action rail; approved shell navigation/launcher safe area. Use `yaatri-assistant-glyph.svg` for small header/Plan B character placements. | All generated timings, routes, delay, transfer status, availability, evidence text, suggestions and action labels are synthetic reference-only; do not copy into domain state or imply live PNR/platform/inventory/rebooking. Do not use raster character crops at these small sizes. |

## Services zone contract

The Services brief is authoritative for hierarchy: current journey context/freshness → phase recommendation → active requests → practical help → separate urgent safety. Do not implement the PNG as an initial icon grid or generic marketplace. Food is a separate route and appears only when the capability record supports confirmed ticket, eligible stop/outlet, valid cutoff and connectivity. Wallet, KYC and kiosk are contextual enablers, not service zones.

For `assistant-journey-control-mobile.png`, the Assistant brief is authoritative for the Journey Control Layer: one visible case, governed roles, evidence and limitations, disruption impact, reversible Plan B, phase-aware suggestions, and closed native actions. The reference composition may guide hierarchy and spatial rhythm only; it cannot create a live two-leg route, timetable, transfer guarantee, provider claim or assistant authority.

## Visual QA checklist (all PNG references)

- Verify at the target viewport and at 360×800, 390×844, and desktop as applicable.
- No page-level horizontal scroll; contained chip/category overflow only.
- Replace generated text with product/domain/source values; show unknown, stale, unavailable and simulated labels where required.
- One primary action per decision area; no unsupported generated CTA survives.
- Keyboard order, visible focus, labelled dialogs, Escape/close behavior and 44×44px targets.
- Hindi/Hinglish expansion of at least 30% does not break layout; times/fares/PNRs use tabular numerals.
- Status meaning is text plus shape/label, never colour alone; urgent safety is distinct.
- Reduced motion removes non-essential rail animation.
- No institutional mark, government emblem, flag-like composition, unsupported cafe/provider claim or watermark.
- Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and `git diff --check`; report evidence, not pixel-parity claims.
