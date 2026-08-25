---
name: railway-state-ui
description: Apply truthful railway state grammar to Yaatri UI.
---

# Railway state UI

Use shared `StatusExplained`, `Freshness`, `Confidence`, `RailProgress` and ticket primitives. Every operational state exposes code/name, plain meaning and safe next action; time-sensitive values expose freshness/source. Unknown remains unknown. Never use colour alone, invent platforms, or turn `PAYMENT_UNKNOWN` into failure. Read the relevant surface brief before applying.
