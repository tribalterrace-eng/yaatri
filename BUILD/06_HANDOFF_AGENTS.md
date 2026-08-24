# 06 — Agent Handoff

Operating rules for Codex, Antigravity, and every other agent that touches this repo.

---

## 1. The Codex constraint — read this before dispatching anything

The contest FAQ is unambiguous:

> **"Is Codex mandatory? Yes, for the prototype submitted to this hackathon. Codex should be meaningfully involved in the build. You may use other development tools and libraries, but your submission should explain how Codex contributed."**

This is a rule, not a preference. It changes the plan you may have had.

**How we satisfy it without giving up the second seat:**

| Agent | Owns | Rationale |
|---|---|---|
| **Codex** | `src/domain/**` · `src/app/api/**` · `src/mocks/**` · every ⭐ signature surface | The engine and the scored surfaces. Makes "Codex was meaningfully involved" unambiguously true, and gives you a concrete, honest answer in minute 2 of the video. |
| **Antigravity** | `src/components/ui/**` · `src/styles/**` · `src/i18n/**` · `tests/**` · fixtures | Real, separable, parallel work that never blocks the critical path. Explicitly permitted, and disclosed in the submission. |
| **Claude** | Orchestration, contracts, state machines, review gates | Decomposition and the calls that cost a rebuild if wrong. |

**Keep a running log.** Start `BUILD/CODEX_LOG.md` on Day 0 and append one line per Codex session — what it built. On Friday you need a truthful, specific sentence for the video and the summary. Reconstructing it from memory on submission day produces something vague, and vague reads as untrue.

**Disclose everything.** The 250-word summary names Codex, the OpenAI model, Antigravity, Claude, and any library beyond the standard stack. Disclosure costs nothing under *Honesty* and non-disclosure is a rule breach.

---

## 2. Model routing

Set the model explicitly on every dispatch. Do not inherit.

| Tier | Model | Work |
|---|---|---|
| **Orchestrator** | Highest available (Opus) | Decomposition, architecture, domain contracts, state machines, the four ⭐ signature surfaces, review gates, release decisions |
| **Builder** | **Sonnet** | All feature implementation — components, routes, screens, integrations |
| **Mechanical / writing** | **Haiku** | Fixtures, seed data, copy strings, i18n files, renames, find-replace, SVG transforms, manifests, doc formatting |

Every task in `05_BUILD_PLAN.md` is tagged `O` / `S` / `H`. Follow the tags.

**If a task is ambiguous between tiers, it is Sonnet.** Never silently promote mechanical work upward — the budget belongs to the surfaces the judges score.

---

## 3. Every agent, every session

**Paste this before any work:**

> Read `BUILD/01_BRIEF.md`, `BUILD/02_SPEC.md`, `BUILD/03_DESIGN.md`, `BUILD/04_ENGINEERING.md`, and this file. Then open `BUILD/05_BUILD_PLAN.md`, find the first unchecked task, and execute **only that task**. Do not redesign the product. Do not expand scope. Do not touch files outside your lane.

**Never** feed `WHOLE CONTEXT/_archive/` to an agent. It contains superseded palettes, a dead typeface, a different nav, and three incompatible state-machine definitions. It exists only so a human can trace where a decision came from.

**Per task, in order:**

1. Read the task and its dependencies.
2. Inspect what already exists — reuse before you build.
3. Build only the scoped change.
4. Run the task's Test line.
5. Fix regressions.
6. Tick the box **only if the test actually passed**.
7. Stop. Do not roll into the next task.

---

## 4. Rules that override an agent's instincts

### Product authority

Do not redesign the product while implementing it. The product is one continuous journey: Plan → Compare → Book → Pay → Ticket → Travel → Eat/Ask/Help → Resolve → History. It is not a collection of railway portals, and the assistant is not the shell.

If you believe the spec is wrong, **say so and stop.** Do not fix it silently.

### Hackathon boundary

**Simulate:** inventory, PNR, live position, platforms, identity, OTP, payments, wallet, refunds, food, service requests.

**Never build:** production railway integrations, real payments, real Aadhaar or DigiLocker, bank callbacks, admin consoles, national datasets, or any outbound request to a government domain.

**Never fabricate a production claim.**

### Mobile first

The core journey works at **360px**. Desktop enhances; it does not define the IA. Check 360 and 390 after every P0 surface, not on the last day.

### One primary action

One dominant next action per decision area. Never two filled CTAs competing.

### Status truthfulness

Every time-sensitive value carries state, source, updated-at and confidence where relevant.

- **Unknown stays unknown.**
- **Never invent a platform number.**
- **Never call `PAYMENT_UNKNOWN` a failure.**

### State machines own transitions

UI may *request* a transition. UI may **never** assign a status string. Transitions live in `src/domain/*/machine.ts` and reject invalid moves.

### Preserve entered data

Correct data survives login, OTP, retry, payment failure, payment unknown, inventory loss and session warnings. **Never clear a whole form because one field failed.**

### Idempotency

Booking, payment, cancellation, food order and service request all take an idempotency key. A retry never produces a second ticket, charge or cancellation.

### The assistant is not the application

It may explain, read simulated state, prefill, suggest, navigate, and emit typed intents. It may **not** execute a purchase, cancellation, TDR, boarding-point change, identity write or money movement. High-consequence requests open native confirmation UI. Search and comparison live in native UI, never in a chat transcript.

### Assistant fallback is not optional

The demo works with `OPENAI_API_KEY=""`. Enforced by a CI test, not by hand.

### Shared primitives only

Do not produce page-specific colours, arbitrary radii, one-off status widgets, locally invented domain types, a second `TrainRow`, or a chat-only version of a product feature. If a shared primitive is missing, build it at the shared layer.

### Accessibility as you go

Keyboard · visible focus · semantic controls · SR labels · live regions · 44×44 · **no colour-only status** · reduced motion · 200% zoom · Devanagari expansion.

### Compliance

No Ashoka Chakra. No Indian Railways logo lockup. No "IRCTC" used as our own service name. Independence disclaimer in the footer of every page. Every id `demo_`-prefixed. No real Aadhaar, PAN, passwords, OTPs, card numbers or health data — including in fixtures and placeholders.

---

## 5. For Antigravity specifically

You are the second seat. Your lane is real, and it is separable by design so you never block the critical path.

**Your files:**

```
src/components/ui/**      shared primitives
src/styles/**             tokens, typography, layout
src/i18n/**               en.json, hi.json
src/mocks/fixtures/**     stations, trains, timetables, food
tests/**                  unit and component tests
```

**Do not touch** `src/domain/**`, `src/app/api/**`, or any ⭐ signature surface. Those are Codex's, and parallel edits there produce merge pain you cannot afford on a four-day build.

**Your build priority, in order:**

1. **Tier A — must be exceptional.** The primitives that Compare, Recovery, Journey Space and the Assistant all depend on: `RailProgress`, `StatusExplained`, `TrainRow`, `Freshness`, `Confidence`, `Ticket`.
2. **Tier B — must work strongly.** Buttons, inputs, sheets, chips, skeletons, empty and error states, `ServiceRequestCard`, `FareBreakdown`, `PassengerRow`.
3. **Tier C — believable and shallow.** Account, history, secondary surfaces.

Never polish Tier C while Tier A is incomplete.

**Build `RailProgress` first, and build it right.** Five surfaces depend on it: booking steps, live route, payment reconciliation, refund progress, food and service delivery. If it is not generic enough to drive all five, rebuild it immediately rather than letting five variants appear.

**After every component, ask:** what does this look like loading, empty, stale, and broken? A component without those four states is not finished.

**After every P0 surface:** 360×800, 390×844, touch targets, sticky actions, wrapping, Hindi at +30%.

**Do not manufacture polish.** No glassmorphism, no decorative gradients, no shadow-heavy cards, no animation added to look finished. The organizers said plainly that visual design alone will not win, and a reviewer working through thousands of entries reads decoration as padding.

---

## 6. Definition of done

A task is complete only when all five are true:

1. Happy path works.
2. The required error and recovery path works.
3. It works at 360px.
4. Keyboard and accessibility smoke passes.
5. Deterministic reset reproduces it.

---

## 7. Release gate

Do not call the build complete until every line is true:

- [ ] All must-ship routes render
- [ ] All 12 scenarios reset and replay deterministically
- [ ] The full P0 flow works at 360px
- [ ] Zero console-breaking errors
- [ ] Every state transition works; no invalid transition is reachable from the UI
- [ ] Accessibility smoke passes
- [ ] Assistant fallback passes with the key removed
- [ ] No secrets in the client bundle — `grep -r "sk-" .next/` is empty
- [ ] Public URL loads in a clean incognito browser
- [ ] Zero dependency on any real IRCTC, payment or identity service
- [ ] Trust panel reachable from every screen
- [ ] Independence disclaimer on every page
- [ ] Judge path runs cleanly **twice** from a fresh reset

Then stop building. Spend what remains on the video, the 250 words, and rehearsal — not on scope.

---

## 8. Submission runbook — Friday 28 Aug

| Time (IST) | Action |
|---|---|
| 09:00 | E2E green, a11y pass, performance pass |
| 12:00 | **Feature freeze.** Branch cut. Nothing new. |
| 12:00–14:00 | Cold-browser verification ×2, security check, compliance checklist from `01_BRIEF.md §7` |
| 14:00–15:00 | Record the video to the storyboard. Hard-cut at 1:55. |
| 15:00–16:00 | Write the 250 words. **Count them.** |
| 16:00–17:00 | Upload video, verify the public link opens with no access request, rehearse the judge path once more |
| **17:00–18:00** | **Submit.** Exact registered email. Partner-email field blank — solo entry. |
| 18:00 | Done. Two hours of buffer before the form closes at 20:00. |

**The three artifacts, one last time:** a live public link · a ≤2 minute video · under 250 words. (Partner email is blank — solo.)

Nothing else is scored in Round 1. Not the repo, not the commit history, not the architecture — except insofar as you *show* them in minute two.
