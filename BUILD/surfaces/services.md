# Services surface brief — Rail Signal concierge

**Status:** approved planning brief. This document defines the intended service experience; it does not authorize a change to frozen domain contracts or application code without a scoped implementation task.

## Job and thesis

Give a passenger the next useful kind of help for their current journey phase. Yaatri is a **journey-phase-aware concierge**, not a generic grid of service icons or a directory of railway departments. The passenger chooses a need; the journey supplies the train, PNR, coach, berth, phase, and relevant stop automatically.

The hierarchy is: **current journey context and freshness → phase-relevant recommendation → active requests → requestable practical help → separate urgent safety path**. Never open the surface with a tile grid.

## Scope and routes

| Route | Role |
|---|---|
| `/services` | Contextual entry: opens the active journey’s concierge or gives an honest no-active-journey state. |
| `/journey/[id]/services` | Canonical journey-bound concierge and request tracking surface. |
| `/journey/[id]/food` | Separate food/catering commerce flow; link only when eligibility is supported. |
| `/journey/[id]` | Journey Space entry, with the next relevant food or services action. |
| `/account/wallet`, identity/KYC flows, station/kiosk mode | Contextual enablers elsewhere; never service categories or tiles. |

Do not create a general marketplace, a new wallet/KYC service route, a kiosk flow, or a directory of unsupported station providers. The assistant can open the canonical food or services route with context, but cannot create a high-consequence request or move money on the passenger’s behalf.

## Information architecture

1. **Journey context strip** — train and journey phase; ticket/coach/berth when known; next eligible stop when supported; freshness and the simulated-data boundary. No invented platform or live availability.
2. **Now / next recommendation** — at most one prominent, phase-relevant action. Examples: arrange wheelchair/porter support before boarding, order food before a supported cutoff, request water or cleaning while onboard, arrange arrival porter support before the destination.
3. **Your active requests** — each request is its own rail with state, meaning, approximate ETA only when known, attached context, and a safe next action.
4. **Practical help** — grouped by need, not department: hygiene and comfort; mobility and companion support; arrival/boarding assistance. Grouping is secondary navigation, not the initial screen.
5. **Emergency & safety** — visually and behaviorally separate from commerce and routine requests. It is never a promotional card, price comparison, or ordinary tile category.

The visual expression is Rail Signal: warm canvas, white operational sheets, navy route rails, one saffron primary decision per sheet, and state colours reserved for semantic states. Do not decorate urgency with tricolour or use colour alone.

## Phase and eligibility model

All availability is a capability record from the current journey and service catalog, with source/freshness. If the capability is missing, unknown, expired, or unsupported, say so plainly and preserve the journey context.

| Phase | Relevant help | Eligibility rule |
|---|---|---|
| `PREPARING` | Wheelchair, elderly support, porter for boarding | Show only when the catalog supports the boarding station/time. Do not claim a platform or provider before it is known. |
| `AT_STATION` | Wheelchair, elderly support, porter, safety assistance | Attach meeting point only when it is known; otherwise state that the meeting point is unconfirmed. |
| `ONBOARD` | Cleaning, toilet cleaning, water, linen/blanket/pillow, temperature, wheelchair/elderly help, medical, safety/security, supported food | Coach and berth must be confirmed or otherwise requestable context must be explicitly available. Food is a separate route and requires a confirmed ticket, upcoming eligible stop, supported outlet, valid cutoff, and a connection for a new order. |
| `ARRIVING` | Porter at arrival, wheelchair, elderly assistance, safety | Offer only before the last catalog-defined cutoff and only when destination support is supplied. |
| `COMPLETED` | Existing request history and linked refund/cancellation information | Do not offer new onboard services. Explain whether no further action is possible or send the passenger to the applicable existing record. |

Food, catering, café, lounge, or station vendor language appears only when the catalog explicitly supports that capability at the relevant stop. “Café,” “catering,” and “order food” are never generic promises. A missing outlet, a passed cutoff, an unknown next stop, an unconfirmed ticket, or offline state must each produce its own truthful unavailable message.

## One reusable request sheet

All non-food requests use one reusable request sheet and the shared service state machine, rather than individual forms per icon.

**Auto-prefilled, read-only context:** journey ID, train/name, PNR when available, journey phase, passenger/coach/berth when available, boarding/destination, and relevant stop or station only when known. Never ask a passenger to re-enter this data and never fabricate a value that is absent.

**Passenger decision fields:** service-specific need, optional concise note, requested time/stop only when the catalog exposes choices, and an explicit confirmation. The sheet shows what will happen, free/paid/unknown pricing, cancellation condition, approximate ETA only if supplied, and the service’s simulated-data label before confirmation.

**Lifecycle:** `REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED`, with `CANCELLED` only when the state machine allows it. Render the shared RailProgress plus a state name, plain-language meaning, freshness, and next action. Requests are idempotent: a repeat tap must reopen the active request rather than create a duplicate.

For a request that needs confirmed seat context, explain that limitation and link back to the ticket/journey; do not create a request with invented coach or berth data.

## Services, price, cancellation, and refund truth

| Need | Positioning | Price/cancellation rule |
|---|---|---|
| Cleaning, toilet cleaning, water, linen, blanket, pillow, temperature | Onboard practical help | Show **Free**, **Paid**, or **Price unavailable** only from catalog data. Cancellation and any refund rule must be exposed by that data; never imply all requests are free or refundable. |
| Wheelchair and elderly assistance | Mobility support before boarding, at station, onboard, or arrival when supported | State the meeting context and availability honestly. Treat as assistance, not a commerce upsell. |
| Porter | Boarding and arrival luggage assistance, not a generic onboard service | Offer only at a supported station and within its cutoff. Show quote/fee, cancellation eligibility, and refund path only when a simulated capability provides them. |
| Food / catering / café | Separate order flow with outlet, delivery stop, cutoff, cart, payment, and order rail | It is paid only when the shown catalog gives a quote. Order cancellation/refund is governed by the food-order state and supplied rule; otherwise say that cancellation eligibility is unavailable rather than inventing it. |
| Medical, security, women’s safety | Urgent assistance | No price/commerce framing. The UI must confirm the passenger’s request and then track the simulated request; it must never claim emergency dispatch, diagnosis, or official response that the demo cannot substantiate. |

Payment uncertainty and a payment refund remain payment/recovery and refund experiences, not service states. A service cancellation never silently becomes a payment refund. When a paid service has a real simulated cancellation/refund record, link to its own record; when it does not, state that no refund is currently recorded.

## Emergency and safety boundary

Medical, security, and women’s-safety help appear in a distinct urgent area with direct, calm copy and an obvious “Get urgent help” path. They are not mixed with food, porter pricing, coupons, or routine comfort choices. Keep confirmation short but explicit enough that a passenger understands the attached journey/seat context and that the request is simulated in this prototype.

If the catalog cannot support urgent assistance in the current phase, show an unavailable state and available native escalation/support destination only if that capability is actually configured. Never invent a phone number, responder, platform, or official agency relationship.

## Wallet, KYC, and kiosk positioning

- **Wallet:** a payment/account instrument. Show it only when an existing checkout or account route can actually use it; never list it as a journey service or use it to imply stored money, eligibility, or refunds that do not exist.
- **KYC/identity:** a contextual readiness/eligibility enabler. It can explain why a supported payment or protected action needs verification, but it is not a service request and must not become a sales tile. Identity writes always occur in native confirmation UI, never through the assistant.
- **Kiosk:** station-mode/self-service only. Surface it only when capability data confirms a specific station/device flow; never present a generic kiosk finder, a physical-service guarantee, or a fictional terminal.

## States and recovery

| State | Required response |
|---|---|
| No active journey | Explain that services are journey-bound; primary action is Plan a journey. |
| Journey unavailable / wrong ID | Error with preserved information and Go to trips; no simulated fallback journey. |
| Seat/context unavailable | Explain exactly which confirmed context is needed; offer Back to journey/ticket. |
| Service unavailable by phase | Name the phase constraint and show the next valid opportunity if known. |
| Catalog empty or provider unavailable | State that no supported option is available now; do not render a false empty grid. |
| Food cutoff/outlet unavailable | State cutoff passed, no eligible stop, or no supported outlet as applicable; retain cart only when the order model says it remains valid. |
| Existing request | Reopen its status card and avoid a duplicate. |
| Request failure | Preserve the passenger’s note and context; explain whether retry is safe. |
| Offline | Ticket and already-stored request records may remain readable; do not permit or pretend to queue a new live service/food request. Live ETA, stop, provider, and cutoff data are unavailable until reconnection. |
| Completed journey | Show past requests/refund links if present; do not offer new onboard requests. |

## Assistant handoff

The assistant may answer eligibility questions, describe the current state, prefill context, and open `/journey/[id]/food` or `/journey/[id]/services`. For a low-consequence request it may present a native confirmation such as: “Coach B3, berth 42. Raise a cleaning request?” The confirmation screen, not chat, creates the request.

The assistant may not purchase food, cancel an order, request a refund, submit an urgent request without confirmation, write KYC/identity data, or move money. It must preserve the assistant fallback and the same source/freshness language as the native surface.

## Responsive and accessible behavior

- **360px first:** journey context, recommendation, urgent path, and active requests stack in that order. Long categories scroll only within their own region and never create page-level horizontal scroll.
- **Desktop:** keep one journey context column with a companion active-request/urgent-support column; do not turn the screen into a dense marketplace grid.
- Use semantic headings, landmarks, lists, buttons, and dialogs. The request sheet has a labelled title, focus management, Escape/close control, keyboard order, and announced lifecycle changes.
- Every control is at least 44×44, focus is visible, status always includes text/shape, and `prefers-reduced-motion` disables non-essential rail transition animation.
- Hindi/Hinglish copy has parity with English; design for at least 30% Hindi expansion. Keep fares, cutoffs, PNRs, and ETA values tabular and never rely on a colour label alone.

## Trust boundaries

All service providers, availability, timing, prices, payments, requests, and outcomes are simulated unless the current capability record says otherwise. Show freshness where a time-sensitive value is visible. Unknown remains unknown. No real government, railway, payment, identity, or emergency endpoint is called. The independent Yaatri disclaimer remains reachable from the surface.

## Implementation boundaries and acceptance

Allowed implementation targets for a future approved task: `src/app/services/**`, `src/app/journey/[id]/services/**`, `src/app/journey/[id]/food/**`, shared journey/service/assistant UI components, relevant tests, and only additive domain/model work that is separately approved. Do not fork `ServiceRequest`, `RailProgress`, status grammar, payment recovery, or ticket context.

Acceptance evidence for that task:

- [ ] One phase-aware concierge, not an initial icon grid; practical, commercial, and urgent safety paths remain distinct.
- [ ] Every request attaches only available journey context, is idempotent, and follows the shared lifecycle rail.
- [ ] Food/catering/café appears only with confirmed ticket, eligible stop/outlet, valid cutoff, and connectivity.
- [ ] Price, free label, cancellation, and refund language come from supported data; unknown is explicit.
- [ ] Wallet/KYC/kiosk stay contextual enablers and do not appear as services.
- [ ] No journey, unavailable, seat-missing, cutoff, duplicate, failure, offline, and completed states are truthful and recoverable.
- [ ] Assistant opens native UI and never completes money, identity, cancellation, or urgent action without native confirmation.
- [ ] `npm run typecheck && npm run lint && npm test && npm run build` pass; inspect 360×800, 390×844, and desktop with keyboard, reduced-motion, offline, and Hindi-expansion checks.
