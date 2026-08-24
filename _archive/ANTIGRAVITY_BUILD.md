# Antigravity — Implementation Assignment

## Mission

Execute the final Claude-generated `PLAN.md`.

Do not reopen product strategy unless a genuine blocker makes the plan impossible.

Read:

1. `AGENTS.md`
2. `MASTER_SPEC.md`
3. final `PLAN.md`
4. this file

---

# 1. Operating method

For each plan task:

1. read the task and dependencies;
2. inspect existing implementation;
3. build only the scoped change;
4. run the specified verification;
5. fix regressions;
6. update the checkbox immediately;
7. proceed.

Do not mark tasks complete without verification.

---

# 2. Preserve product coherence

Reuse shared primitives.

Do not produce:

- page-specific random colors;
- arbitrary card radii;
- one-off status widgets;
- locally invented booking types;
- duplicate train-row implementations;
- chat-only versions of product features.

If a reusable primitive is missing, build it at the shared layer.

---

# 3. Build priority

If time becomes constrained, prioritize:

### Tier A — must be exceptional

1. train comparison;
2. payment unknown/recovery;
3. Journey Space;
4. contextual assistant → native UI.

### Tier B — must work strongly

5. demo entry;
6. passenger/review/payment;
7. Tatkal Ready;
8. food;
9. partial cancellation/refund.

### Tier C — believable shallow implementation

10. Explore;
11. loyalty;
12. wallet detail;
13. secondary enquiry/help pages.

Never spend hours polishing Tier C while Tier A is incomplete.

---

# 4. Mobile review rule

After every major P0 surface:

- inspect 360×800;
- inspect 390×844;
- check touch targets;
- check sticky actions;
- check text wrapping;
- check Hindi expansion where content exists.

Do not wait until the final day to discover mobile problems.

---

# 5. Failure-state rule

For every external-like action ask:

- What if it fails?
- What if status is unknown?
- What is preserved?
- What does the passenger do next?

Recovery must feel intentional.

---

# 6. Assistant rule

The assistant must demonstrate contextual intelligence without replacing the interface.

Prepared questions should include:

- `RAC ka matlab kya hai?`
- `Mera train late hai kya?`
- `Khana order kar sakta hoon?`
- `Payment kat gaya ticket nahi bana.`
- `Mera refund kahan hai?`

For food/refund/search/navigation, render a typed action that moves into native UI.

The demo must still pass with the model/API disabled.

---

# 7. Visual polish rule

The last polish pass should focus on:

- hierarchy;
- spacing;
- density;
- typography;
- consistent rail grammar;
- information freshness;
- status comprehension;
- transition continuity.

Do not add decorative effects to manufacture polish.

No glassmorphism.

No random gradients.

No shadow-heavy SaaS cards.

---

# 8. Required final E2E

Before final deployment verify:

## Flow A — happy booking

Demo → Plan → Compare → Passenger → Review → Pay → Confirmation → Journey Space.

## Flow B — payment uncertainty

Payment → unknown → reconciliation → confirmed/refund-pending outcome.

## Flow C — Tatkal

Tatkal Ready → inventory lost → preserved data → comparison recovery.

## Flow D — journey + food

Journey Space → live delay/platform confidence → Ask → native food → mock order.

## Flow E — resolution

Trip → partial cancellation → modified ticket → refund timeline.

## Flow F — AI outage

Disable AI/model → prepared assistant interactions still work using deterministic fallback.

---

# 9. Final judge route

Prepare the default state for a 3–5 minute demonstration:

1. instant demo entry;
2. contextual Home;
3. Pune → Delhi search;
4. compare trains;
5. explain RAC/WL inline;
6. booking;
7. show payment uncertainty/recovery;
8. confirmation transforms into Journey Space;
9. delayed train + unconfirmed platform;
10. ask in Hinglish about food;
11. open native food UI;
12. show partial cancellation/refund;
13. ask `Mera refund kahan hai?`

The demo must be deterministic.

---

# 10. Release gate

Do not call the build complete until:

- all P0 routes render;
- required scenarios reset/replay;
- 360px flow works;
- no console-breaking errors;
- all main state transitions work;
- accessibility smoke passes;
- assistant fallback passes;
- no real secrets/client-side API keys;
- public URL loads in a clean browser;
- no dependency on real IRCTC/payment/Aadhaar services.

Then stop feature work and spend remaining time on demo polish, not scope expansion.
