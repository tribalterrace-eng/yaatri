# 03 — Rail Signal design system

Tokens, components, assets, and accessibility. This file is Yaatri's canonical visual implementation contract; `DESIGN.md` is the concise entry point. Current code remains unchanged until an approved surface task integrates the system.

**Rail Signal:** warm paper canvas, a deep-green→saffron gradient structure/action identity, and functional route lines. It takes warmth and hierarchy inspiration from the supplied Ditto reference without adopting floral shapes, universal pills, bright-SaaS composition, or a serif product type system. Historical artboards and archived material are evidence only, never active instruction.

---

## 0. Authority and non-negotiables

The identity is **Yaatri**, an independent railway-travel prototype. Never imply affiliation with Indian Railways, IRCTC, or any government body. The only approved identity assets are `public/images/brand/yaatri-*.svg`, documented in `design/approved/brand-pack.md` and classified in `public/images/MANIFEST.md`.

> **2026-08-26 explicit override.** The line below banned composing saffron and green in a logo or gradient, specifically to avoid a tricolour/government-affiliation read. The owner was shown this exact conflict against the newly imported Rail Signal reference (`claude.ai/design` project `1a468454-8e4b-4ffc-9d0e-31b30ee52149`, `Yaatri Rail Signal.dc.html`) and explicitly chose to ship its green(`#0B4A1E`)→saffron(`#FF9933`) gradient on the brand mark and on primary buttons anyway. That choice is scoped to this specific gradient identity only — it is not blanket permission for tricolour stripes, flag shapes, white-green-saffron compositions, or institutional emblems elsewhere, which remain banned below.

Do not compose saffron, white, and green as a flag, stripe, or status system, and do not add a literal tricolour stripe, flag shape, or institutional emblem anywhere. Never use national-colour references in payment outcomes, availability, safety, emergency, assistant clothing, or government-looking chrome. Legacy Bhartiya Rail and unsanitized assistant assets are deprecated—do not add new references to them.

---

## 1. Colour

### Brand

| Token | Value | Use |
|---|---|---|
| `--navy` | `#0B4A1E` | Primary surfaces, headings, icon stroke, nav (deep green, 2026-08-26 rebrand — see override above) |
| `--gradient-primary` | `linear-gradient(135deg, #0B4A1E 0%, #1E7A3C 30%, #FF9933 100%)` | Brand mark fill and primary filled action per decision area; white text |
| `--action-saffron` | `#FF9933` | Gradient terminus and small saffron accents/badges only — not a flat button fill on its own anymore |
| `--action` | `#2F6BFF` | Links, visible focus, informational selected states, non-primary actions |
| `--orange` | `#F26A2E` | Small emphasis, icon detail, Tatkal context only |
| `--canvas` | `#F6F4EE` | Page background |
| `--white` | `#FFFFFF` | Cards, sheets, inputs |
| `--warm-context` | `#FFF4E8` | Selected or explanatory areas only |
| `--ink` | `#13171B` | Body text |
| `--slate` | `#626A73` | Secondary text, labels |
| `--divider` | `#E3E1DA` | Hairlines |

Reserve at sparse, non-operational coverage only: `--india-green #2F7D32`. Saffron is an interaction colour, not blanket decoration; blue carries links and focus so primary action need not carry every interactive state.

### Operational status — never mixed with brand colour

| Status | Value | Shape |
|---|---|---|
| CNF / Confirmed | `#16A34A` | filled dot |
| RAC | `#2563EB` | half dot |
| WL / Waitlisted | `#F59E0B` | open dot |
| GNWL / Pending | `#64748B` | open dot, dashed |
| Cancelled | `#DC2626` | cross |

Feedback: `success #16A34A` · `info #2F6BFF` · `warning #F59E0B` · `error #DC2626` · `emergency #DC2626`.

> **Rule: no colour-only status, anywhere.** Every status carries a shape *and* a word. This is an accessibility requirement and it is also what makes screenshots legible in a compressed video.

Status colours are semantically independent from brand and tricolour accents. A CNF marker is green because it represents a confirmed state, never because it is a national gesture. Every status also gives its code or name, plain-language meaning, and next safe action.

### Semantic aliases — components use these, never raw values

```css
--bg-page: var(--canvas);
--bg-surface: var(--white);
--bg-context: var(--warm-context);
--bg-info: #EAF1FF;
--text-primary: var(--ink);
--text-secondary: var(--slate);
--text-on-dark: var(--white);
--border-hairline: var(--divider);
--focus-ring: var(--action);
```

---

## 2. Typography

**Poppins** (Latin, variable) + **Noto Sans Devanagari**. Self-host both — no render-blocking third-party font request on a 3G connection. Product screens do not use a serif.

| Style | Size / line | Weight | Use |
|---|---|---|---|
| H1 | 32 / 40 | 700 | Page titles |
| H2 | 24 / 32 | 600 | Section titles |
| H3 | 20 / 28 | 600 | Sub-sections |
| Body | 16 / 24 | 400 | Running copy — the default |
| Body S | 14 / 20 | 400 | Secondary |
| Caption | 12 / 16 | 400 | Labels, freshness, legal |
| Devanagari | 16 / 24 | 500 | Hindi body |
| Devanagari S | 14 / 20 | 400 | Hindi secondary |

**Tabular numerals are mandatory** for times, dates, fares, PNRs, durations and countdowns:

```css
font-variant-numeric: tabular-nums;
```

Without this, a countdown jitters and a fare column will not align. It is the cheapest quality signal in the product.

Never below 14px for running copy. Devanagari runs ~30% longer than Latin — every layout must survive it.

---

## 3. Space, shape, elevation

**8px grid.** `4 · 8 · 12 · 16 · 24 · 32 · 40 · 48 · 56 · 64 · 80 · 96`

**Radius**

| Element | Radius |
|---|---|
| Buttons, chips | 8px |
| Inputs | 8px |
| Cards | 12px |
| Modals, bottom sheets | 20px |
| Avatars, status badges, pills | full |

**Elevation.** Hairline borders (`1px solid var(--border-hairline)`) carry structure. Shadows only on genuinely floating layers — bottom sheet, sticky action bar, dropdown.

**Material:** warm paper canvas, white operational surfaces, hairline rules, small station-code typography, and functional route lines.

**Banned outright:** floral blobs · gradients as decoration · glassmorphism · universal pill controls · shadow-heavy SaaS cards · cards nested inside cards inside cards · decorative train clip-art.

---

## 4. Layout

| Breakpoint | Width | Columns |
|---|---|---|
| Mobile S | 0 – 576 | 1 |
| Mobile L | 577 – 768 | 2 fluid |
| Tablet | 769 – 1024 | 8 |
| Desktop | 1025 – 1280 | 12 |
| Wide | 1281+ | 12, max 1280 |

Gutter 24px. **Verify at 360×800 and 390×844 after every P0 surface — not on the last day.**

---

## 5. Components

Build these once, shared. If a screen needs something new, it goes in the shared layer or it does not get built.

**Shell** — app shell · bottom nav (5) · desktop nav · sticky primary action · language toggle · assistant launcher · footer with the independence disclaimer

**Primitives** — primary / secondary / text buttons · input · select · toggle · checkbox · chip · pill · bottom sheet · modal · skeleton · empty state · error state

**Railway-specific — the ones that make this product look like itself:**

| Component | Job |
|---|---|
| `RailProgress` | The signature primitive. `Train ━ Passengers ━ Review ━ Pay`. Same component drives booking steps, live route, payment reconciliation, refund progress, food delivery and service requests. **Functional, never decorative.** |
| `TrainRow` | The comparison row. Times, duration, class, quota, availability + meaning, fare, freshness. |
| `StatusExplained` | Code + plain meaning + next action. The product's core sentence, as a component. |
| `Freshness` | `Updated 14:32 · Simulated` |
| `Confidence` | `Likely · Uncertain · Unknown` + the basis, always stated |
| `DateStrip` | Swipeable dates, mobile |
| `ClassQuotaSwitch` | Never resets the search |
| `Ticket` | PNR, coach/berth badges, per-passenger status. Renders offline. |
| `FareBreakdown` | Base, fees, total. Integer paise in, formatted out. |
| `PassengerRow` | Name, age, gender, berth preference, per-passenger status |
| `ServiceRequestCard` | One component for food, cleaning, water, porter, medical, safety |
| `AssistantSheet` | Bottom sheet, message list, typed action buttons |
| `AssistantAction` | The typed intent rendered as a native button |
| `TrustBadge` | Links to `/trust` from any screen |

---

## 6. Motion

160–240ms for controls. 280–400ms for meaningful transitions. `cubic-bezier(0.2, 0, 0, 1)`.

Motion earns its place in exactly three places: a selected train expanding into booking context · the reconciliation rail advancing · a service request moving along its rail. Everything else is instant.

`prefers-reduced-motion: reduce` removes all of it. Non-negotiable.

**Do not add animation to manufacture polish.** The FAQ says design alone will not win, and a judge reviewing 5,000 entries reads decoration as padding.

---

## 7. Assets — inventory and rules

`public/images/MANIFEST.md` is the active asset authority. An asset may ship only when the manifest classifies it as **approved for shipping**. Existing source references do not grant approval; legacy references migrate only in a separately approved application task.

### Independent Yaatri identity

Use the original Rail Signal vector pack, not a raster logo or an institutional mark:

- `public/images/brand/yaatri-mark.svg`
- `public/images/brand/yaatri-lockup-light.svg`
- `public/images/brand/yaatri-lockup-dark.svg`
- `public/images/brand/yaatri-app-icon.svg`
- `public/images/brand/yaatri-route-pattern.svg`
- `public/images/assistant/yaatri-assistant-glyph.svg`

Geometry, clear space, colour variants, and prohibited uses are documented in `design/approved/brand-pack.md`. The route pattern is non-operational background atmosphere only; never place it behind availability, payment, fare, safety, or emergency information.

### Icons — `Indian_Railway_Custom_Icon_Pack/`
25 custom SVGs, 24×24, 1.8px stroke, rounded caps.
`assistant · bell-alert · berth · cleaning · coach · elderly-assistance · food · linen · medical · payment · platform · pnr · porter · refund · safety · security · station · support · temperature · ticket · toilet · train · wake-up-alarm · water · wheelchair`

Generic icons (home, search, calendar, share, profile, language, filter, swap) come from **Lucide** — mapping in `ICON_MAPPING.json`.

> **⚠ Build task.** Every icon hardcodes `stroke="#17324D"` and `fill="#F26A2E"`, so none of them can inherit theme or state colour. Before use, run a one-pass transform replacing `#17324D` → `currentColor` and `#F26A2E` → `var(--icon-accent, #F26A2E)`, then export as React components. Mechanical work — send it to Haiku. Task `D0-7` in the build plan.

### Class / berth schematics — `Indian_Railway_Train_Class_Berth_SVG_Pack/`
Six 720×360 SVGs: `SL · 3A · 2A · 1A · CC · EC`.
Use on `/train/[trainId]` to explain what a class *is*. **They are explanatory schematics, not seat maps** — the mock inventory is the source of truth for availability, and the UI must never imply you are picking a specific physical berth from these.

### Food — `Indian_Railway_Food_Assets_12_WebP/`
12 photos, 800×400 WebP, no baked-in text or pricing. Veg thali · paneer butter masala · chicken biryani · masala dosa · aloo paratha · poha · veg sandwich · samosa · masala chai · filter coffee · mix veg cutlet · chocolate pastry. Prices live in fixtures, never in the image.

### Reference sheets — read, do not ship
- Design-system and iconography sheets are historical evidence only.
- **10-screen UI concept sheet** is composition/density reference only. It contains superseded branding, navigation, service language, and recovery states. It cannot override this document, `DESIGN.md`, or `BUILD/02_SPEC.md`.

### Photography and generated raster
Raster generation is reserved for editorial railway photography and visually reviewed reference compositions—not identity, UI symbols, status graphics, berth maps, food, or assistant uniforms. Before a raster ships, record its source/generator, date, prompt or license reference, dimensions, optimized size, intended route, and alt text in the manifest. Review it for flags, emblems, uniforms, official lockups, invented product text, payment claims, and affiliation cues. Convert shipped photography to WebP, ≤200KB when practical, and lazy-load below the fold.

### Deprecated — do not ship
- Legacy Bhartiya Rail raster mark, app icon, and iconography sheet — migrate to the Rail Signal SVG pack.
- Assistant mascot/avatar raster assets — not approved until separately reviewed, independently sanitized, and given provenance.
- Food menu material with institutional catering wording — show simulated-catering language only.

---

## 8. Design gate

A surface is not done until all of these are true:

- [ ] Renders at 360×800 with no horizontal scroll
- [ ] Exactly one primary action — no competing filled CTAs
- [ ] Every status shows code + meaning + next action
- [ ] Every time-sensitive value carries a freshness line
- [ ] No status distinguished by colour alone
- [ ] Touch targets ≥ 44×44
- [ ] Keyboard reachable, focus visible
- [ ] Loading, empty, stale and error states exist
- [ ] Devanagari at +30% length does not break the layout
- [ ] Uses shared primitives — no one-off colours, radii or status widgets
