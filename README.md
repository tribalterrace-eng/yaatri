# Yaatri

[![CI](https://github.com/tribalterrace-eng/yaatri/actions/workflows/ci.yml/badge.svg)](https://github.com/tribalterrace-eng/yaatri/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Yaatri is a mobile-first, plain-language journey companion prototype for Indian railway passengers** — especially first-time or low-confidence travellers, anxious waitlisted passengers, and people recovering from uncertain payments.

**Live demo:** https://yaatri-liart.vercel.app

> **Important:** Yaatri is an independent prototype. It is not affiliated with Indian Railways or IRCTC, and the product and operational data shown in the demo is simulated unless explicitly stated otherwise. It does not book real tickets or take real payments.

## Why Yaatri exists

Railway journeys break into disconnected moments: comparing trains, understanding a waitlist, recovering from an uncertain payment, finding a ticket offline, ordering onboard services, cancelling, and tracking a refund. At each moment, passengers are expected to understand railway jargon and status codes.

Yaatri treats the whole trip as one continuous **Journey Case**. Every state is presented with:

- its code or name,
- a plain-language explanation of what it means,
- the next safe action,
- and honest uncertainty when information is unknown.

Unknown information stays unknown. Yaatri never fabricates platform numbers, payment outcomes, availability, or confidence.

## Who it is for

- First-time and low-confidence travellers using small phones on patchy mobile networks
- Waitlisted passengers who need to understand what their status means and what to do next
- Passengers recovering from uncertain or interrupted payments
- Time-pressured Tatkal users
- Frequent travellers who need dense information without losing context

The interface is designed to work at 360px, with keyboard navigation, visible focus, semantic controls, screen-reader labels, 44×44 minimum touch targets, reduced-motion support, and status meaning that never depends on colour alone.

## What is in the prototype

- Train comparison and journey planning flows
- Waitlist and PNR-style status explanations in plain language
- Uncertain-payment recovery that preserves entered passenger data
- A Journey Space that carries facts, decisions, and next actions across the trip
- Offline-friendly ticket access
- Onboard food and services flows
- Cancellation and refund-tracking states
- A Hinglish-aware assistant that explains and navigates to native UI — it does not execute purchases, cancellations, or other high-consequence actions

All demo identifiers are synthetic and `demo_`-prefixed.

## Tech stack

- [Next.js](https://nextjs.org/) App Router
- [React](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Zustand](https://zustand.docs.pmnd.rs/) for state
- [Zod](https://zod.dev/) for validation
- [Vitest](https://vitest.dev/) and Testing Library for tests
- Deployed on [Vercel](https://vercel.com/)

## Run locally

Prerequisites: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Verify

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Project documentation

- [`PRODUCT.md`](PRODUCT.md) — users, purpose, positioning, and product principles
- [`DESIGN.md`](DESIGN.md) — the Rail Signal visual system
- [`BUILD/`](BUILD/) — product, design, and engineering specifications

## Contributing

Contributions are welcome. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request, and check the open issues for a place to start.

Please preserve Yaatri's core principles in any contribution:

1. Unknown stays unknown — never invent availability, platform numbers, or payment outcomes.
2. Correct passenger-entered data survives interruptions and failures.
3. Every state explains itself in plain language and offers a next safe action.
4. The assistant explains and navigates; it never executes high-consequence actions.
5. Nothing may imply affiliation with Indian Railways or IRCTC.

## Security

Please do not open a public issue for a security vulnerability. See [`SECURITY.md`](SECURITY.md) for how to report one privately.

## License

[MIT](LICENSE)
