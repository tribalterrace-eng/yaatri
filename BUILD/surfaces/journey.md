# Journey surface brief — Rail Signal

Job: provide one truthful trip space from ticket through service and recovery. Hierarchy: ticket/PNR → route rail and next event → freshness/confidence → food/services/assistant actions.

Required: upcoming/active/completed, delay, platform unknown, offline-readable ticket, open refund, food eligibility/cart, service request, loading/empty/stale/error. Use `RailProgress`, ticket, service and status primitives; no fabricated live values. Allowed files: `src/app/journey/**`, `src/app/services/**`, journey components and tests.

Acceptance: `npm run typecheck && npm run lint && npm test && npm run build`; verify 360×800, 390×844 and desktop, offline notice, keyboard/focus, 44px targets and Hindi expansion.
