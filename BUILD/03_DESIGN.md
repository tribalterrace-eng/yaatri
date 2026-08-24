# 03 — Design System

Tokens, components, assets. Every conflict from the old documents is resolved here. This file wins.

**The visual foundation is drawn:** [Yaatri Design Foundation](https://claude.ai/code/artifact/6d066c50-d0ee-49fe-bf3a-03585fc5ff83) — three pages. *Foundations* (the design system + component library) is what you build from; *Mobile* and *Desktop* show how it composes. Source artboards live in `design/*.dc.html`; re-seed from those to change anything. The only approved product mark is the abstract train-and-track symbol; never ship an institutional lockup or government emblem.

---

## 0. Conflicts resolved

The archived docs disagreed with the assets already produced. The assets win, because they exist and re-generating them costs days we do not have.

| Thing | Archived docs said | Built assets say | **Ruling** |
|---|---|---|---|
| Primary blue | `#173B7A` | `#17324D` | **`#17324D`** — the whole icon pack is hardcoded to it |
| Accent | Saffron `#F59E0B` | Signal Orange `#F26A2E` | **`#F26A2E`** |
| Canvas | `#FFF9F1` | `#F6F4EE` | **`#F6F4EE`** |
| Typeface | Inter Variable | Poppins | **Poppins** |
| Card radius | 4px, hairline, no shadow | 12–16px | **12px cards, 8px inputs.** Hairline borders and no decorative shadows both stand. |
| Icon stroke | 2px (sheet) | 1.8px (actual SVGs) | **1.8px** — match the files |

Everything below is the resolved system. Do not reintroduce the old values.

---

## 1. Colour

### Brand

| Token | Value | Use |
|---|---|---|
| `--navy` | `#17324D` | Primary surfaces, headings, icon stroke, nav |
| `--action` | `#2F6BFF` | Interactive: buttons, links, selected states |
| `--orange` | `#F26A2E` | Accent, emphasis, the single most important thing on a screen |
| `--canvas` | `#F6F4EE` | Page background |
| `--white` | `#FFFFFF` | Cards, sheets, inputs |
| `--ink` | `#13171B` | Body text |
| `--slate` | `#626A73` | Secondary text, labels |
| `--divider` | `#E3E1DA` | Hairlines |

Reserve at 1–5% coverage, for national moments only: `--india-green #138808`, `--india-saffron #FF9933`.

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

### Semantic aliases — components use these, never raw values

```css
--bg-page: var(--canvas);
--bg-surface: var(--white);
--bg-info: #EAF1FF;
--text-primary: var(--ink);
--text-secondary: var(--slate);
--text-on-dark: var(--white);
--border-hairline: var(--divider);
--focus-ring: var(--action);
```

---

## 2. Typography

**Poppins** (Latin, variable) + **Noto Sans Devanagari**. Self-host both — no render-blocking third-party font request on a 3G connection.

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

**Banned outright:** gradients as decoration · glassmorphism · shadow-heavy SaaS cards · cards nested inside cards inside cards · decorative train clip-art.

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

All in `../assets/`. Already produced. Do not re-generate.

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
- Design-system sheet (`11_06_40`) — source for tokens above
- Iconography sheet (`11_24_09`) — source for icon inventory
- **10-screen UI concept sheet** (`Codex Image 23 Aug 2026, 21_40_27.png`) — composition reference only. It contains superseded branding, navigation, service language and recovery states. Builders may study its information density and hierarchy, but must use this document and `02_SPEC.md` for every product, brand and state decision.

### Photography
Several hero images, two pairs of exact duplicates. Pick **two** and delete the rest from the build — a 2MB hero on 3G is a usability failure the judges will feel directly. Convert to WebP, ≤200KB, `loading="lazy"` below the fold.

### Do not ship as-is
- **Logo lockup sheet** — carries the Indian Railways name and mark; do not ship it. Use only the approved abstract train-and-track symbol.
- **Assistant mascot sheet** — sanitize before use: remove the Ashoka/government emblem from the cap and all institutional chest wording. The mascot itself is good and worth keeping.
- **Food menu sheet footer** — reads "Order through IRCTC eCatering". Replace with "Simulated catering partner".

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
