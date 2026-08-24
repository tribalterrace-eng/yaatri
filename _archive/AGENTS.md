# Bhartiya Rail — Agent Rules

These instructions apply to Claude Code, Antigravity, and any later coding agent.

## 1. Product authority

Do not redesign the product while implementing it.

The product is:

> One continuous Journey Space that evolves through Plan → Compare → Book → Pay → Ticket → Travel → Food/Support → Resolve → History.

The interface is not a collection of disconnected railway portals.

## 2. Hackathon boundary

This is a browser-accessible proof of concept.

### Simulate

- railway inventory;
- PNR;
- live train position;
- platforms;
- Aadhaar/DigiLocker;
- Google/mobile OTP/passkeys;
- payments;
- wallet;
- refunds;
- food orders.

### Do not build

- production railway integrations;
- production payments;
- production Aadhaar/DigiLocker;
- real bank callbacks;
- admin/agent/finance consoles;
- national-scale railway datasets;
- production distributed infrastructure.

Never fabricate a production claim.

## 3. Mobile first

The core journey must work at **360px width**.

Required mobile navigation:

- Home
- Plan
- Trips
- Explore
- Account

The assistant is persistent but separate from the five primary destinations.

Desktop enhances the experience; it must not define the information architecture.

## 4. One primary action

Every decision area has one dominant next action.

Do not create competing filled CTAs.

## 5. Plain language + railway language

Never remove railway codes needed by experienced passengers.

Never force inexperienced passengers to decode them.

Example:

`RAC 8 — You can board. Your final berth may change.`

Use the same pattern for CNF, WL, charting, TDR, refund, payment reconciliation and platform confidence.

## 6. Status truthfulness

Availability, fare, platform, location and payment/refund states are time-sensitive.

Whenever applicable display:

- current state;
- simulated/source label;
- updated time;
- confidence if relevant;
- next safe action.

Unknown must remain unknown.

Never invent a platform.

Never call `PAYMENT_UNKNOWN` a failure before reconciliation.

## 7. State machines own transitions

UI components may request transitions.

UI components must **not directly assign booking/payment/ticket/refund status strings**.

Transitions live in domain functions and reject invalid moves.

Required booking states include:

`DRAFT → QUOTED → OTP_REQUIRED → PAYMENT_PENDING`

with paths for:

- `PAYMENT_FAILED`
- `PAYMENT_UNKNOWN → RECONCILING`
- `INVENTORY_LOST`
- `CONFIRMED`

Required trip/resolution states include:

- upcoming;
- boarding;
- onboard;
- arrived;
- cancelled;
- partial cancellation;
- refund pending/refunded;
- chart prepared;
- TDR eligible/filed/outcome.

## 8. Preserve entered data

Correct passenger/search/payment-choice data survives:

- login;
- OTP;
- retry;
- payment failure;
- payment unknown;
- inventory loss;
- session warning.

Do not clear an entire form because one field failed.

## 9. Idempotency

Mock mutations still model real transactional discipline.

Use idempotency for:

- booking;
- payment;
- cancellation;
- TDR;
- food order;
- wallet/deposit simulation.

A retry must not create duplicate tickets, payments or cancellations.

## 10. Assistant is not the application

The assistant may:

- explain;
- retrieve simulated status;
- read active journey context;
- prefill;
- suggest;
- navigate;
- return typed UI/navigation intents.

It may not directly execute:

- purchase;
- cancellation;
- TDR filing;
- boarding-point change;
- identity writes;
- wallet movement.

High-consequence requests always open a native review/confirmation UI.

Search/train comparison belongs in native UI, not long chat responses.

## 11. Assistant fallback

The demo must work without an AI API key.

Prepared demo intents must have deterministic fallback behavior.

The judging path cannot depend on model/network availability.

## 12. Design invariants

The visual system should feel like a modern Indian railway operating product, not generic SaaS.

### Default brand direction

- Deep Blue: `#173B7A`
- Saffron action/accent: `#F59E0B`
- Warm background: `#FFF9F1`
- White: `#FFFFFF`
- Near black: `#111111`
- Muted text: `#444444`
- Neutral divider: `#D5D5D5`

An alternate Indigo + Electric Lime palette may be token-swapped later; do not mix both primary palettes in one implementation.

Operational colors for Confirmed/RAC/WL/Warning/Failure/Cancelled remain separate from brand colors.

### Typography

- Inter Variable for Latin;
- Noto Sans Devanagari for Hindi;
- tabular numerals for times, dates, fares, PNRs and countdowns;
- body text 16px where possible, never below 14px for running copy.

### Shape

- cards: 4px;
- inputs: 8px;
- primary pills/tags: full radius;
- hairline borders;
- no decorative card shadows;
- no gradients/glassmorphism;
- no nested-card maze.

## 13. Railway-native grammar

Use the rail/route progression as a functional UI primitive.

Examples:

`Train ━ Passengers ━ Review ━ Pay`

`Pune ━ Lonavala ━ Karjat ━ ● Dadar ━ Mumbai`

`Requested ━ Approved ━ Processing ━ Refunded`

Use it for:

- booking phases;
- live route;
- payment reconciliation;
- food delivery-stop selection;
- cancellation/refund progress.

Do not turn it into decorative train clip-art.

## 14. Accessibility

Target WCAG 2.2 AA behavior.

Required:

- keyboard operation;
- visible focus;
- semantic controls;
- screen-reader labels;
- async status announcements;
- minimum 44×44 touch targets;
- no color-only status;
- reduced-motion support;
- 200% zoom;
- text expansion for Hindi/regional languages.

## 15. Code architecture

Use canonical domain contracts.

Components must not import raw fixture JSON directly.

Suggested layers:

`UI → BFF/API routes → domain services → mock adapters/fixture repository`

Keep production replacement points explicit.

## 16. Testing

A feature is complete only when:

1. happy path works;
2. required error/recovery path works;
3. mobile works;
4. keyboard/accessibility smoke works;
5. deterministic reset works.

## 17. Scope discipline

P0 quality beats P1 quantity.

Never sacrifice these signature moments to finish secondary pages:

1. contextual Home;
2. train/date/class/quota comparison;
3. Tatkal Ready;
4. payment uncertainty recovery;
5. Journey Space;
6. assistant → native food/refund flow.

If time is limited, reduce Explore and secondary services first.
