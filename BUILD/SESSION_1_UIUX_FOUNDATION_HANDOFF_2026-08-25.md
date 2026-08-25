# Yaatri UI/UX redesign — Session 1 foundation handoff

**Date:** 25 August 2026
**Status:** first redesign slice complete; approximately 10% of the UI/UX redesign is implemented.
**Next session:** continue in place from this repository. Do not rebuild, fork, scaffold, or replace the application.

## 1. Read this first

The working repository is `/Users/tribalterrace/Documents/yaatri`.

The approved reference mockups are materially stronger than the current production UI. They remain composition and hierarchy references, not sources of railway facts:

- `design/approved/home-mobile-rail-signal.png`
- `design/approved/plan-mobile-rail-signal.png`
- `design/approved/plan-calendar-mobile-rail-signal.png`
- `design/approved/compare-desktop-rail-signal.png`
- `design/approved/services-mobile-rail-signal.png`
- `design/approved/porter-request-mobile-rail-signal.png`
- `design/approved/assistant-journey-control-mobile.png`
- `design/approved/IMPLEMENTATION_MAP.md`

The prior completion report proved technical correctness, but it did **not** prove product-design completion. The application was clean and functional but still looked like a generic form-and-card prototype. The redesign goal is to make the real application carry the mockups' spatial confidence, railway-specific grammar, modern infrastructure imagery, and Journey Control hierarchy without copying illustrative facts or rebuilding the codebase.

Authority remains:

1. active user prompt;
2. `BUILD/CLAUDE_MASTER_CONTEXT.md`;
3. `PRODUCT.md`;
4. `DESIGN.md` and `BUILD/03_DESIGN.md`;
5. relevant `BUILD/surfaces/*.md` brief;
6. `BUILD/demo-case.md`;
7. this handoff;
8. current source and tests;
9. historical/archive material.

## 2. Product direction locked for the redesign

Yaatri is an independent **Journey Control Layer**, not an IRCTC replacement, travel marketplace, or generic chatbot. Every screen should answer:

1. What is happening now?
2. What is known, uncertain, unknown, or simulated?
3. Why does it matter to this passenger?
4. What is the next safe action?

The visual language is Rail Signal:

- warm paper canvas and white operational surfaces;
- navy structure and railway data hierarchy;
- one saffron filled action per decision area;
- blue for links, focus, and informational selection;
- functional route lines, station nodes, tickets, rails, and phase progression;
- Poppins and Noto Sans Devanagari;
- modern Indian train/platform photography only where it gives context;
- no gradients, glass, decorative shadows, floral forms, clip-art trains, flag-like tricolour treatments, or generic SaaS card walls.

Mockup parity means parity of composition, hierarchy, density, rhythm, and emotional quality. It does **not** authorize copying generated train numbers, PNRs, timings, platforms, fares, availability, providers, ETAs, or guarantees.

## 3. Session 1 implementation — completed

### A. Rail Signal primary-action foundation

The actual implementation contradicted the design authority: primary buttons were blue even though Rail Signal specifies saffron. The shared system now exposes:

- `--action-saffron: #FF9933`
- `--warm-context: #FFF4E8`
- Tailwind mappings `bg-action-saffron` and `bg-warm-context`
- shared `Button` primary treatment: saffron surface with navy text

This change propagates through the existing application without duplicating buttons or creating a second component system.

### B. Home visual foundation

The empty Home state now uses the approved modern-platform imagery at `public/images/hero/rail-signal-journey-desktop.webp`, a functional origin-to-destination rail, stronger type hierarchy, a 20px composed surface, and the shared saffron primary action.

This is the first real move toward the reference composition. It is **not** full Home parity yet. Active-journey Home, desktop information architecture, Quick Help, and the mobile header still require redesign in Session 2.

### C. Journey Case truth continuity

Two defects contradicted the canonical Journey Case:

1. Journey Space exposed an `Order food` link while the same screen stated that food availability was Unknown because outlet, cutoff, and connectivity were not established.
2. Home/Journey Control showed freshness `09:32`, while Trips and Services showed the unrelated scenario freshness `14:30` beside a `Simulated Journey Case` source label.

The fixes now ensure:

- all Journey Space food actions share the same case-aware eligibility gate;
- the canonical case exposes no food-ordering link until the required facts exist;
- Trips and Services use the Journey Case timestamp when their source is the Journey Case;
- unrelated scenarios preserve their existing behavior.

### D. Accessibility correction

The footer trust link measured 43.5px high despite the previous report claiming zero controls below 44px. It now has an explicit `min-h-11` target.

## 4. Files changed in this slice

Production:

```text
src/styles/tokens.css
src/app/globals.css
src/components/ui/Button.tsx
src/app/home/page.tsx
src/app/journey/page.tsx
src/app/journey/[id]/JourneySpace.tsx
src/app/journey/[id]/services/ServiceRequestGrid.tsx
src/components/journey/JourneySummaryCard.tsx
src/components/shell/Footer.tsx
```

Regression coverage:

```text
tests/unit/ui-primitives.test.tsx
tests/unit/screens.test.tsx
tests/unit/journey-space-food-gate.test.tsx
tests/unit/journey-list-case.test.tsx
tests/unit/journey-case-cross-surface.test.tsx
tests/unit/plan-progressive-disclosure.test.tsx
tests/unit/shell.test.tsx
```

No routes, domain state machines, APIs, booking contracts, or protected-action boundaries were replaced.

## 5. Fresh verification evidence

Run on 25 August 2026 after the changes above:

```text
npm run typecheck                 PASS — 0 errors
npm run lint                      PASS — 0 errors, 0 warnings
npm test -- --maxWorkers=1        PASS — 57 files, 545 tests
npm run build                     PASS — 34 static/dynamic page outputs generated
git diff --check                  PASS
```

Real-browser Home checks:

- 390×844: modern platform visual, route rail, saffron CTA render correctly;
- 1440×1000: the same composition renders without distortion;
- 390px document width: `scrollWidth === clientWidth`;
- 360px document width: no page-level horizontal overflow observed;
- footer trust target corrected to the 44px minimum.

The browser used an already-running development server that produced HMR/WebSocket and stale-chunk console noise because multiple local Next processes existed. Restart a single development server before treating console output as product evidence. The production build itself is green.

## 6. Remaining 90% — ordered redesign plan

### Phase 1 — Shell and Home parity (start here)

Goal: make the first five seconds communicate the Journey Control product, not a portal.

- Replace the floating `Ask` pill with a shell-level **Quick Help / Journey Control dock** that never covers cards, fares, dates, status, or actions.
- Establish one mobile safe-area contract shared by BottomNav, sheets, sticky actions, and Quick Help.
- Bring the mobile header closer to the approved Home reference: quieter brand presence, account/notification affordances only when truthful, and a functional route-divider rhythm.
- Redesign active-journey Home as a railway-specific journey ticket/control card using authoritative scenario or Journey Case data.
- Let desktop use a meaningful 12-column composition rather than a narrow mobile column centered in unused space.
- Preserve one primary action and the current no-journey, active, disrupted, completed/refund, empty, loading, and error states.

Acceptance: Home should be recognizably derived from `home-mobile-rail-signal.png` even when the reference image is not beside it.

### Phase 2 — Planning and calendar parity

Goal: change Planning from a long form into a calm journey-building sequence.

- Compose From/To as one connected route object with an integrated swap action.
- Make the five-day strip visually decisive and expose the full ARP calendar without policy-card clutter.
- Present class, quota, and travellers as understandable consequence controls, not form fields.
- Preserve return and multi-city behind progressive disclosure.
- Keep rule-derived ARP, origin-station basis, disabled-date reasons, hydration recovery, and one Search trains action.
- On desktop, use a planning workspace plus consequence/context panel rather than stretching the mobile card.

Reference: `plan-mobile-rail-signal.png` and `plan-calendar-mobile-rail-signal.png`.

### Phase 3 — Compare, train decision, and booking path

Goal: make choosing and booking feel like one reversible decision flow.

- Align comparison rows for rapid scanning of time, duration, availability meaning, fare, freshness, and consequence.
- Protect the selected train context through passenger, review, pay, recovery, and confirmation.
- Make uncertain payment and recovery the visual proof of Yaatri's truthfulness, not a secondary error screen.
- Remove generic card stacking and use RailProgress where state genuinely advances.

Reference: `compare-desktop-rail-signal.png`; preserve all booking/payment state machines.

### Phase 4 — Journey Space and Services concierge

Goal: make one continuous journey more valuable than a service directory.

- Recompose Journey Space around ticket/PNR, current phase, next event, route rail, freshness/confidence, and one next safe action.
- Make multi-leg transfer context first-class for the canonical case.
- Keep services ordered as context → one recommendation → active requests → practical help → separate urgent safety.
- Implement the porter request sheet composition with only catalog-supported facts.
- Keep food separate and gated by confirmed ticket, eligible stop/outlet, valid cutoff, and connectivity.

References: `services-mobile-rail-signal.png` and `porter-request-mobile-rail-signal.png`.

### Phase 5 — Journey Control, not chatbot

Goal: make the assistant the visible face of Yaatri's 2030 thesis.

- Recompose the sheet into case header, what changed, two-leg graph, transfer confidence, impact, Plan B, evidence/limits, and native action rail.
- Use the approved Yaatri glyph/character sparingly; the character supports state and trust, never replaces information.
- Preserve the five governed roles in one surface rather than five separate bots.
- Keep protected actions in native confirmation flows; no autonomous payment, cancellation, refund, KYC, safety, or medical execution.
- Show permissions, source, freshness, confidence, limitations, and simulation boundaries visibly.

Reference: `assistant-journey-control-mobile.png`.

### Phase 6 — Secondary surfaces and submission polish

- Unify landing/onboarding, account/history/wallet/loyalty, PNR, grievance, refund/TDR, trust, offline, empty, loading, stale, and error states with the same grammar.
- Remove route/story drift from cut or marketplace-like surfaces; do not expand Discover/hotels/buses/tourism unless the active contest scope explicitly requires them.
- Verify Hindi/Hinglish +30% expansion, keyboard, screen reader, reduced motion, 200% zoom, 44px targets, and 360/390/desktop layout.
- Capture final screenshots/video only after real browser parity and truth checks pass.

## 7. Known priorities and traps for Session 2

### P1 — Assistant launcher collision

At 390px the floating `Ask` control still overlaps Quick Actions content. Do not solve this with another arbitrary `bottom` value. Redesign it as a docked Quick Help/Journey Control entry with a shared shell safe-area contract.

### P1 — Mockup parity is still incomplete

Only the global action treatment and no-journey Home foundation have moved toward the mockups. Plan, active Home, Journey, Services, Journey Control, and desktop layouts still need substantial composition work. Do not report product-design completion merely because tests and build pass.

### P1 — Dirty worktree

The repository contains a large set of uncommitted changes from multiple prior sessions. Preserve them. Before broad implementation, create a recoverable checkpoint or commit only after the owner approves the commit strategy. Never run destructive git cleanup.

### P2 — Desktop underuse

Several key pages remain constrained to `max-w-3xl`, leaving most of a 1440px viewport unused. Desktop needs intentional 8/12-column compositions, not simply wider mobile cards.

### P2 — Layout regression protection

jsdom cannot measure overflow or touch targets. Keep component tests, but drive a real browser after every shell, header, rail, badge-row, sticky-action, or assistant change.

## 8. Session 2 starting sequence

1. Read this handoff, `BUILD/CLAUDE_MASTER_CONTEXT.md`, `PRODUCT.md`, `DESIGN.md`, `BUILD/03_DESIGN.md`, `BUILD/surfaces/home.md`, and `design/approved/IMPLEMENTATION_MAP.md`.
2. Inspect `git status` and preserve every existing change.
3. Start one clean development server; stop stale duplicates before browser QA.
4. Capture current Home at 360×800, 390×844, and 1440×900.
5. Write failing tests for the shell Quick Help contract and active-journey Home hierarchy.
6. Implement Phase 1 only; do not simultaneously redesign Plan or Journey Control.
7. Run focused tests, then typecheck, lint, all tests, build, diff check, and real-browser QA.
8. Update this handoff or create the next dated session record with evidence and remaining work.

## 9. Exact next-session instruction

```markdown
Continue the Yaatri UI/UX redesign in place from `BUILD/SESSION_1_UIUX_FOUNDATION_HANDOFF_2026-08-25.md`.

Do not rebuild the application, add new product scope, copy illustrative facts from mockups, or weaken any truth/accessibility contract. Start with Phase 1 only: redesign the shell assistant entry into a non-overlapping Quick Help/Journey Control dock, establish the mobile safe-area contract, and bring active-journey Home plus desktop Home composition materially closer to the approved Rail Signal reference. Use TDD for behavior, preserve the dirty worktree, and finish with full technical and real-browser verification.
```
