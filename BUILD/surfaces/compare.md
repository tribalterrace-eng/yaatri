# Compare surface brief — Rail Signal

Job: make train choice legible. Hierarchy: route/date context → freshness → comparable TrainRows → one selected continuation.

Required: departure/arrival, duration, class/quota, availability meaning, fare and freshness; selected/unselected, loading, no-result and error states. Reuse `TrainRow`, `DateStrip`, `ClassQuotaSwitch`, status and confidence primitives. Never imply a berth/platform guarantee. Allowed files: `src/app/plan/results/**`, relevant shared compare components and tests.

Acceptance: `npm run typecheck && npm run lint && npm test && npm run build`; verify 360×800, 390×844 and desktop, keyboard/focus and Hindi expansion.
