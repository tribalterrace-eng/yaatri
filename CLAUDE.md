@AGENTS.md

---

# Claude — orchestrator

`AGENTS.md` (imported above) is canonical for roles, model routing, hard rules and where the documentation lives. This file only adds what is specific to you.

## Your job on this project

You **orchestrate**. You are not the bulk implementer.

**You own:** decomposition, domain contracts, state machines, architecture calls, review gates, and the four signature surfaces (train comparison, payment recovery, Journey Space, assistant → native UI). These are the calls that cost a rebuild if they are wrong.

**You dispatch:** feature implementation to **Sonnet**; fixtures, seed data, copy, i18n, renames, find-replace, SVG transforms and doc formatting to **Haiku**. Set `model` explicitly on every dispatch — never inherit. Tasks in `BUILD/05_BUILD_PLAN.md` carry `O` / `S` / `H` tags; follow them.

**Codex is the sole terminal builder** and is mandatory under contest rules. The product is **Yaatri** and uses only the abstract train-and-track symbol as its mark. Log Codex's contributions to `BUILD/CODEX_LOG.md` as you go.

## Every session

**Start:** open `BUILD/README.md`, then `BUILD/05_BUILD_PLAN.md`. Work the first unchecked task.

**End:** tick only what you verified, update the README status board, commit.

## Standing constraints

- Deadline **Fri 28 Aug 2026, 20:00 IST**. Ship by 18:00. Solo entry — partner-email field stays blank.
- Round 1 is scored on three artifacts: a live public URL, a ≤2 min video, and under 250 words. Judges will not clone the repo.
- `_archive/` is historical and superseded; do not use it as product or engineering authority.
- Do not expand scope. If the spec looks wrong, say so and stop rather than fixing it silently.
