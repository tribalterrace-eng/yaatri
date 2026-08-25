# Yaatri — Rail Signal visual authority

**Status:** current visual direction. This file is the concise entry point; `BUILD/03_DESIGN.md` owns the full token, component, asset, and accessibility contract.

## The direction

Rail Signal is an independent railway-travel interface made from warm paper, railway-navy structure, a clear saffron action, and the functional line of a route. It takes warmth and contrast inspiration from the supplied Ditto reference without adopting its floral forms, universal pills, bright SaaS palette, serif display system, or marketing composition.

The operating thesis is simple: a passenger should be able to see their state, understand it, take the next safe action, and carry context through a handoff without learning railway jargon. The route rail is functional evidence of progress, never ornament.

## Non-negotiable system

- **Palette:** navy `#17324D`, canvas `#F6F4EE`, white `#FFFFFF`, warm context `#FFF4E8`, saffron action `#FF9933`, interactive blue `#2F6BFF`, signal orange `#F26A2E`, and sparse atmospheric green `#2F7D32`.
- **Typography:** Poppins for Latin and Noto Sans Devanagari for Hindi. Product UI does not use a serif. Railway data always uses tabular numerals.
- **Geometry:** 8px controls, 12px operational cards, 20px sheets; full pills only for compact chips and status labels.
- **Material:** warm paper, white operational surfaces, hairline rules, small station-code typography, and quiet route lines. No floral blobs, glass, gradients, decorative shadows, or clip-art trains.
- **Motion:** 160–240ms for control feedback; 280–400ms only when a real state advances along a rail. Reduced motion removes all non-essential movement.

## Tricolour boundary

Saffron is the primary action colour and green is sparse, non-operational atmosphere only. Do not compose saffron, white, and green as a flag, stripe, lockup, logo, or status system. Never use tricolour references in payment, availability, safety, emergency, assistant apparel, or any treatment that could imply affiliation with Indian Railways or IRCTC.

Operational state colours remain independent: a confirmed marker may be green because it is semantic state, never because it is a national gesture. Every state still has a code, plain-language meaning, next safe action, and non-colour shape.

## Identity assets

The active vector identity pack is under `public/images/brand/yaatri-*.svg`; its construction and safe use are in `design/approved/brand-pack.md`. The core mark is an original forward route and waypoint, not an official railway symbol, wheel, emblem, flag, or institutional lockup. Legacy Bhartiya Rail assets and unsanitized assistant imagery are deprecated reference material only; see `public/images/MANIFEST.md`.

## Implementation reading order

Read `PRODUCT.md`, this file, the current surface brief, then `BUILD/03_DESIGN.md`. Existing application code remains the implementation truth until an approved surface task changes it.
