# Bhartiya Rail — Implementation Plan

> This file is intentionally a **skeleton**. Claude Code owns the first-pass planning session and must replace/expand these items with concrete file paths, dependencies, acceptance checks and test commands before Antigravity implementation begins.

## Phase 0 — Repository audit

- [ ] Audit repository and dependency state
- [ ] Record reusable code/assets and conflicts
- [ ] Freeze exact technology choices
- [ ] Define run/test/build commands

**Gate:** repository can install, run, test and build cleanly.

## Phase 1 — Domain foundation

- [ ] Create canonical domain contracts
- [ ] Implement booking/payment state machine
- [ ] Implement ticket/journey state machine
- [ ] Implement cancellation/TDR/refund state machine
- [ ] Create mock repository and deterministic scenario engine
- [ ] Add demo reset

**Gate:** state transitions and scenarios pass unit tests without UI.

## Phase 2 — Design foundation and shell

- [ ] Implement design tokens
- [ ] Implement typography and responsive layout primitives
- [ ] Implement mobile/desktop navigation
- [ ] Implement shared button/status/freshness/rail primitives
- [ ] Implement assistant shell placeholder

**Gate:** shared primitives render consistently at mobile/desktop widths.

## Phase 3 — Demo entry and identity

- [ ] Instant demo login
- [ ] Persist browser-local demo session
- [ ] Identity readiness
- [ ] Simulated OTP/consent

**Gate:** judge can enter in one action without external services.

## Phase 4 — Planning and comparison

- [ ] Station autocomplete
- [ ] Search form
- [ ] Date strip
- [ ] Train rows
- [ ] Class/quota controls
- [ ] Plain-language filters
- [ ] Railway code explanations
- [ ] Train details/route
- [ ] Expert compact mode if time allows

**Gate:** 360px user can compare train/date/class/quota/fare/availability without restarting search.

## Phase 5 — Tatkal Ready

- [ ] Tatkal readiness checklist
- [ ] Countdown
- [ ] Simulated identity readiness
- [ ] Inventory-lost scenario and recovery

**Gate:** Tatkal loss preserves passenger/search context and never silently changes quota.

## Phase 6 — Passenger, review and payment

- [ ] Saved passenger selection
- [ ] Passenger forms and validation
- [ ] Review with Edit actions
- [ ] Fare breakdown
- [ ] Payment selection
- [ ] Confirmation

**Gate:** happy booking works end-to-end and survives validation correction.

## Phase 7 — Payment recovery

- [ ] Payment failed
- [ ] Retry-success
- [ ] Payment unknown
- [ ] Reconciliation
- [ ] Refund-pending outcome
- [ ] Duplicate mutation protection
- [ ] Inventory lost during booking

**Gate:** all transactional scenarios are deterministic and idempotent.

## Phase 8 — Ticket and Journey Space

- [ ] Ticket/PNR
- [ ] Preparing/station/onboard/arriving/completed states
- [ ] Live route rail
- [ ] Delay
- [ ] Next station
- [ ] Platform confidence
- [ ] Freshness indicators
- [ ] Offline ticket shell if practical

**Gate:** active journey changes by scenario/time and never fabricates unknown platform data.

## Phase 9 — Food

- [ ] Eligible stops
- [ ] Outlet/item fixtures
- [ ] Basket
- [ ] Mock payment
- [ ] Order timeline
- [ ] Journey Space linkage

**Gate:** seeded active trip can complete simulated food order.

## Phase 10 — Cancellation / TDR / refund

- [ ] Full/partial cancellation
- [ ] Refund estimate
- [ ] Modified ticket
- [ ] TDR path
- [ ] Shared transaction timeline
- [ ] Refund status

**Gate:** passenger-level partial cancellation and refund timeline are clear.

## Phase 11 — Assistant

- [ ] Context payload
- [ ] Server-only model adapter
- [ ] Read/navigation tools
- [ ] Typed native UI intents
- [ ] Hinglish prepared prompts
- [ ] Deterministic fallback

**Gate:** prepared judge questions work with AI API disabled.

## Phase 12 — Localization/accessibility

- [ ] English/Hindi message structure
- [ ] Hinglish assistant behavior
- [ ] Keyboard
- [ ] focus
- [ ] live regions
- [ ] touch targets
- [ ] zoom/text expansion
- [ ] reduced motion

**Gate:** P0 mobile/keyboard/accessibility smoke passes.

## Phase 13 — P1 shallow surfaces

- [ ] Enquiries
- [ ] Explore
- [ ] wallet/loyalty
- [ ] alerts/support
- [ ] profile/history

**Gate:** surfaces are discoverable and believable without distracting from P0.

## Phase 14 — Final E2E and deployment

- [ ] Playwright P0 journeys
- [ ] model-disabled assistant E2E
- [ ] mobile visual review
- [ ] demo reset verification
- [ ] final content consistency
- [ ] deploy
- [ ] clean-browser public URL check
- [ ] rehearse 3–5 minute demo

**Gate:** deterministic judge narrative runs cleanly twice from reset.
