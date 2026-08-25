# Yaatri Rail Signal brand pack

## Source and status

These assets were drawn in-repository on 2026-08-25 for Yaatri’s Rail Signal direction. They are original vector geometry: an abstract forward route plus a single waypoint. They do not trace, reproduce, or imply an Indian Railways, IRCTC, government, flag, or institutional symbol.

| Asset | ViewBox | Intended use |
|---|---:|---|
| `public/images/brand/yaatri-mark.svg` | `64 × 64` | Independent compact mark on light surfaces |
| `public/images/brand/yaatri-lockup-light.svg` | `240 × 64` | Header/footer lockup on canvas or white |
| `public/images/brand/yaatri-lockup-dark.svg` | `240 × 64` | Header/footer lockup on navy |
| `public/images/brand/yaatri-app-icon.svg` | `128 × 128` | App icon and square contexts |
| `public/images/brand/yaatri-route-pattern.svg` | `96 × 96` | Low-opacity non-operational background field |
| `public/images/assistant/yaatri-assistant-glyph.svg` | `24 × 24` | Assistant launcher/action icon |

## Construction and colour

Keep a clear area of at least 8 units around the 64-unit mark. The light mark is navy `#17324D`, warm canvas `#F6F4EE`, and a single saffron waypoint `#FF9933`; the dark lockup substitutes white route/text for navy. The assistant glyph inherits its primary colour with `currentColor` and uses saffron only at its waypoint.

Never stretch, rotate, add outlines or shadows, fill the mark with a gradient, replace the waypoint with a national emblem, add flag bands, or pair it with institutional names, emblems, or affiliation claims. Do not use the route pattern behind operational state, fare, payment, safety, or emergency information.

The lockup uses text for an editable product-name treatment. Application integration may replace that text with Poppins only after the self-hosted font is loaded; it must not substitute an official-looking wordmark.
