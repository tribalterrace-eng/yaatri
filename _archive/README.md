# Bhartiya Rail — Two-Stage AI Build Pack

This folder is the **only documentation set required for the implementation session**.

Do not feed the old 10+ planning files to every coding agent. They contain useful source material, but repeated overlapping documents increase context cost and create contradictory interpretations.

## Build workflow

### Stage 1 — Claude Code: planning and repo preparation

Claude Code owns:

1. reading the product specification;
2. auditing the current repository;
3. resolving implementation details without changing product intent;
4. producing an executable `PLAN.md`;
5. defining domain contracts, routes, shared components, fixtures and state-machine boundaries;
6. identifying build risks;
7. preparing the repository so another coding agent can execute with minimal interpretation.

Claude should **not spend the first session polishing UI or attempting the entire application**.

Read in this order:

1. `AGENTS.md`
2. `MASTER_SPEC.md`
3. `CLAUDE_PLANNING.md`

Claude then creates or updates `PLAN.md` in the repository.

---

### Stage 2 — Antigravity: implementation

After Claude's plan is complete, Antigravity reads:

1. `AGENTS.md`
2. `MASTER_SPEC.md`
3. the final `PLAN.md`
4. `ANTIGRAVITY_BUILD.md`

Antigravity executes the plan in order.

The plan is frozen unless implementation reveals a genuine technical blocker. Product scope or visual direction must not be silently redesigned during implementation.

---

## Source of truth order

When information conflicts, follow this priority:

1. `MASTER_SPEC.md`
2. `AGENTS.md`
3. final Claude-generated `PLAN.md`
4. implementation code

Old PRD, design, architecture, IRCTC research, and conversation exports are **reference material only after this pack is created**.

## Product

**Bhartiya Rail — Indian Railway Reimagined**

Hackathon proof of concept.

Responsive mobile-first web/PWA with deterministic simulated railway data, a mock backend, and a contextual AI railway companion.

No real railway, Aadhaar, DigiLocker, payment, PNR, platform, or live-location integration is required.

## Definition of success

The application must feel like **one continuous passenger journey**, not a prettier collection of IRCTC pages.

The judge should be able to:

`Enter demo → Plan → Compare → Book → Recover from failure → Receive ticket → Travel → Ask AI → Order food → Cancel / track refund`

without needing an explanation from the presenter.
