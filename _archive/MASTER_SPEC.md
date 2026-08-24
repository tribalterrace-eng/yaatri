# Bhartiya Rail — Master Build Specification

**Product:** Bhartiya Rail — Indian Railway Reimagined  
**Release:** Hackathon proof of concept  
**Platform:** Responsive web/PWA  
**Primary device:** Mobile  
**Data:** Deterministic realistic simulated data  
**Backend:** Mock/backend-for-frontend  
**AI:** Contextual railway companion with deterministic fallback

---

# 1. Product thesis

Bhartiya Rail turns railway travel into **one continuous Journey Space**.

The same journey evolves through:

`Plan → Compare → Book → Pay → Ticket → Travel → Food/Support → Resolve → History`

The passenger should not need to understand which institutional portal owns PNR, food, cancellation, TDR, refund, live status or support.

The product exposes **passenger intent**, while preserving railway rules and complexity underneath.

---

# 2. Target users

The same product must support:

- first-time railway users;
- class-8-level comprehension;
- low-confidence digital users;
- frequent/power users;
- Tatkal users under time pressure;
- family/group organizers;
- senior citizens;
- people with disabilities;
- low-bandwidth mobile users;
- English/Hindi/Hinglish users;
- future regional-language users;
- passengers at the station/onboard;
- users facing payment, cancellation, TDR, refund or disruption problems.

Design for comprehension first, then progressive expert density.

---

# 3. Core information architecture

## Mobile

- Home
- Plan
- Trips
- Explore
- Account

Assistant is a persistent contextual control above/alongside navigation.

## Desktop

- Home
- Plan
- Trips
- Explore
- Account
- Ask

---

# 4. Adaptive Home

Home answers:

> What matters to this passenger now?

Priority:

1. active problem or active journey;
2. upcoming journey;
3. planning entry;
4. recent searches;
5. secondary travel services.

States:

### No journey
Primary search/planning entry.

### Upcoming
Ticket/readiness summary and next action.

### Travel day
Boarding state, timing and platform confidence.

### Onboard
Next station, delay, ticket, route and food.

### Disruption
Issue state and recovery.

### Completed
History and unresolved refund/support items.

Do not begin with a giant service-card dashboard.

---

# 5. P0 end-to-end journey

A judge must be able to:

1. enter demo in one action;
2. plan a route;
3. compare train/date/class/quota/fare/availability;
4. select/add passengers;
5. review booking;
6. complete simulated identity/OTP when needed;
7. select simulated payment;
8. experience success or controlled failure/recovery;
9. receive ticket/PNR;
10. enter Journey Space;
11. inspect simulated live status/route;
12. ask assistant a contextual question;
13. open native food UI from assistant;
14. place a simulated food order;
15. perform partial/full cancellation or TDR path;
16. inspect refund/recovery timeline.

---

# 6. Demo authentication and identity

Provide:

- `Try demo account`;
- optional visible safe demo credentials;
- masked mobile/email;
- simulated mobile verification;
- simulated Aadhaar/DigiLocker readiness;
- simulated passkey/Google/OTP where shown;
- browser-persisted demo session.

No external service may be required for demo entry.

---

# 7. Planning

Required primary inputs:

- From
- To
- Date

Optional/pre-search:

- class
- quota

Behavior:

- station name/code autocomplete;
- prevent same From/To;
- preserve search on navigation/login/retry;
- recent searches;
- explain originating-station date when relevant.

---

# 8. Train comparison — highest-priority pre-booking surface

Do not render a generic stack of disconnected SaaS cards.

Every visible train row should expose:

- train number/name;
- departure;
- arrival;
- duration;
- selected class;
- quota;
- availability;
- fare;
- freshness;
- route/details affordance.

## Comparison controls

- mobile swipeable date strip;
- desktop comparison field/table;
- class switch;
- quota switch;
- nearby dates;
- Fastest;
- Best chance;
- Lowest fare;
- Day journey;
- Overnight;
- advanced filters.

## Status comprehension

Examples:

`CNF — Confirmed.`

`RAC 8 — You can board. Your final berth may change.`

`WL 12 — Not confirmed yet. See what happens after charting.`

The same information can become denser in expert mode.

---

# 9. Tatkal Ready

Tatkal is a mode, not merely a filter.

Show:

- opening date/time;
- countdown;
- identity/Aadhaar readiness simulation;
- logged-in state;
- saved/selected passengers;
- selected train/class/route;
- payment/wallet readiness;
- relevant refund warning;
- no guarantee of inventory.

Required scenario:

`tatkal_inventory_lost`

When inventory is lost:

- preserve passenger data;
- explain what happened;
- return user safely to comparison;
- never silently switch Tatkal to General.

---

# 10. Passenger flow

Support:

- saved passengers;
- add/edit passenger;
- infants where relevant;
- name;
- age;
- gender/required railway fields;
- berth preference;
- nationality/concession conditional fields;
- boarding point;
- contact;
- GST/insurance/add-ons only if included in the prepared demo.

Validation is field-specific and preserves correct entries.

Passenger-level status must remain visible after booking and partial cancellation.

---

# 11. Review

Review is the final safe checkpoint.

Show:

- train/journey;
- date;
- class;
- quota;
- boarding/deboarding;
- passengers;
- preferences;
- fare;
- fee breakdown;
- relevant cancellation/refund rule;
- contact;
- identity reminder where applicable.

Every section has Edit.

---

# 12. Payment and recovery

Payment is a state machine.

Required paths:

- success;
- failed → retry;
- unknown → reconciliation;
- inventory lost;
- duplicate attempt prevented.

The most important failure experience:

> Money may be debited, but booking state is not yet known.

Show:

- transaction reference;
- current state;
- clear warning not to pay twice where appropriate;
- what data is preserved;
- `Check status` / safe next action;
- reconciliation progression.

Never label unknown as failed prematurely.

---

# 13. Confirmation and ticket

Show:

- PNR;
- transaction ID;
- train/date/class;
- passenger-level status;
- paid amount;
- coach/berth where seeded;
- ticket/share action;
- manage-trip entry.

The ticket then becomes the Journey Space rather than ending the experience.

---

# 14. Journey Space — primary signature

The confirmed journey changes with time:

- preparing;
- station;
- onboard;
- arriving;
- completed.

Show:

- ticket;
- PNR;
- passenger status;
- coach/berth;
- simulated live position;
- delay;
- next station;
- platform confidence;
- route rail;
- freshness time;
- food;
- alerts;
- assistant/support;
- sharing.

Unknown platform example:

`Platform not confirmed yet`

not a fabricated platform number.

Ticket shell should remain available offline if practical for the POC.

---

# 15. Food

Food is linked to active journey context.

User can enter via:

- Journey Space;
- assistant.

Show:

- eligible upcoming stops;
- delivery windows;
- mocked outlets/items;
- delivery station;
- simulated payment;
- order timeline.

The assistant should be able to answer:

`Khana order kar sakta hoon?`

and return a native `See food options` action.

---

# 16. Cancellation / TDR / refund

Resolution uses one shared transaction model.

Support:

- full cancellation;
- partial passenger cancellation;
- modified ticket;
- TDR path where seeded;
- refund estimate;
- destination;
- timeline;
- escalation/support.

Shared structure:

`What happened → Current state → Ticket/money impact → Timeline → Next action`

Example rail grammar:

`Requested ━ Approved ━ Bank processing ━ Refunded`

---

# 17. Assistant

The assistant receives:

- locale;
- current route;
- active journey ID;
- sanitized user message;
- page-appropriate allowed tools.

Allowed read/navigation capabilities:

- search trains;
- explain railway term;
- retrieve simulated PNR;
- retrieve Journey Space state;
- retrieve food options;
- retrieve refund state;
- create typed navigation/UI intent.

Not allowed to directly perform high-consequence writes.

Examples:

`Mera train late hai kya?`

`RAC ka matlab?`

`Khana order kar sakta hoon?`

`Payment kat gaya ticket nahi bana.`

`Mera refund kahan hai?`

Responses should be concise and contextual.

Where useful, produce a native button/card/action rather than more chat.

---

# 18. Multilingual model

P0:

- English;
- Hindi;
- Hinglish-aware assistant/input.

Architecture must allow regional language expansion.

Do not rely on literal word-for-word translation.

Prioritize comprehension.

Example:

Railway: `RAC 8`

English:
`You can board. Your final berth may change.`

Hindi/Hinglish:
`Aap travel kar sakte hain. Full berth chart banne tak update ho sakti hai.`

Layouts must tolerate text expansion.

---

# 19. Visual system

## Design idea

**A calm modern railway operating surface.**

Brand expression must never obscure operational information.

## Default palette

| Role | Value |
|---|---|
| Deep Blue | `#173B7A` |
| Saffron | `#F59E0B` |
| Warm canvas | `#FFF9F1` |
| White | `#FFFFFF` |
| Ink | `#111111` |
| Secondary ink | `#444444` |
| Divider | `#D5D5D5` |
| Information surface | `#EAF3FF` |

Use separate semantic status colors.

## Typography

Inter Variable + Noto Sans Devanagari.

- strong 800–900 page/display headings;
- restrained display sizes inside operational flows;
- body 16px;
- UI 14–15px;
- tabular data.

## Components

- rail progress;
- train row;
- status + explanation;
- freshness indicator;
- date strip;
- class/quota switch;
- journey summary;
- ticket;
- transaction/recovery rail;
- assistant sheet;
- bottom nav;
- sticky primary mobile action.

## Motion

- 160–240ms controls;
- 280–400ms significant transitions;
- selected train may expand into booking context;
- live/reconciliation updates can occur without reload;
- reduced-motion support.

---

# 20. Deterministic mock scenarios

Required:

- `happy_path_confirmed`
- `tatkal_inventory_lost`
- `payment_failed_retry_success`
- `payment_unknown_reconciled_confirmed`
- `payment_unknown_refund_pending`
- `rac_to_confirmed`
- `fully_waitlisted_after_chart`
- `train_delayed_platform_unconfirmed`
- `partial_cancel_refund`
- `tdr_after_chart`

Provide hidden Demo Controls:

- select scenario;
- reset;
- advance journey phase;
- toggle delay;
- toggle platform confidence;
- force assistant fallback.

---

# 21. Technical architecture

Recommended POC:

- Next.js App Router;
- TypeScript strict;
- Tailwind CSS v4;
- Radix UI primitives where useful;
- React Hook Form + Zod;
- small persisted Zustand session store;
- next-intl-compatible localization structure;
- server-only AI route;
- browser storage for judge-local demo state;
- Vercel-compatible deployment.

Logical architecture:

```text
Browser / PWA
    ↓
Next.js UI + BFF route handlers
    ↓
Domain services + state machines
    ↓
Mock adapters / deterministic scenario repository
```

UI consumes domain contracts, not fixture JSON.

Production providers must be replaceable later.

---

# 22. Canonical domain areas

- identity;
- rail/stations/timetable;
- availability/fare;
- booking;
- payment;
- ticket;
- journey/live;
- food;
- cancellation/refund/TDR;
- support;
- assistant.

Money stored as integer paise.

Dates ISO 8601.

Display timezone Asia/Kolkata.

Demo IDs use `demo_` prefix.

---

# 23. P1 — believable, not necessarily deep

May be navigable:

- PNR enquiry;
- chart/vacancy;
- fare/schedule enquiry;
- wallet ledger;
- loyalty;
- hotels/buses/tourism;
- destination discovery;
- alerts/support;
- profile/preferences/history.

Do not sacrifice P0 polish for these.

---

# 24. Required responsive behavior

Test at minimum:

- 360×800;
- 390×844;
- 768×1024;
- 1440×1000.

Mobile comparison:

- swipeable date strip;
- vertical train rows;
- sticky primary action where needed.

Desktop comparison may use wider date/class/train fields.

---

# 25. Required quality states

Every P0 surface considers:

- loading;
- empty;
- success;
- stale;
- unavailable;
- validation error;
- system error;
- recovery.

Booking additionally:

- payment pending;
- payment unknown;
- inventory lost;
- duplicate attempt blocked;
- session expiring;
- reconciliation complete.

---

# 26. Acceptance gates

The build is ready only when:

- one-action demo entry works;
- complete booking works at 360px;
- comparison is understandable without presenter help;
- Tatkal readiness is understandable quickly;
- payment failure and unknown-state recovery work;
- Journey Space changes by scenario/time;
- assistant works with API disabled;
- food handoff works;
- partial cancellation/refund timeline works;
- no high-consequence action executes directly from assistant;
- keyboard smoke passes;
- no color-only statuses;
- public URL works in clean browser;
- demo reset restores deterministic state.

---

# 27. Winner priorities

If build time becomes constrained, protect these in order:

1. Train comparison.
2. Payment uncertainty recovery.
3. Journey Space.
4. Tatkal Ready.
5. Assistant → native UI.
6. Partial cancellation/refund timeline.
7. Context-aware Home.

Cut secondary Explore depth before cutting any of the above.
