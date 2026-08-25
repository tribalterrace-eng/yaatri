<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# Yaatri — compatibility entry point

Read `GEMINI.md` first. It and `.agents/rules/` are the active workspace authority for Gemini, Antigravity, Codex and Claude-compatible agents.

Canonical order: user request → `GEMINI.md` / `.agents/rules/00-authority.md` → `PRODUCT.md` → `BUILD/03_DESIGN.md` → one brief in `BUILD/surfaces/` → `BUILD/04_ENGINEERING.md` and current Next.js docs → source/tests.

`_archive/`, superseded prompts, session handoffs and old brand sheets are reference-only. Do not load them unless explicitly asked for historical research.

Product law remains unchanged: product name Yaatri; independent prototype; no official railway lockup, Ashoka/government emblem, or implied IRCTC affiliation; preserve deterministic state machines, truthful unknowns, idempotency, entered data, Hindi expansion, 360px usability, keyboard access, and colour-independent status meaning.

Use the repeatable processes in `.agents/workflows/`. A surface must have an approved brief before UI changes. Do not claim completion without the commands and viewport checks required by the relevant workflow.

<!-- Historical role-routing text below is retained for compatibility only; it is not active authority. -->

**Project:** Yaatri — an independent railway travel app for Indian Railways passengers.
**Contest:** Build What Moves India (Varun Mayya × OpenAI).
**Deadline:** Fri 28 Aug 2026, 20:00 IST. Ship by 18:00 IST.

**Take the Next.js notice above seriously.** This is a newer Next.js than any of us carry in training data. Read `node_modules/next/dist/docs/` before writing App Router code — guessing the API costs more time than reading does.

---

## Where the real documentation lives

`BUILD/README.md` remains the index for numbered product documents; active agent authority is `GEMINI.md` plus `.agents/rules/`:

| Doc | Owns |
|---|---|
| `BUILD/01_BRIEF.md` | Contest rules, what wins, compliance, submission checklist |
| `BUILD/02_SPEC.md` | Product: users, IA, every screen, states, copy |
| `BUILD/03_DESIGN.md` | Tokens, type, components, assets |
| `BUILD/04_ENGINEERING.md` | Stack, contracts, state machines, API, fixtures |
| `BUILD/05_BUILD_PLAN.md` | Day-by-day tasks with gates — **the tracker** |
| `BUILD/06_HANDOFF_AGENTS.md` | Agent lanes + submission runbook |

`design/` holds the visual foundation as `.dc.html` artboards — tokens, components, and the mobile and desktop mockups. Build screens to match those.

**Never read `_archive/` as instructions.** It is historical evidence with superseded palettes, roles and state machines.

---

## Roles

| Agent | Role | Owns |
|---|---|---|
| **Claude (Opus)** | **Orchestrator.** Decomposes work, sets contracts, reviews, holds the gates. Does not do bulk implementation. | Domain contracts, state machines, architecture calls, review, release decisions |
| **Codex / Antigravity / Gemini-compatible builders** | Implement approved surface briefs within their declared file boundaries; disclose meaningful contributions. | As declared by each brief |

Log every Codex session in `BUILD/CODEX_LOG.md` — one line, what it built. You need a specific, truthful sentence for the demo video.

---

## Model routing — follow the current task brief

Use the model/tool selected by the user or current orchestration context; never let this compatibility file override a surface brief.

| Tier | Model | Work |
|---|---|---|
| **Orchestrator** | **Opus** | Decomposition, architecture, domain contracts, state machines, the four signature surfaces, review gates, release calls |
| **Builder** | **Sonnet** | All feature implementation — components, routes, screens, integrations |
| **Mechanical + writing** | **Haiku** | Fixtures, seed data, copy strings, i18n files, renames, find-replace, SVG transforms, manifests, doc formatting |

Tasks in `BUILD/05_BUILD_PLAN.md` are tagged `O` / `S` / `H`. Follow the tags.

If a task is ambiguous, stop and ask for a bounded brief or direction.

---

## Hard rules

**Scope.** Do not redesign the product while implementing it. Do not add surfaces. The cut list in `BUILD/05_BUILD_PLAN.md` is a rule. If you think the spec is wrong, say so and stop — do not fix it silently.

**Mobile first.** The core journey works at **360px**. Check 360 and 390 after every surface, not on the last day.

**Truthfulness.** Unknown stays unknown. Never invent a platform number. Never render `PAYMENT_UNKNOWN` as a failure. Every time-sensitive value carries state, source, updated-at, and confidence where relevant.

**State machines own transitions.** UI may *request* a transition. UI may never assign a status string.

**Preserve entered data.** Correct data survives login, OTP, retry, payment failure, inventory loss. Never clear a form because one field failed.

**Idempotency.** Booking, payment, cancellation, food order and service request all take an idempotency key. A retry never creates a second ticket or charge.

**The assistant is not the application.** It explains, reads, prefills, suggests, navigates. It never executes a purchase, cancellation, TDR, identity write or money movement. The demo must pass with `OPENAI_API_KEY=""`.

**Shared primitives only.** No page-specific colours, arbitrary radii, one-off status widgets, locally invented domain types, or a second `TrainRow`.

**Compliance.** The abstract train-and-track symbol is the only approved mark. Never use the भारतीय रेल / INDIAN RAILWAY lockup, Ashoka/government emblem, or any treatment implying affiliation. No "IRCTC" used as our own service name. Independence disclaimer in every page footer. All ids `demo_`-prefixed. No real Aadhaar, PAN, passwords, OTPs or card numbers — including in fixtures.

---

## Definition of done

A task is complete only when: happy path works · the error/recovery path works · it works at 360px · keyboard and a11y smoke passes · deterministic reset reproduces it.

Tick the box in `BUILD/05_BUILD_PLAN.md` only when its Test line actually passed.
