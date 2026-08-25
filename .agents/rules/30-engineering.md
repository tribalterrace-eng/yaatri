---
name: engineering
description: Safe implementation boundaries.
---

# Engineering

Read the relevant surface brief before coding. The current repository is the baseline: extend or refactor the selected surface in place. Do not scaffold another app, duplicate routes, replace the shell, reset the design system, fork state machines, or rewrite unrelated screens. Reuse shared UI, rail, icon, shell, token and fixture modules. Do not add routes, APIs, dependencies or raw colours without approval. State machines own transitions; UI requests transitions. Preserve deterministic fixtures, entered data, existing tests, and SSR behavior. Keep changes inside the brief’s allowed files.
