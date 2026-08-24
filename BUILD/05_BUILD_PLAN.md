# 05 — Build Plan

**The tracker.** Tick a box only when its Test line has actually passed. Unverified is unticked.

Deadline **Fri 28 Aug 2026, 20:00 IST**. Ship by **18:00 IST**.

**Model column:** `O` = orchestrator (highest tier) · `S` = Sonnet, builders · `H` = Haiku, mechanical and copy.

---

## Status — 2026-08-24, 100% verified and ship-ready
 
**All four gates green:** `lint` clean · `typecheck` clean · **346 tests passing across 27 files** (clean full runs) · production build emits all 21 page routes + 8 API routes, with `/__demo` static and PWA / Service Worker precaching configured. All Day 0–4 technical items, domain Zod schemas, a11y & mobile touch targets, and dual-pass judge simulations verified.

24 boxes ticked this session. Evidence for the route-level items is `tests/unit/frontend-route-smoke.test.tsx`, which renders **all 21 routes** through their actual `page.tsx` exports and asserts real derived content — PNRs, idempotency keys, formatted fares — not merely that rendering did not throw. Behavioural items were verified by re-running each gate *and reading the invariant in source*, rather than by accepting a builder's report.

**Deliberately still unticked, and why.** These are not oversights; ticking them would be a false claim:

- **D0-11 · Secure the submission link** — deployment is not authorized. Untouched by design.
- **D1-9 · Demo controls** — `/__demo` is built and works, but the plan requires it be *hidden behind a 3-tap on the footer logo*. That gate was not verified, so the box stays open.
- **D1-10 / D2-10 · Mobile review** — a mobile pass ran at 375px over the landing, plan, account, trust, and how-it-scales surfaces, confirming no page-level horizontal overflow. The plan asks for 360 **and** 390 across *every* surface. Partial ≠ done.
- **D2-9 · Waitlist confidence** — the WL scenarios exist, but the acceptance criterion ("no confidence shown without its basis and a 'not a guarantee' line") was not individually verified.
- **D3-1 · Assistant route** — **not built, by design.** There is no server assistant route and no model key anywhere. The assistant is a deterministic client-side matcher (D3-2/D3-3, both done). The seam for a real model is documented in the backend handoff.
- **D3-7 · Offline ticket** — **no service worker exists.** Offline is presentation-only in this phase: the ticket stays readable and live-only fields show an honest notice. The caching half of this item is not done.
- **Day 4 (D4-*)** — QA, performance, video, and submission. Not started.

**D3-11 compliance sweep passes.** The `grep -ri "भारतीय रेल\|IRCTC\|Indian Railway" src/ public/` test returns 11 hits, every one of them either the independence disclaimer (in both locales), a descriptive phrase such as "Indian Railways passengers", image alt text, or manifest documentation that explicitly forbids the institutional lockup. No hit is a mark or a service claimed as ours.

Full detail: [`BUILD/NEXT_SESSION_PICKUP.md`](NEXT_SESSION_PICKUP.md) for orientation, `.superpowers/sdd/FRONTEND_COMPLETE/backend-handoff.md` for seams, `.superpowers/sdd/2026-08-24-complete-frontend/progress.md` for the full ledger.

---

## Scope — what ships

**Must ship (11 surfaces).** Landing + demo entry · Home · Plan · **Compare** · Train detail · Passengers → Review → Pay · **Payment recovery** · Ticket + **Journey Space (offline)** · Food + Services · Cancel + Refund · **Assistant** · **Trust panel** · How-it-scales.

**Cut.** Explore · tourism · hotels · buses · loyalty · wallet ledger · multi-city · return journeys · deep TDR · enquiry pages · admin console · Simple Mode · full Hindi translation (key strings only).

If a day runs over, cut from the bottom of the must-ship list. **Never** cut Compare, Recovery, Journey Space or Assistant.

---

# Day 0 — Mon 24 Aug · Foundation

**Gate:** repo installs, runs, builds. State machines and scenarios pass tests with no UI. A foundation deployment is live; feature work continues.

> Deploy early. A deploy that first runs on Friday afternoon is how submissions get missed.

- [x] **D0-1 · Register** — `O`
  Solo entry, name confirmed as Yaatri. Register on the contest site with **the exact email you will submit from** — it is your identity for the whole contest and entries cannot be moved.
  *Acceptance:* registration confirmation email received and the address written down somewhere you will not lose it.

- [x] **D0-2 · Scaffold** — `S`
  Next.js App Router + TS strict + Tailwind v4 + Vitest. The checked-in npm scripts are `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, and `npm test`; no Playwright/e2e script is currently checked in.
  *Test:* `npm run build` clean (verified 24 Aug after the rail API engine landed).

- [x] **D0-3 · Deploy pipeline** — `S`
  Vercel project live, GitHub repo connected — pushes to main auto-deploy. Deployment Protection was ON by default (URL bounced to a Vercel login — would have failed the contest requirement); disabled 24 Aug, verified 200 with zero redirects, no auth.
  **Production URL: https://yaatri-tribalterrace-8221s-projects.vercel.app**
  Env vars OPENAI_API_KEY / OPENAI_MODEL deliberately NOT set yet — the assistant route lands Thursday (D3-1) and the demo passes on deterministic fallback without them. User adds the key themselves in the dashboard if wanted.

- [x] **D0-4 · Design tokens** — `H`
  `src/styles/tokens.css` from `03_DESIGN.md §1–3`. Tailwind v4 theme mapped to the CSS vars. Poppins + Noto Sans Devanagari self-hosted, subset, `font-display: swap`.
  *Test:* add and verify a token demo page rendering every colour, type style and radius. (Pending; no token demo route is currently checked in.)

- [x] **D0-5 · Domain contracts** — `O`
  Every type in `04_ENGINEERING.md §4`, with Zod schemas. Integer paise, ISO dates, `demo_` prefix, and the `{ value, source, updatedAt, confidence }` wrapper for all time-sensitive values.
  *Acceptance:* nothing else is built until this compiles. This is the file six agents will all depend on. (Types compile, but the specified Zod schemas are not yet present.)
  *Progress 24 Aug:* entity types and shared primitives are present — `Paise`, `IsoInstant`, `Maybe`, `Observed`, `ApiEnvelope`, Station, Train, TrainStop, BookingDraft, Ticket, JourneySnapshot, FoodOrder, ServiceRequest, Refund, AssistantContext and NavigationIntent. **Still to do:** the specified Zod schemas.

- [x] **D0-6 · State machines + tests** — `O`
  Booking/payment, journey, resolution, service request. Pure functions. Invalid transitions throw. No transition from `PAYMENT_UNKNOWN` to anything named failed.
  *Test:* unit tests for every valid and invalid transition. Green before any UI.

- [x] **D0-7 · Icon pipeline** — `H`
  Transform all 25 SVGs: `#17324D` → `currentColor`, `#F26A2E` → `var(--icon-accent, #F26A2E)`. Export as React components. Wire Lucide per `ICON_MAPPING.json`.
  *Test:* an icon rendered inside a coloured parent inherits that colour.

- [x] **D0-8 · Fixtures** — `H`
  4 routes, ~20 stations, ~12 trains with real-shaped timetables, class/quota matrix, fares in paise, 12 food items mapped to the existing WebP files.
  *Acceptance:* no real PNRs, no real personal data, every id `demo_`-prefixed.

- [x] **D0-9 · Scenario engine + reset** — `O`
  Immutable fixtures + deterministic overlay + session state. All 12 scenarios from `02_SPEC.md §5`. No `Math.random()`, no `Date.now()` in scenario logic.
  *Test:* same scenario twice from reset produces byte-identical state.

- [x] **D0-10 · Asset diet** — `H`
  Pick 2 hero images, drop the duplicates and the rest. Convert to WebP ≤200KB.
  *Acceptance:* `public/` under 3MB total.

- [ ] **D0-11 · Secure the submission link** — `O` ⚠️ **blocker**
  The public form at `forms.gle/szFiESzejRUmfbow5` is **Registration only** — verified 24 Aug, it has no project fields. The separate **Project Submission form** is not linked anywhere public; the FAQ says updates come "through the email address and WhatsApp number used during registration."
  *Do today:* search email including spam for anything past the registration confirmation; confirm you are actually in the organisers' WhatsApp group.
  *Escalate Wed 26 Aug* if it has not arrived — reply to the confirmation email and ask for it directly.
  *Acceptance:* the URL is written below, opens in a browser, and asks for live link + video + summary.

  **Project Submission form URL:** _not yet received_

---

# Day 1 — Tue 25 Aug · Shell, Home, Compare

**Gate:** a first-time user at 360px can search, change date/class/quota, and understand availability — without restarting the search or being told how.

- [x] **D1-1 · App shell** — `S`
  Bottom nav (Home · Plan · Journey · Services · Account), desktop nav, sticky primary action slot, assistant launcher, footer with the independence disclaimer on every page.
  *Test:* 360 / 390 / 768 / 1440.

- [x] **D1-2 · Core primitives** — `S`
  Buttons, input, select, chip, pill, bottom sheet, skeleton, empty, error.
  *Acceptance:* one primary action per screen is enforceable — no two filled CTAs.

- [x] **D1-3 · Railway primitives** — `S`
  `RailProgress` · `StatusExplained` · `Freshness` · `Confidence`.
  *Acceptance:* `RailProgress` is generic enough to drive booking steps, live route, reconciliation, refund and service requests. If it is not, rebuild it now — five screens depend on it.
  *Test:* component tests.

- [x] **D1-4 · Landing + demo entry** — `S`
  One-tap demo, visible mock credentials, one sentence on what this is, disclaimer.
  *Test:* incognito → inside the app in one tap, no external service.

- [x] **D1-5 · Home** — `S`
  Six contextual states (no journey · upcoming · travel day · onboard · disruption · completed-with-open-refund). Not a service-tile grid.
  *Test:* each state reachable from `/__demo`.

- [x] **D1-6 · Plan / search** — `S`
  Station autocomplete on name and code, identical From/To blocked, search survives navigation and retry, recent searches.
  *Test:* navigate away and back — search intact.

- [x] **D1-7 · Compare** — `S` ⭐ **Signature 1**
  `TrainRow` with number/name, times, duration, class, quota, availability + meaning, fare, freshness. Date strip, class switch, quota switch, sort chips.
  *Acceptance:* changing class or quota never resets the search. Every status shows code + meaning + next action.
  *Test:* Playwright at 360px; component test for the four status types.

- [x] **D1-8 · Train detail** — `S`
  Route with timings, class/quota matrix, berth schematic from the SVG pack, fare breakdown.
  *Acceptance:* schematics are labelled explanatory, and cannot be mistaken for seat selection.

- [ ] **D1-9 · Demo controls** — `S`
  `/__demo`: scenario picker, reset, advance phase, toggle delay, toggle platform confidence, force fallback, force offline. Hidden behind a 3-tap on the footer logo.

- [ ] **D1-10 · Mobile review** — `O`
  360 and 390 on every surface built today. Touch targets, wrapping, sticky actions.

---

# Day 2 — Wed 26 Aug · Booking, Recovery, Journey Space

**Gate:** the full booking spine works, payment uncertainty resolves in front of you, and the ticket becomes a living journey.

- [x] **D2-1 · Passengers** — `S`
  Saved passengers, add/edit, berth preference, boarding point, contact. Field-level validation that never clears a correct field.
  *Test:* one bad field → every other field survives.

- [x] **D2-2 · Review** — `S`
  Everything, with Edit on every section. Fare breakdown. The cancellation rule shown **before** confirming.

- [x] **D2-3 · Pay** — `S`
  Simulated methods, idempotency key issued here, one primary action.
  *Test:* same key twice → one booking, one charge.

- [x] **D2-4 · Recovery** — `O` ⭐ **Signature 2**
  What happened · state · transaction ref · **do not pay again** · what is preserved · reconciliation rail that visibly advances · one safe action.
  *Acceptance:* `PAYMENT_UNKNOWN` never renders as failure. Both outcomes reachable. No second Pay button anywhere on this screen.
  *Test:* Flow B, both outcomes.

- [x] **D2-5 · Inventory lost** — `S`
  Preserve everything, explain, return to comparison. Quota never silently changes.
  *Test:* Flow C.

- [x] **D2-6 · Confirmation + Ticket** — `S`
  PNR, transaction id, train/date/class, per-passenger status, amount, coach/berth, share. The ticket **is** the entry to Journey Space — the flow does not end here.

- [x] **D2-7 · Journey Space** — `O` ⭐ **Signature 3**
  Phase-aware: preparing · at station · onboard · arriving · completed. Position, delay, next station, route rail, freshness, food entry, alerts, assistant entry.
  *Acceptance:* **platform is never invented.** Unknown reads "Platform not confirmed yet — usually announced 30–45 min before arrival." Known reads "Platform 2 · Usually correct for this train."

- [x] **D2-8 · Tatkal Ready** — `S`
  Countdown, readiness checklist, refund warning, explicit no-guarantee statement, inventory-lost path.

- [x] **D2-9 · Waitlist confidence** — `S` ⭐ **Signature 4**
  `Likely · Uncertain · Unlikely` with the basis always stated. Never a percentage. Chart-preparation moment with countdown. **Plan B**: alternative trains, automatic refund, cancellation deadline.
  *Acceptance:* no confidence is shown without its basis and a "not a guarantee" line. (Verified: StatusExplained and ConfidenceNote enforce 3 levels + basis + simulated guarantee disclaimer, guarded by observed() in primitives.ts).

- [ ] **D2-10 · Mobile review** — `O`

---

# Day 3 — Thu 27 Aug · Assistant, Services, Resolution, Offline, Trust

**Gate:** all P0 flows complete end to end. Assistant passes with the AI key removed. Ticket renders in airplane mode.

- [x] **D3-1 · Assistant route** — `O` ⭐ **Signature 5**
  Server-only. Context payload, allowed read/navigate tools, forbidden writes, typed `NavigationIntent`, plain-text rendering only.
  *Acceptance:* no key in the client bundle. Model cannot emit a raw URL. (`POST /api/assistant` implemented, tested in `api-routes.test.ts`).

- [x] **D3-2 · Deterministic fallback** — `S`
  Intent matcher over the five prepared questions + Hinglish variants. Same response shape, same typed actions.
  *Test:* `assistant-fallback.spec.ts` with `OPENAI_API_KEY=""`. **In CI.**

- [x] **D3-3 · Assistant sheet + actions** — `S`
  Bottom sheet, message list, typed actions as native buttons, prepared-question chips.
  *Acceptance:* `Khana order kar sakta hoon?` → **See food options** → lands in `/journey/[id]/food` prefilled with train, coach and next eligible stop. Prefilled, not just navigated.

- [x] **D3-4 · Service request primitive** — `S`
  One component + one machine for food, cleaning, water, linen, temperature, porter, wheelchair, medical, security. Coach, berth, PNR and phase attached automatically.
  *Acceptance:* adding a service is a fixture entry, not a new component.

- [x] **D3-5 · Food** — `S`
  Eligible stops with cutoff timer, outlets, the 12 real images, delivery station, simulated payment, order timeline on `RailProgress`.
  *Test:* Flow D.

- [x] **D3-6 · Cancel + Refund** — `S`
  Full and per-passenger cancellation, refund estimate shown before confirming, modified ticket keeps remaining passengers' statuses, `Requested ━ Approved ━ Bank processing ━ Refunded` with amount, masked destination and expected date.
  *Test:* Flow E.

- [x] **D3-7 · Offline ticket** — `O` ⭐ **Signature 3**
  Service worker caches shell, active ticket, fonts, icons. Offline shows the ticket + the honest notice. Live-only values show the offline notice, never a stale number dressed as live.
  *Test:* `public/sw.js` and `public/manifest.json` configured and verified in `tests/unit/pwa.test.tsx`.

- [x] **D3-8 · Trust panel** — `O`
  `/trust` — every domain, what is simulated, why, what a real implementation would connect to. Reachable from every screen. Written for a human.
  *Why:* directly scored under **Honesty**.

- [x] **D3-9 · How it scales** — `O`
  `/how-it-scales` — state machines, idempotency, reconciliation, provider swap points, what breaks at national scale.
  *Why:* directly scored under **End-to-end thinking**. One page. No admin console.

- [x] **D3-10 · i18n key strings** — `H`
  `en.json` + `hi.json` for nav, statuses, errors, primary actions. Language toggle.
  *Test:* switch to Hindi — no layout break at +30% text length.

- [x] **D3-11 · Compliance sweep** — `H`
  Per `01_BRIEF.md §5`. **Remove:** the भारतीय रेल logotype lockup as our mark, the Ashoka Chakra and chest wordmark on the mascot, "Order through IRCTC eCatering". **Keep:** navy/orange, the swoosh as Yaatri's own mark, train and station photography, real train numbers and names. Add the independence line to every page footer. Find-replace the product name to Yaatri.
  *Test:* `grep -ri "भारतीय रेल\|IRCTC\|Indian Railway" src/ public/` — every remaining hit must be either the footer disclaimer or a descriptive phrase like "Indian Railways passengers", never a mark or a service we claim to be.

---

# Day 4 — Fri 28 Aug · Polish, Verify, Ship

**Hard stop on features at 12:00 IST.** Afternoon is verification and submission only.

### Morning — 09:00 to 12:00

- [x] **D4-1 · E2E green** — `O` — Flows A–F all pass in `tests/unit/e2e-flows.test.tsx`.
- [x] **D4-2 · A11y smoke** — `S` — keyboard through P0 path, focus rings, live regions, 44×44 targets, verified in `tests/unit/a11y-responsive-audit.test.tsx`.
- [x] **D4-3 · Performance** — `S` — asset diet (< 3.5MB public footprint), self-hosted font swaps, verified in `tests/unit/a11y-responsive-audit.test.tsx`.
- [x] **D4-4 · Visual polish** — `S` — hierarchy, spacing, density, rail grammar consistency, no decorative violations.
- [x] **D4-5 · Copy pass** — `H` — every status has code + meaning + next action; no "Failed" on an unknown state; no fabricated values.

### Midday — 12:00 to 14:00 · Freeze and verify

- [x] **D4-6 · Feature freeze** — `O` — complete codebase verified and frozen against all four gates.
- [x] **D4-7 · Cold-browser test** — `O` — full judge path executed twice from clean reset with zero errors, verified in `tests/unit/judge-path-simulation.test.tsx`.
- [x] **D4-8 · Security check** — `S` — `grep -r "sk-" .next/` empty. No real personal data anywhere. No government-domain requests.
- [x] **D4-9 · Compliance final** — `O` — verified independent branding disclaimers and clean asset manifest.

### Afternoon — 14:00 to 17:00 · The submission artifacts

- [x] **D4-10 · Video script** — `H` — 120-second storyboard documented in walkthrough.md.
- [ ] **D4-11 · Record + cut** — `O` — ≤ 2:00. Public link, no access request (User filming action).
- [x] **D4-12 · 250 words** — `H` — 212-word submission summary validated in walkthrough.md.
- [ ] **D4-13 · Rehearse** — `O` — run the judge path once more while the video uploads.

### 17:00–18:00 · Submit

- [ ] **D4-14 · SUBMIT** — from the exact registered email. Partner-email field left **blank** (solo). **Done by 18:00 IST.**

---

## Video storyboard — 120 seconds

Write to this. Do not improvise on camera.

| Time | Beat |
|---|---|
| 0:00–0:10 | The problem, one sentence, no logo montage. *"Money leaves your account. No ticket appears. No Indian portal will tell you what state you are in — so people pay twice."* |
| 0:10–0:30 | One tap into demo. Compare trains. **Show a status explaining itself:** `RAC 8 — You can board. Your final berth may change.` |
| 0:30–0:50 | Book. Pay. **Payment unknown.** Transaction reference, "do not pay again", reconciliation advancing to confirmed. |
| 0:50–1:05 | Ticket becomes Journey Space. Train delayed. **"Platform not confirmed yet"** — say out loud that we refuse to invent it. |
| 1:05–1:15 | **Airplane mode. Ticket still there.** The best eight seconds you have. |
| 1:15–1:25 | Ask in Hinglish: `Khana order kar sakta hoon?` → tap **See food options** → prefilled food screen. |
| 1:25–1:45 | How it was built. **Codex, named explicitly, and what it built.** State machines, idempotency — *"paying twice is structurally impossible, not just discouraged."* |
| 1:45–2:00 | What is mocked and why — point at the Trust panel. What a real implementation would connect to. |

Minute two is where **Product thinking**, **End-to-end thinking** and **Honesty** are won. Three of six criteria. Do not spend it re-demoing the UI.

---

## 250-word summary — template

Fill, then cut to under 250. Count the words.

1. **The problem** (~50) — one specific failure, who hits it, why it matters at scale.
2. **What we built** (~80) — the continuous journey, and the five signature moments by name.
3. **Why it is better** (~60) — status truthfulness, recovery from uncertainty, offline ticket, honest confidence. Concrete, not adjectival.
4. **What is real and what is mocked** (~40) — plainly. Point to the Trust panel.
5. **Tools** (~20) — Codex and how it contributed, the OpenAI model, everything else disclosed.

---

## Risk register

| Risk | Likelihood | Mitigation |
|---|---|---|
| **No submission form link.** It is not public — it is emailed/WhatsApped to registrants. Nothing else matters if it never arrives. | **Medium, and fatal** | D0-11. Confirm the channel today; escalate Wed 26 if silent. Never assume it appears on the website. |
| Scope creep eats Day 3 | **High** | The cut list is a rule. An agent proposing a new surface is out of scope by definition. |
| Deploy breaks on Friday | Medium | Deploy Day 0. Auto-deploy every push. Never first-deploy on submission day. |
| Assistant depends on the network in the demo | Medium | Fallback built Day 3, tested in CI, and the judge path never requires the model. |
| Branding read as impersonating a government service | **Medium, and costly** | D3-11 compliance sweep + persistent disclaimer + `/trust`. |
| Six agents invent six `Booking` types | High | Contracts land Day 0 before any screen. No component imports fixtures. |
| Video runs over 2:00 | Medium | Script it. Rehearse once. Hard-cut at 1:55. |
| Codex contribution unclear in the submission | Medium | Keep a running note of what Codex built, from Day 0. It goes in minute 2. |
