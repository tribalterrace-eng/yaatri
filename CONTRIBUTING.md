# Contributing to Yaatri

Thanks for your interest in Yaatri — a plain-language journey companion prototype for Indian railway passengers. Contributions of all sizes are welcome: bug reports, documentation, accessibility fixes, tests, and features.

## Before you start

- Yaatri is an **independent prototype**. It is not affiliated with Indian Railways or IRCTC, and demo data is simulated. Contributions must never imply official affiliation.
- Read [`PRODUCT.md`](PRODUCT.md) for the product principles and [`DESIGN.md`](DESIGN.md) for the visual system.
- For anything larger than a small fix, please open an issue first so we can agree on the approach before you invest time in code.

## Core principles (please preserve these)

1. **Unknown stays unknown.** Never fabricate platform numbers, availability, payment outcomes, or confidence.
2. **Entered data survives failure.** Correct passenger information must persist across navigation, retries, and payment uncertainty.
3. **Every state explains itself.** Show the state, its plain-language meaning, and the next safe action.
4. **The assistant never executes high-consequence actions.** It may explain, prefill, suggest, and navigate only.
5. **Mobile and accessibility first.** The core journey must work at 360px, with keyboard navigation, visible focus, and status meaning that does not depend on colour alone.

## Development setup

Prerequisites: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Checks to run before opening a pull request

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

CI runs the same checks on every pull request.

## Pull requests

- Keep pull requests focused: one change per PR where possible.
- Describe what changed, why, and how you verified it.
- Add or update tests for behaviour changes.
- Use synthetic, `demo_`-prefixed identifiers in fixtures. Never commit real personal data, credentials, OTPs, or payment details.
- Screenshots or a short recording are very helpful for UI changes, ideally at 360px width.

## Reporting bugs

Please use the bug report issue template and include steps to reproduce, expected vs. actual behaviour, and your device/browser. For security vulnerabilities, follow [`SECURITY.md`](SECURITY.md) instead of opening a public issue.
