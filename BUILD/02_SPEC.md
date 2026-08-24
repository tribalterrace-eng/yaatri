# 02 — Product Spec

What we build, screen by screen. Read `01_BRIEF.md` first.

---

## 1. Who this is for

One product, five people in the room. Design for the first, and let the last one go faster.

| Passenger | What breaks for them today | What we do differently |
|---|---|---|
| **First-time / low-confidence** | `RAC 8`, `GNWL`, `CK`, `TQ` mean nothing. They abandon or ask a relative. | Every code carries its meaning and its next action, inline. Never a glossary link. |
| **Anxious waitlister** | `WL 12` with no sense of odds, and the chart prepares 4h before departure with no warning. | Honest confidence with a stated basis, plus a pre-arranged Plan B. |
| **The person whose payment broke** | Money gone, no ticket, no state anywhere. So they pay again. | A named state, a transaction reference, an explicit *do not pay twice*, and a reconciliation timeline. |
| **Tatkal user at 10:00:00** | 90 seconds of panic, then inventory vanishes and the form clears. | Readiness before the window opens; on inventory loss, nothing is lost and quota never silently changes. |
| **Frequent traveller** | Wants density, gets a wizard. | Same surfaces, tighter. Codes stay visible. Never dumbed down. |

Also assumed throughout, not as a separate mode: 360px screens, patchy 3G, Hinglish input, one-handed use, 200% zoom, and screen readers.

---

## 2. Information architecture

**Mobile bottom nav — five destinations (D7):**

```
Home  ·  Plan  ·  Journey  ·  Services  ·  Account
```

- **Home** — answers "what matters to me right now?"
- **Plan** — search and comparison
- **Journey** — the active or upcoming trip. This is the Journey Space.
- **Services** — food, comfort, hygiene, assistance, safety. Context-bound to the active journey.
- **Account** — profile, saved passengers, history, refunds, grievances

**The assistant is not a nav destination.** It is a persistent contextual control that sits above the nav and carries the current route and journey ID with it.

**Desktop** adds a wider comparison field and a persistent assistant rail. It must not define the IA.

**Routes**

```
/                          landing + one-tap demo entry
/home                      contextual home
/plan                      search
/plan/results              comparison            ← signature 1
/train/[trainId]           detail + route + class/berth explainer
/tatkal                    Tatkal Ready
/book/[draftId]/passengers
/book/[draftId]/review
/book/[draftId]/pay
/book/[draftId]/recovery   payment state recovery ← signature 2
/journey                   trip list
/journey/[id]              Journey Space          ← signature 3
/journey/[id]/food
/journey/[id]/services
/journey/[id]/cancel
/journey/[id]/refund
/account
/trust                     what's real / what's mocked ← honesty criterion
/how-it-scales             architecture surface        ← end-to-end criterion
```

Hidden: `/__demo` — scenario controls. Reachable by a 3-tap on the footer logo. Never in nav.

---

## 3. The five signature moments

Everything else in this document is support for these.

### Signature 1 — Comparison you can read

**Route:** `/plan/results`

The surface a judge spends the longest on, so it has to survive scrutiny.

Every train row, at 360px, shows: number and name · departure · arrival · duration · selected class · quota · availability **with meaning** · fare · freshness · a way into detail.

**Status grammar — this is the product's core sentence pattern:**

```
CNF          Confirmed. You have a berth.
RAC 8        You can board. Your final berth may change.
WL 12        Not confirmed yet. Likely to confirm — see why.
GNWL 45      General waitlist. Unlikely on this date. See alternatives.
```

Code always first. Meaning always second. Next action always available. This exact pattern repeats for charting, payment, cancellation, refund and platform confidence — one grammar across the whole product.

**Controls that never reset the search:** swipeable date strip (mobile) · class switch · quota switch · nearby dates · Fastest / Best chance / Lowest fare / Overnight.

**Gate:** a first-time user at 360px can change date, class and quota and understand availability without restarting the search or asking anyone.

### Signature 2 — Payment uncertainty, handled

**Route:** `/book/[draftId]/recovery`

> Money may have left your account. Whether a ticket exists is not yet known.

This is the most emotionally loaded failure in Indian digital public services, and no one designs for it. We do.

The recovery screen shows, in this order:

1. **What happened** — plain sentence, no blame, no jargon
2. **Current state** — the actual machine state, named. `Checking with the bank` — never "Failed" while unknown.
3. **Transaction reference** — copyable, visible, permanent
4. **⚠ Do not pay again.** If a ticket was created, you will be charged twice. — a first-class element, not fine print
5. **What is preserved** — passengers, train, class, quota, fare, all named
6. **A reconciliation rail** that visibly advances in front of the judge:
   `Requested ━ Bank contacted ━ ● Reconciling ━ Outcome`
7. **One safe next action** — `Check status`, never a second Pay button

Outcomes are both real: `CONFIRMED` (ticket materialises) or `REFUND_PENDING` (money returns, with a timeline). Both must be reachable via demo controls.

**Non-negotiables:** `PAYMENT_UNKNOWN` is never rendered as failure. Retry is idempotent — the same key never produces a second ticket or a second charge. Nothing the user typed is ever cleared.

### Signature 3 — A ticket that works with no network

**Route:** `/journey/[id]`

Indian long-distance routes lose signal for hours. Every existing app shows a spinner or an error where your ticket should be. Ours does not.

The ticket shell — PNR, train, date, coach, berth, passenger names and statuses, boarding point — is cached by a service worker on first successful load and renders offline. Live data (position, delay, platform) degrades honestly:

```
Offline · Showing your ticket. Live status will update when you reconnect.
Last updated 14:32
```

**The demo moment:** turn on airplane mode on camera. The ticket stays. That is the strongest eight seconds available to us and it costs one service worker.

**The rest of Journey Space** changes with the journey phase — `PREPARING → AT_STATION → ONBOARD → ARRIVING → COMPLETED` — and shows simulated position, delay, next station, a route rail, freshness, food entry, alerts and assistant entry.

**Platform truthfulness.** When platform is unknown we say so:

```
Platform not confirmed yet
Usually announced 30–45 minutes before arrival.
```

When known, we state confidence: `Platform 2 · Usually correct for this train`. **We never invent a platform number.** This single restraint is a stronger trust signal than any animation.

### Signature 4 — Honest waitlist confidence

Appears in comparison, in review, and in Journey Space.

```
WL 12 — Likely to confirm
Based on this train's last 30 days at this quota. Not a guarantee.
                                        [ What happens at charting ]
```

Three levels only: **Likely · Uncertain · Unlikely.** Never a percentage — a fake precision is worse than no number. The basis is always stated. It is always labelled simulated.

**Chart preparation** is a designed moment, not an event that happens to you. Roughly four hours before departure:

```
Chart preparing · 3h 50m to go
We will tell you the outcome the moment it is known.
Your Plan B is ready either way.        [ See Plan B ]
```

**Plan B**, pre-arranged before the outcome is known: alternative trains on the same route and date, the refund you would receive automatically, and the cancellation deadline. Nobody does this. It is cheap — it reuses comparison — and it is the clearest possible demonstration of designing for the passenger rather than the transaction.

### Signature 5 — An assistant that opens the interface

Persistent control, above the nav.

It receives: locale · current route · active journey ID · sanitised message · the tools allowed on this page. It returns short answers **and typed UI intents** that land the user in real native surfaces.

**The five prepared questions** — these must work with the AI key removed:

| Ask | Answer | Native action |
|---|---|---|
| `RAC ka matlab kya hai?` | Aap board kar sakte hain. Chart banne tak berth badal sakti hai. | — |
| `Mera train late hai kya?` | 12951 is running 47 minutes late. Next stop Kota Jn, ETA 23:57. | `View live status` |
| `Khana order kar sakta hoon?` | Haan. Kota Jn tak order kar sakte hain — 41 minutes bache hain. | `See food options` → `/journey/[id]/food`, prefilled with train, coach, next eligible stop |
| `Payment kat gaya ticket nahi bana.` | Aapka paisa safe hai. Bank se confirm kar rahe hain. Dobara pay mat kijiye. | `Check payment status` → `/book/[draftId]/recovery` |
| `Mera refund kahan hai?` | ₹1,240 requested on 24 Aug. Bank processing. Expected by 29 Aug. | `See refund timeline` |

**The boundary.** The assistant may explain, read simulated state, prefill, suggest, and navigate. It may **not** execute a purchase, a cancellation, a TDR filing, a boarding-point change, an identity write or any money movement. Every high-consequence request opens native confirmation UI. Comparison and search live in native UI, never in a chat transcript.

**Low-consequence service requests are the one exception,** and only through a confirmation step:

> `Meri seat saaf karni hai` → *"Berth B3-42, coach B3. Raise a cleaning request?"* → **[ Raise request ]**

**Fallback is not a fallback tier.** Build the deterministic matcher on day one, not last. The judge's path cannot depend on a network call.

---

## 4. Screens

Only what ships. Each screen names its states.

### `/` Landing
One-tap **Continue as demo**. Visible mock credentials for the submission form. Independence disclaimer. A single sentence on what this is.
*States:* default.

### `/home` Home
Answers "what matters now?", in priority order: active problem → active journey → upcoming journey → plan something → recent searches.
*States:* no journey · upcoming · travel day · onboard · disruption · completed-with-open-refund.
Never open with a grid of service tiles.

### `/plan` Search
From · To · Date. Optional class and quota. Station autocomplete on name **and** code. Blocks identical From/To. Preserves the search across navigation, login, retry and failure. Recent searches.
*States:* empty · typing · no results · error.

### `/plan/results` Comparison
See Signature 1.
*States:* loading skeleton · results · stale ("Updated 2 min ago") · no trains · no availability in this class · error.

### `/train/[trainId]` Train detail
Full route with timings, class and quota matrix, berth schematic (uses the existing SVG pack), fare breakdown, availability with meaning.
*States:* loading · loaded · unavailable.

### `/tatkal` Tatkal Ready
A mode, not a filter. Opening time, countdown, and a readiness checklist: logged in · passengers saved · identity ready (simulated) · train and class chosen · payment ready. Plus the refund rule, plus a plain statement that inventory is never guaranteed.
On `tatkal_inventory_lost`: preserve every passenger detail, explain what happened, return to comparison. **Never silently switch Tatkal to General.**
*States:* before window · window open · inventory lost · booked.

### `/book/[draftId]/passengers`
Saved passengers, add/edit, berth preference, boarding point, contact. Field-level validation that never clears a correct field.
*States:* empty · selecting · adding · validation error · saved.

### `/book/[draftId]/review`
The last safe checkpoint. Journey · date · class · quota · boarding/deboarding · passengers · preferences · fare with fee breakdown · the cancellation rule that will apply · contact. **Every section has Edit.**
*States:* loading quote · ready · quote expired · unavailable.

### `/book/[draftId]/pay`
Simulated methods only. One primary action. Idempotency key issued here.
*States:* selecting · processing · success · failed · unknown · inventory lost · duplicate blocked.

### `/book/[draftId]/recovery`
See Signature 2.

### `/journey` Trips
Upcoming, active, completed. Open refunds surface here and do not disappear when the trip ends.

### `/journey/[id]` Journey Space
See Signature 3.

### `/journey/[id]/food`
Eligible upcoming stops with a live cutoff timer, simulated outlets, the 12 real food images, delivery station, simulated payment, order timeline on the same rail grammar.
*States:* no eligible stop · eligible · cutoff passed · ordered · delivered.

### `/journey/[id]/services`
One primitive, many services. Clean berth · water · linen/blanket · temperature · porter · wheelchair · elderly assistance · medical · security. Each is a `ServiceRequest` on the shared rail: `Requested ━ Assigned ━ On the way ━ Done`, with coach, berth, PNR and journey phase attached automatically.
*Build note:* this is one component and one state machine. It costs almost nothing and it demonstrates the product's central idea — services find the passenger, the passenger does not find services.

### `/journey/[id]/cancel`
Full or per-passenger cancellation. Shows the refund estimate and the rule before you confirm, not after. Partial cancellation produces a modified ticket where remaining passengers keep their status.

### `/journey/[id]/refund`
`Requested ━ Approved ━ Bank processing ━ Refunded`, with amount, destination account (masked), expected date, and an escalation path.

### `/account`
Profile, saved passengers, travel history, refunds, grievances, language toggle.

### `/trust` — What's real, what's mocked
**A first-class product surface, reachable from every screen.** Judged directly under *Honesty*.

A plain table: every domain (identity, availability, fare, payment, live position, platform, food, refund, assistant), what is simulated, why, and what a real implementation would connect to. Written for a human, not as a disclaimer.

### `/how-it-scales`
**One page. Judged directly under *End-to-end thinking*.**

The state machines. Idempotency and why double-charging is structurally impossible. The reconciliation model. Where the mock adapters would be swapped for real providers. What breaks at 2.3 crore passengers a day and what you would do about it. No admin console — just the thinking, made visible.

---

## 5. Deterministic scenarios

Every one must be selectable from `/__demo` and must reset cleanly. Nothing in the judge path may depend on randomness or wall-clock time.

| Scenario | Proves |
|---|---|
| `happy_path_confirmed` | The spine works |
| `payment_unknown_reconciled_confirmed` | Signature 2, good outcome |
| `payment_unknown_refund_pending` | Signature 2, money-back outcome |
| `payment_failed_retry_success` | Retry is idempotent |
| `tatkal_inventory_lost` | Nothing is lost, quota never changes silently |
| `train_delayed_platform_unconfirmed` | We say "unknown" instead of inventing |
| `rac_to_confirmed` | Status improves at charting |
| `wl_likely_confirmed_at_chart` | Signature 4, good outcome |
| `wl_unlikely_plan_b` | Signature 4, Plan B path |
| `partial_cancel_refund` | Per-passenger cancellation + refund timeline |
| `offline_ticket` | Signature 3 |
| `assistant_fallback` | AI key removed, prepared questions still work |

Demo controls: pick scenario · reset · advance journey phase · toggle delay · toggle platform confidence · force assistant fallback · force offline.

**Fixture scope:** four routes only — Pune ↔ Mumbai, Pune → Delhi, Delhi → Jaipur, Mumbai → Ahmedabad. Do not attempt national coverage.

---

## 6. Language and voice

**P0:** English + Hindi UI strings, and a Hinglish-aware assistant. Architecture must allow more languages; do not build them now.

**Translate meaning, not words.**

```
Railway:   RAC 8
English:   You can board. Your final berth may change.
Hindi:     Aap travel kar sakte hain. Chart banne tak berth badal sakti hai.
```

**Voice:** calm, clear, respectful, precise, human. Short sentences. Active voice. No exclamation marks in operational copy.

**Never:**
- A status without its meaning
- A problem without a next action
- A fabricated fact where the honest answer is "not known yet"
- Blame directed at the passenger
- The word "Failed" while a state is genuinely unknown

Layouts must tolerate Devanagari expansion — assume +30% and test it.

---

## 7. Quality states

Every P0 surface handles: loading · empty · success · **stale** · unavailable · validation error · system error · recovery.

Booking additionally handles: payment pending · payment unknown · inventory lost · duplicate blocked · session expiring · reconciliation complete.

Any surface showing time-sensitive data carries a freshness line: `Updated 14:32 · Simulated`.

---

## 8. Accessibility — not a phase, a build rule

Enforced as you build, not audited at the end.

Keyboard operable throughout · visible focus · semantic controls · screen-reader labels · async status announced via live regions · 44×44 minimum touch targets · **no colour-only status** (every status carries a shape or a word) · reduced-motion honoured · 200% zoom · Devanagari text expansion.

---

## 9. Cut list

Not built. Do not let an agent add them.

Explore / tourism · hotels · buses · loyalty · wallet ledger · multi-city · return journeys · deep TDR · standalone enquiry pages · chart/vacancy browser · admin console · real integrations of any kind · native mobile app.

**Simple Mode** (large type, plain Hindi, three actions) is a strong idea and explicitly *deferred to the 7 Sep resubmission* if we make the top 250. Do not attempt it before 28 Aug.
