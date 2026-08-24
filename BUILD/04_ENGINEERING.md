# 04 — Engineering

Architecture, contracts, state machines. Read `02_SPEC.md` first — this file says *how*, not *what*.

---

## 1. Stack (D8 — frozen)

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js, App Router** | Server routes and UI in one deploy. Fastest path to a live public URL. |
| Language | **TypeScript, strict** | Contracts are the whole defence against six agents inventing six booking types. |
| Styling | **Tailwind v4** + CSS custom properties for tokens | Tokens in CSS vars so `03_DESIGN.md` is the single source. |
| Forms | React Hook Form + **Zod** | Zod schemas double as the API contract. |
| State | **Zustand**, one small persisted slice | Demo session survives reload. Nothing more. |
| i18n | `next-intl`-compatible message files | English + Hindi now, more later. |
| Offline | Service worker (`next-pwa` or hand-rolled) | Signature 3. Non-negotiable. |
| AI | **OpenAI model, server route only** | D4. Key never reaches the client. |
| Deploy | **Vercel** | Public URL is a submission requirement. |
| Tests | Vitest + Playwright | State machines unit-tested; P0 journeys E2E. |

**No** database, microservices, event bus, auth provider, prerelease packages, or anything not on this list. Every dependency added is a dependency that can break at 17:00 on Friday.

---

## 2. Layers

```
Browser / PWA
      ↓
Next.js UI  ──────────  components read domain types, never fixtures
      ↓
BFF route handlers  ──  /app/api/*  · Zod-validated · idempotent
      ↓
Domain services  ──────  state machines live here, and only here
      ↓
Mock adapters  ────────  the only place a real provider would ever be swapped in
      ↓
Scenario repository  ──  immutable fixtures + deterministic scenario overlay
```

**Two rules that keep six parallel agents from destroying the codebase:**

1. **No component imports fixture JSON.** Ever. Components consume domain types returned by services.
2. **No component assigns a status string.** UI *requests* a transition; the domain function performs it or rejects it.

Violating either is the fastest way to end up with three incompatible `Booking` types by Wednesday.

---

## 3. Folder structure

```
src/
├── app/
│   ├── (marketing)/page.tsx          landing + demo entry
│   ├── home/
│   ├── plan/  plan/results/
│   ├── train/[trainId]/
│   ├── tatkal/
│   ├── book/[draftId]/{passengers,review,pay,recovery}/
│   ├── journey/  journey/[id]/{food,services,cancel,refund}/
│   ├── account/
│   ├── trust/                        what's real vs mocked
│   ├── how-it-scales/
│   ├── __demo/                       hidden scenario controls
│   └── api/
├── components/
│   ├── shell/ planning/ booking/ journey/ resolve/ assistant/ ui/ rail/
├── domain/
│   ├── identity/ rail/ booking/ payment/ ticket/ journey/
│   ├── food/ services/ resolve/ assistant/ shared/
├── mocks/
│   ├── fixtures/                     immutable — stations, trains, timetable, food
│   ├── scenarios/                    scenario definitions
│   └── repository/                   the deterministic engine
├── store/
├── i18n/  { en.json, hi.json }
├── lib/
└── styles/tokens.css
tests/  { unit, e2e }
```

---

## 4. Canonical contracts

Defined **before any screen**, in `src/domain/*/types.ts`. If a page needs a type that is not here, it goes here first.

```
DemoUser · IdentityReadiness · PassengerProfile
Station · Train · TrainStop · SearchSelection
Availability · ConfidenceLevel · FareQuote
BookingDraft · PaymentAttempt · Booking · Ticket
JourneySnapshot · JourneyPhase
FoodOption · FoodOrder · ServiceRequest
Cancellation · Refund
AssistantContext · AssistantResponse · NavigationIntent
ApiEnvelope<T> · ApiError
```

**Universal rules — enforce in review:**

| Rule | Why |
|---|---|
| Money is **integer paise** (`fareP: 254500`), formatted only at render | Floats and currency do not mix. `₹2,545.00` is a display concern. |
| Dates are **ISO 8601 strings** | `2026-08-25T16:55:00+05:30` |
| Display timezone is **Asia/Kolkata**, always | Never the browser's zone. A judge in another timezone must see IST. |
| Demo IDs prefixed `demo_` | Instantly obvious in the UI and in logs that nothing here is real |
| Every time-sensitive value carries `{ value, source: 'simulated', updatedAt, confidence? }` | This shape is what makes the freshness and confidence components possible everywhere |

That last one is the most important type in the product. Availability, position, delay, platform, refund state and waitlist confidence all use it. It is why the product can be honest by construction rather than by discipline.

---

## 5. State machines

Transitions live in `src/domain/*/machine.ts`. Pure functions. Invalid transitions throw. Unit-tested before any UI exists.

### Booking / payment

```
DRAFT → QUOTED → OTP_REQUIRED → PAYMENT_PENDING
                                      ├── PAYMENT_FAILED ──→ retry ──→ PAYMENT_PENDING
                                      ├── PAYMENT_UNKNOWN ──→ RECONCILING
                                      │                          ├──→ CONFIRMED
                                      │                          └──→ REFUND_PENDING
                                      ├── INVENTORY_LOST ──→ back to comparison, data intact
                                      └── CONFIRMED
```

**`PAYMENT_UNKNOWN` must never render as failure.** This is a product rule expressed in code: there is no transition from `PAYMENT_UNKNOWN` to any state labelled failed. It can only go to `RECONCILING`.

### Journey

```
UPCOMING → PREPARING → AT_STATION → ONBOARD → ARRIVING → COMPLETED
```

### Resolution

```
CANCEL_REQUESTED → CANCELLED | PARTIALLY_CANCELLED → MODIFIED_TICKET
REFUND_REQUESTED → REFUND_APPROVED → BANK_PROCESSING → REFUNDED
CHART_PENDING → CHART_PREPARED → { CONFIRMED | RAC | STILL_WAITLISTED }
```

### Service request — one machine for all of them

```
REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED
                    └→ CANCELLED
```

Food, cleaning, water, linen, porter, wheelchair, medical, security all use this. One machine, one card, eight services. This is the cheapest high-value decision in the build.

---

## 6. Idempotency — the end-to-end thinking criterion, in code

**The serverless constraint, stated plainly:** Vercel functions share no memory between invocations. Two taps of Pay can land on two different instances, so a `Map` in module scope is a store that works on localhost and silently fails in production — exactly where "do not pay twice" matters most. Nothing may depend on server-side memory surviving between requests.

**So idempotency is derivation, not caching.** Every mutating call carries an `Idempotency-Key`, and the result is a **pure function of the key**: the PNR, transaction id and outcome are computed deterministically from `(key, scenario, seed)`. A repeat key does not need a stored result to be found — it re-derives the *identical* result on any instance, every time.

Applies to: booking creation · payment attempt · cancellation · food order · service request.

```
POST /api/bookings/:id/payments
Idempotency-Key: demo_pay_a91f...
→ first call:   derives result from the key → PNR 2847356829
→ repeat call:  derives the same result from the same key → PNR 2847356829
→ any instance, any region, no shared store required
```

(`once()` in `envelope.ts` remains for in-process use — client-side stores and tests — but no API route may rely on it across requests.)

This is the mechanism that makes *"do not pay twice"* structurally true rather than a warning label. **Say this sentence in minute 2 of the video** — it is exactly what "does the solution address backend and process, not just the interface" is asking for. And it is a *stronger* claim than a stored-key design: duplicate suppression that needs no coordination at all.

---

## 7. API

Route handlers under `src/app/api`. Zod-validated in, `ApiEnvelope` out.

```
POST   /api/auth/demo                      one-tap entry
POST   /api/auth/otp/{request,verify}      simulated
GET    /api/stations?q=                    autocomplete, name + code
POST   /api/journeys/search
POST   /api/quotes
POST   /api/booking-drafts                 ⚿ idempotent
PATCH  /api/booking-drafts/:id
POST   /api/bookings/:id/payments          ⚿ idempotent
GET    /api/bookings/:id
POST   /api/bookings/:id/reconcile
GET    /api/pnrs/:pnr
GET    /api/journeys/:id/live
GET    /api/journeys/:id/food-options
POST   /api/food-orders                    ⚿ idempotent
POST   /api/service-requests               ⚿ idempotent
GET    /api/service-requests/:id
POST   /api/bookings/:id/cancel            ⚿ idempotent
GET    /api/refunds/:id
POST   /api/assistant                      server-only, holds the key
POST   /api/demo/{reset,scenario,advance}
```

Envelope:

```ts
type ApiEnvelope<T> =
  | { ok: true;  data: T; meta: { source: 'simulated'; updatedAt: string } }
  | { ok: false; error: { code: string; message: string; recoverable: boolean } }
```

`message` is user-facing plain language. `recoverable` drives whether the UI offers a retry or a different path — the error state stops being a dead end.

---

## 8. Scenario engine

**Immutable fixtures + a scenario overlay + client-held session state.** Fixtures never mutate. A scenario is a set of deterministic overrides applied on read. And because the server is stateless (§6), the demo session lives **in the browser** — a persisted Zustand slice — and rides along on each request.

```
fixtures (frozen, bundled with the server)  ─┐
                                             ├─→ pure function ─→ response
session state (browser: scenario id,        ─┘
  demo clock, booking progress — sent
  with each request)
```

The server becomes `f(fixtures, scenario, clock, key) → response` — no writes, no store, no instance affinity. This buys three things at once:

1. **Any host works.** Vercel today, Cloudflare tomorrow — nothing assumes shared memory.
2. **The offline ticket is nearly free.** The judge's journey state is already client-side; the service worker only has to cache the shell.
3. **Determinism is by construction.** Same scenario + same clock = byte-identical response, on any instance. The release gate's "two identical runs from reset" stops being a discipline and becomes a property.

`reset` clears the browser slice and nothing else — there is nothing server-side to clear.

**No `Math.random()`. No `Date.now()` in fixture logic.** The demo clock is a session value the demo controls can advance. If wall-clock time leaks into the scenario engine, the judge's second run will differ from the first — and the release gate requires two identical runs.

**Fixture scope:** four routes. Pune ↔ Mumbai · Pune → Delhi · Delhi → Jaipur · Mumbai → Ahmedabad. Roughly 12 trains, 20 stations. Do not model the Indian railway network.

Scenarios listed in `02_SPEC.md §5`. All twelve must be selectable and resettable from `/__demo`.

---

## 9. Assistant

### Server route

`POST /api/assistant` is the only place the OpenAI key exists. Set `OPENAI_API_KEY` and `OPENAI_MODEL` in Vercel env — **never** `NEXT_PUBLIC_*`. Pin the model via env and confirm the current model id on the OpenAI platform at build time rather than hardcoding one from memory.

**Request:** sanitised message · locale · current route · active journey id · allowed tool list for this page.

### Tools

| Allowed (read + navigate) | Forbidden (write) |
|---|---|
| explain railway term | make a payment |
| read search context | complete a purchase |
| search simulated trains | cancel a booking |
| read simulated PNR | file a TDR |
| read journey snapshot | change boarding point |
| read food options | move money |
| read refund state | write identity data |
| emit `NavigationIntent` | |

`NavigationIntent` is a typed object, never a raw URL from the model:

```ts
type NavigationIntent = {
  kind: 'food' | 'live' | 'recovery' | 'refund' | 'compare' | 'service';
  journeyId?: string;
  label: string;   // rendered as the button
  params?: Record<string, string>;
}
```

The client maps `kind` to a route. **The model never controls navigation directly** — it selects from a closed set. This is both a security property and the reason the assistant lands you in a *prefilled* native screen instead of a generic page.

### Fallback — build it on Day 3, not Day 4

A deterministic intent matcher over the five prepared questions plus Hinglish keyword variants (`late`, `der`, `khana`, `food`, `refund`, `paisa`, `RAC`, `waiting`, `payment`, `saaf`). Returns the same answer shape and the same typed action.

Set `OPENAI_API_KEY=""` and the whole judge path must still pass. **Playwright test `assistant-fallback.spec.ts` enforces this and runs in CI.** Not a manual check.

### Rendering safety

Model output renders as **plain text only**. No HTML, no markdown links, no `dangerouslySetInnerHTML`. Actions are typed intents rendered as native buttons.

---

## 10. Offline (Signature 3)

Service worker caches: the app shell · the active ticket payload · fonts · the icon sprite.

```
online  → live data + freshness timestamp
offline → cached ticket + "Offline · Showing your ticket.
                           Live status will update when you reconnect.
                           Last updated 14:32"
```

Live-only surfaces (position, delay, platform) show the offline notice instead of stale numbers presented as current. **Never show a cached delay as if it were live** — that is the same lie as inventing a platform number.

Verify in Chrome DevTools → Network → Offline, and again by actually toggling airplane mode on the device you film with.

---

## 11. Testing

| Level | Covers | When |
|---|---|---|
| **Unit** | Every state machine: valid transitions, invalid transitions throw, idempotency returns cached | Day 0 — before any UI |
| **Component** | `TrainRow` · `StatusExplained` · `RailProgress` · `Ticket` | With each component |
| **Integration** | API contracts, scenario determinism, reset | Day 0–1 |
| **E2E** | The six flows below | Day 3–4 |
| **A11y smoke** | Keyboard through the P0 path, focus visible, no colour-only status | Day 4 |

**Playwright flows — all must pass before submission:**

| | Flow |
|---|---|
| A | Demo → Plan → Compare → Passengers → Review → Pay → Ticket → Journey Space |
| B | Payment → `UNKNOWN` → reconcile → confirmed **and** refund-pending |
| C | Tatkal → inventory lost → data preserved → back to comparison |
| D | Journey Space → delay + unconfirmed platform → Ask → native food → order placed |
| E | Trip → partial cancel → modified ticket → refund timeline |
| F | **AI key removed** → all five prepared questions still work |

---

## 12. Performance

The judge may open this on a phone on mobile data. Treat that as the target, not the edge case.

- Hero images ≤ 200KB WebP, `loading="lazy"` below the fold
- Fonts self-hosted, `font-display: swap`, subset to Latin + Devanagari
- Icons as React components, not 25 network requests
- No client-side data fetching on first paint for the ticket
- Lighthouse mobile performance ≥ 80 before submission

---

## 13. Security

- `OPENAI_API_KEY` server-only. Verify: `grep -r "sk-" .next/` returns nothing before deploy.
- No real Aadhaar, PAN, passwords, OTPs, card numbers or health data anywhere — including in fixtures, placeholders and screenshots.
- Mock credentials visible on the landing screen and safe to publish.
- No outbound request to any government domain. Not one.
- Assistant input sanitised before it reaches the model; assistant output never rendered as HTML.
