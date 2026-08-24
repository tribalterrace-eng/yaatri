# Yaatri — Build Control Room

**One index. Six documents. Read this file first, every session.**

---

## The situation, in one line

Active repo (foundation and shared primitives are present), 4 days to a hard deadline, one hackathon submission.

| | |
|---|---|
| **Contest** | Build What Moves India — Varun Mayya × OpenAI |
| **Round 1 deadline** | **Fri 28 Aug 2026, 20:00 IST** — no grace period |
| **Ship-by (self-imposed)** | **Fri 28 Aug, 18:00 IST** — 2 hour buffer |
| **Snapshot** | Mon 24 Aug 2026 |
| **Code written so far** | Foundation, domain contracts, fixtures, scenarios, shell, shared primitives and the deterministic rail API engine; judged screens remain in progress |
| **Team** | Solo |

---

## The six documents

Read in this order. Nothing else is authoritative.

| # | Document | Owns | Read it when |
|---|---|---|---|
| 1 | [`01_BRIEF.md`](01_BRIEF.md) | Contest rules, what wins, compliance, submission checklist | Once, fully. Again on submission day. |
| 2 | [`02_SPEC.md`](02_SPEC.md) | Product: users, IA, every P0 screen, states, copy, scenarios | Before building any screen |
| 3 | [`03_DESIGN.md`](03_DESIGN.md) | Tokens, type, components, asset index, motion, a11y | Before writing any CSS or component |
| 4 | [`04_ENGINEERING.md`](04_ENGINEERING.md) | Stack, folders, domain contracts, state machines, API, fixtures | Before writing any logic |
| 5 | [`05_BUILD_PLAN.md`](05_BUILD_PLAN.md) | Day-by-day task list with gates. **The tracker.** | Every session, start and end |
| 6 | [`06_HANDOFF_AGENTS.md`](06_HANDOFF_AGENTS.md) | Codex operating rules + submission runbook | Before dispatching any agent |
| 7 | [`SUBMISSION_ASSETS.md`](SUBMISSION_ASSETS.md) | Video storyboard and 250-word submission text | Before submission, to verify copy and attribution |
| 8 | [`../docs/backend-handoff.md`](../docs/backend-handoff.md) | Frontend→backend seam contracts and integration points | When integrating with a live backend |

**Conflict resolution order:** `01_BRIEF` → `02_SPEC` → `03_DESIGN` → `04_ENGINEERING` → `05_BUILD_PLAN` → code.

Everything in `_archive/` is superseded source material. Do not use it as an agent requirement source; it exists so a human can trace where a decision came from, nothing more.

---

## Frozen decisions

Changing any of these costs a rebuild. They are closed unless a rule forces them open.

| ID | Decision | Value | Why |
|---|---|---|---|
| D1 | Product name | **Yaatri** — *an independent railway travel app for Indian Railways passengers* | **Approved 24 Aug.** Use only the abstract train-and-track symbol as the independent mark. Never use the भारतीय रेल / INDIAN RAILWAY lockup, Ashoka/government emblem, or language implying affiliation. See 01_BRIEF §5. |
| D2 | Primary build agent | **Codex** | Codex is **mandatory** per contest FAQ. Not a preference. |
| D3 | Build process | **Codex is the sole terminal builder**; Claude orchestrates | Required by the contest; any additional tools are disclosed in the submission. See 06. |
| D4 | Runtime AI | **OpenAI model, server-side only**, with deterministic fallback | Reinforces "powered by an OpenAI model". Demo must survive an API outage. |
| D5 | Palette | Railway Navy `#17324D` / Action Blue `#2F6BFF` / Signal Orange `#F26A2E` / Warm Canvas `#F6F4EE` | Matches the built asset packs (icons, berth SVGs, food images). The old `#173B7A / #F59E0B` palette in the archived MASTER_SPEC is **dead** — using it would orphan every asset already produced. |
| D6 | Typeface | **Poppins** (Latin) + **Noto Sans Devanagari** | Matches the design-system sheet already produced. The archived "Inter Variable" line is dead. |
| D7 | Mobile nav | Home · Plan · Journey · Services · Account | Reconciles the archived spec (Home/Plan/Trips/Explore/Account) with the Codex screen sheet (Home/Book/Journey/Services/Profile). `Services` earns its slot; `Explore` is cut. |
| D8 | Stack | Next.js App Router · TS strict · Tailwind v4 · Zustand · Zod · Vercel | Fastest path to a live public URL, which is a submission requirement. |
| D9 | Scope | 11 must-ship surfaces. Everything else cut. | See 05_BUILD_PLAN §Scope. 4 days. |
| D10 | Team | **Solo** | Confirmed 24 Aug. Partner-email field on the submission form stays **blank**. No second registration needed. |

**No open decisions.** Start at Day 0.

Solo changes one thing about how to run this: there is no second pair of hands, so the model routing in D-tags is not an optimisation, it is the plan. Mechanical work goes to Haiku so your attention stays on the four surfaces that get scored.

---

## Status board

Update this at every session wrap. Detail lives in `05_BUILD_PLAN.md`.

| Day | Date | Gate | Status |
|---|---|---|---|
| 0 | Mon 24 Aug | Foundation, contracts, state machines, fixtures, scenarios and the rail API engine are present; feature work continues. | ✅ 212 tests pass · lint/typecheck/build clean · live URL public |
| 1 | Tue 25 Aug | Shell + Home + Plan + **Compare** work at 360px. | ☐ |
| 2 | Wed 26 Aug | Passengers → Review → Pay → **Recovery** → Ticket → **Journey Space**. | ☐ |
| 3 | Thu 27 Aug | **Assistant** + Services/Food + Cancel/Refund + **Offline ticket** + **Trust panel**. | ☐ |
| 4 | Fri 28 Aug | Polish, a11y pass, **video recorded**, **250 words written**, **SUBMITTED by 18:00 IST**. | ☐ |

---

## Session ritual

**Start of every session — paste this to the agent:**

> Read `BUILD/01_BRIEF.md`, `BUILD/02_SPEC.md`, `BUILD/03_DESIGN.md`, `BUILD/04_ENGINEERING.md`, `BUILD/06_HANDOFF_AGENTS.md`. Then open `BUILD/05_BUILD_PLAN.md`, find the first unchecked task, and execute only that task. Do not redesign the product. Do not expand scope.

**End of every session:**

1. Tick the boxes you actually verified in `05_BUILD_PLAN.md`. Unverified is unticked.
2. Update the status board above.
3. Append anything that changed a frozen decision to the Frozen Decisions table.
4. Commit.

---

## The four things that must never slip

If a day runs short, protect these in order. Everything else is negotiable.

1. **Train comparison** — the surface the judge spends the most time on.
2. **Payment uncertainty recovery** — the emotional core, and the thing no other entry will build.
3. **Journey Space + offline ticket** — the signature, and the on-stage money shot.
4. **Assistant → native UI handoff** — proof the AI supports the product, rather than wrapping it in a chatbot.

---

## Assets already built (do not re-generate)

Live in `../assets/`. Inventory and usage rules in `03_DESIGN.md §7`.

- 25 custom railway SVG icons (`Indian_Railway_Custom_Icon_Pack/`)
- 6 class/berth schematic SVGs (`Indian_Railway_Train_Class_Berth_SVG_Pack/`)
- 12 food photos, 800×400 WebP (`Indian_Railway_Food_Assets_12_WebP/`)
- Design-system sheet, iconography sheet, 10-screen UI concept sheet
- Hero photography (several near-duplicates — pick 2, ignore the rest)
- Approved mark — abstract train-and-track symbol only; never use the भारतीय रेल / INDIAN RAILWAY lockup or government emblem
- Assistant mascot sheet — **sanitize before use: remove the Ashoka/government emblem and institutional chest wording**
- Logo lockup sheet — **do not ship as-is.** See D1.
