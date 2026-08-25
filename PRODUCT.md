# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Yaatri serves Indian railway passengers, with first priority given to first-time or low-confidence travellers using 360px phones on patchy mobile networks. It must also support anxious waitlisted passengers, people recovering from uncertain payments, time-pressured Tatkal users, and frequent travellers who need dense information.

## Product Purpose

Yaatri is an independent Journey Control Layer that turns a railway booking into one continuous journey: planning, comparing, booking, payment recovery, ticket access, journey context, onboard services, cancellation, refund tracking, and assistance. Its Journey Case carries known facts, uncertainty, decisions and the next safe action across those moments. Success means a passenger can understand the current state, its meaning, and the next safe action without knowing railway jargon.

## Positioning

Yaatri is a truthful, independent state system for rail journeys. It conceptually connects fragmented journey moments without replacing or impersonating an operator: availability, payments, journeys, services, cancellations and refunds share one grammar of visible state, named condition, plain-language meaning, next action and recovery. Unknown information remains unknown, passenger-entered data survives failures, the Journey Case preserves evidence and decision context, and the ticket remains useful offline.

## Operating Context

The product is demonstrated as a responsive web app with deterministic scenarios and simulated railway data. The primary judge path runs at 360px and includes comparison, uncertain-payment recovery, Journey Space, offline ticket access, food and services, cancellation and refund, and a Hinglish-aware assistant that navigates to native UI.

## Capabilities and Constraints

- Build the complete clickable frontend with deterministic mock data before connecting additional backend behavior.
- Preserve the existing Next.js App Router, TypeScript, Tailwind, Zustand, domain fixtures, scenario engine, and search/quote API contracts.
- Support the routes and states in `BUILD/02_SPEC.md`; do not add cut-list surfaces.
- Backend integration follows visual and interaction approval and must use frozen UI data contracts.
- Never fabricate platform numbers, payment outcomes, availability, or confidence.
- Preserve entered data across navigation, retry, payment uncertainty, and inventory loss.
- The assistant may explain, prefill, suggest, and navigate but may not execute high-consequence actions.
- All demo identifiers are synthetic and `demo_`-prefixed.

## Brand Commitments

- The product name is **Yaatri** everywhere.
- Use the approved original route-and-waypoint mark at `public/images/brand/yaatri-mark.svg` and the approved brand pack without institutional wordmarks or government emblems.
- Use the Rail Signal palette and hierarchy defined in `DESIGN.md` and `BUILD/03_DESIGN.md`: navy structure, warm canvas, saffron primary action, blue interaction, signal orange emphasis, sparse atmospheric green, Poppins, and Noto Sans Devanagari.
- Voice is calm, concise, respectful, precise, and human.
- Yaatri is an independent prototype and must never imply affiliation with Indian Railways or IRCTC.

## Evidence on Hand

- Product truth and screen states: `BUILD/02_SPEC.md`
- Visual system and asset rules: `BUILD/03_DESIGN.md`
- Engineering contracts and fixtures: `BUILD/04_ENGINEERING.md`
- Existing visual artboards: `design/*.dc.html`
- Approved product mark, hero imagery, food photography, berth diagrams, and custom icons: `public/images/`
- The 10-screen showcase supplied by the user is a composition and density reference only; embedded superseded branding and claims are not product truth.
- All product and operational data shown in the prototype is simulated unless explicitly stated otherwise.

## Product Principles

1. Every state shows its code or name, plain-language meaning, and next safe action.
2. One Journey Case carries legs, transfers, returns, evidence and decisions without claiming unavailable integration.
3. Unknown stays unknown; provenance, freshness and confidence accompany time-sensitive information.
4. The passenger's correct information survives every interruption and failure.
5. The interface remains native and task-focused; the assistant explains, prepares and opens it rather than replacing it.
6. One continuous journey is more valuable than a collection of disconnected service tiles; services are phase- and eligibility-aware, and safety is never commerce.

## Accessibility & Inclusion

The complete journey must work at 360px, with keyboard navigation, visible focus, semantic controls, screen-reader labels, live announcements for async state, 44×44 minimum touch targets, reduced-motion support, 200% zoom, no colour-only status, and layouts that tolerate Hindi text at 30% greater length.
