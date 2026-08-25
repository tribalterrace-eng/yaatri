# 🚆 Yaatri — Visual Design System & Brand Identity Reference
> **Aesthetic Archetype:** Bold Railway Billboard · Human Scrapbook · Hairline Modernism  
> **Theme Mode:** Light / High-Contrast Crisp Clean  
> **Reference System:** Preply-inspired Bold Canvas + Hairline Monochrome Grid

---

## 1. Design Philosophy & Visual System

**Yaatri** projects a confident, modern Indian railway experience. It pairs the high-energy optimism of a **saturated hero billboard** with a **razor-sharp, calm black-and-white catalog** for functional booking, station navigation, and in-transit tracking.

### Core Visual Principles:
1. **Loud at the Top, Calm in the Grid**: The hero fold uses saturated brand canvases, bold display type, and layered passport stickers. Once the passenger enters search, comparison, or booking, the interface quiets down into a crisp `#ffffff` and `#f4f4f8` canvas defined by 1px `#dcdce5` hairlines.
2. **Solid Slab Typography**: Headlines use a chunky, high-contrast display face (**Platform / Plus Jakarta Sans / Syne**) at weight `700` with ultra-tight line-heights (`1.05–1.15`), making 32–64px titles read as solid, authoritative blocks of voice.
3. **Effortless Scannability**: UI labels and body text use **Figtree / Inter** with generous line-height (`1.45–1.6`) and tabular numbers for PNRs, train numbers, fares, and platform times.
4. **Flat & Hairline Geometry**: Soft edges are strictly limited to `4px` (buttons, tags, inputs) and `8px` (cards). Drop shadows and heavy gradients are banished in favor of crisp 1px structural borders.
5. **No Layout Gaps**: All pages are standardized to a unified `1200px` max-width container, eliminating the awkward shrinking and expanding margins across steps.

---

## 2. Color Palette & Design Tokens

```
  ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
  │  Terracotta Pop │   │  Midnight Ink   │   │   Soft White    │   │    Mist Gray    │
  │     #ff6b4a     │   │     #121117     │   │     #ffffff     │   │     #f4f4f8     │
  └─────────────────┘   └─────────────────┘   └─────────────────┘   └─────────────────┘
  ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
  │   Smoke Border  │   │  Graphite Body  │   │  Signal Yellow  │   │  Confirmed CNF  │
  │     #dcdce5     │   │     #4d4c5c     │   │     #ffdf3d     │   │     #059669     │
  └─────────────────┘   └─────────────────┘   └─────────────────┘   └─────────────────┘
```

| Name | Hex Value | CSS Token | Semantic Role |
| :--- | :--- | :--- | :--- |
| **Terracotta Saffron** | `#ff6b4a` | `--color-brand-terracotta` | Hero canvas background, brand moments, high-energy accent |
| **Preply Pink / Rose** | `#ff7aac` | `--color-preply-pink` | Alternative vibrant hero canvas / celebratory background |
| **Midnight Ink** | `#121117` | `--color-midnight-ink` | Primary text, display headings, filled dark buttons, high-contrast stickers |
| **Soft White** | `#ffffff` | `--color-soft-white` | Card backgrounds, search workspace, ticket passes, input fields |
| **Mist Gray** | `#f4f4f8` | `--color-mist-gray` | Page body canvas, alternating table rows, passive panels |
| **Smoke Hairline** | `#dcdce5` | `--color-smoke` | 1px card borders, table dividers, input outlines |
| **Graphite** | `#4d4c5c` | `--color-graphite` | Body copy, secondary descriptions, metadata |
| **Pewter** | `#6a697c` | `--color-pewter` | Helper captions, disabled labels, tertiary timestamps |
| **Signal Yellow** | `#ffdf3d` | `--color-signal-yellow` | Tatkal quota chips, alert callouts, urgency highlights |
| **Confirmed Green** | `#059669` | `--color-status-cnf` | Confirmed berth badges, successful payment pill, on-time indicators |
| **RAC Amber** | `#d97706` | `--color-status-rac` | RAC status badges, minor delay warnings |
| **Waitlist Red** | `#dc2626` | `--color-status-wl` | Waitlisted status, emergency Rail Madad 139 |
| **Sky Pop** | `#99c5ff` | `--color-sky-pop` | Auxiliary coach badges, amenities icon fills |

---

## 3. Typography System

### Display Face: Platform / Plus Jakarta Sans (`--font-display`)
* **Role**: All display headers, hero titles, train numbers, and section headlines (24px to 64px).
* **Characteristics**: Weight 700, ultra-tight line height (`1.05–1.15`), tracking `-0.02em`.

### UI & Body Face: Figtree / Inter (`--font-body`)
* **Role**: Body copy, form labels, button labels, train stops, passenger manifests, and footnotes.
* **Characteristics**: Weight 400 (regular) and 600 (emphasis), line height `1.5`, tabular numerals for numbers.

### Type Scale Specification

| Token | Size | Line Height | Tracking | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-display` | `64px` | `1.08` | `-0.03em` | `700` | Homepage hero headlines |
| `--text-heading-lg` | `48px` | `1.12` | `-0.025em` | `700` | Section titles, major route banners |
| `--text-heading` | `32px` | `1.18` | `-0.02em` | `700` | Page headers (`Plan your journey`, `Train Detail`) |
| `--text-heading-sm` | `24px` | `1.25` | `-0.015em` | `700` | Card titles, station arrival times, PNR headers |
| `--text-subheading` | `20px` | `1.35` | `-0.01em` | `600` | Train names, fare breakdown total, coach badge |
| `--text-body` | `16px` | `1.50` | `+0.01em` | `400 / 600` | Primary paragraphs, form inputs, primary button text |
| `--text-caption` | `13px` | `1.45` | `+0.015em` | `400 / 600` | Quota rules, halt timings, attendant notes |
| `--text-micro` | `11px` | `1.40` | `+0.04em` | `600 / 700` | All-caps tags, status pills, table headers |

---

## 4. Spacing, Geometry & Layout Architecture

### Base Scale (4px Unit)
`4px` · `8px` · `12px` · `16px` · `24px` · `32px` · `48px` · `64px` · `96px`

### Border Radius Rules
* **Buttons, Inputs, Tags, Stickers**: `4px` (`rounded`)
* **Cards, Summary Panels, Modals**: `8px` (`rounded-lg`)
* **Pills & Status Badges**: `9999px` (`rounded-full`)
* **No `16px` or `24px` bubbly corners** — keeps the interface sharp, engineered, and professional.

### Layout Container Standardization
* **Unified Max Width**: `1200px` (`max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8`)
* **Grid Hierarchy**:
  - **Workspace & Results**: `lg:grid-cols-12` (8 columns Main Flow, 4 columns Sticky Summary/Guide).
  - **Booking Funnel**: Centered `max-w-[840px]` or `1200px` 2-column layout (8 cols Form / 4 cols Live Fare Sticky Receipt).
  - **Journey Space**: Balanced `lg:grid-cols-12` (7 cols Live Track / 5 cols Boarding Pass & Services).

---

## 5. Signature Component Blueprints

### 1. 🔘 Filled Dark Action Button
```tsx
<button className="flex min-h-[48px] items-center justify-center gap-2 rounded bg-[#121117] px-6 text-base font-semibold text-white transition hover:bg-[#2a2935] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#121117] focus-visible:ring-offset-2">
  <span>Find Trains</span>
  <span aria-hidden="true">→</span>
</button>
```

### 2. 🏷️ Rotated Scrapbook Sticker Tag
```tsx
<span className="inline-flex -rotate-2 rounded bg-[#121117] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-xs">
  Coach B1 · Berth 24 (SL)
</span>
```

### 3. 🚆 Hairline Train Result Card (`TrainRow`)
```tsx
<div className="flex flex-col gap-3 rounded-lg border border-[#dcdce5] bg-white p-4 transition hover:border-[#121117] md:flex-row md:items-center md:justify-between">
  <div className="flex items-center gap-3">
    <div className="flex h-10 w-10 items-center justify-center rounded bg-[#f4f4f8] text-[#121117]">
      <TrainIcon className="h-5 w-5" />
    </div>
    <div>
      <div className="flex items-center gap-2">
        <span className="tabular-nums text-xs font-bold tracking-wider text-[#6a697c]">12952</span>
        <span className="rounded bg-[#059669]/10 px-1.5 py-0.2 text-[10px] font-bold text-[#059669]">96% ON-TIME</span>
      </div>
      <h3 className="text-base font-bold text-[#121117]">Tejas Rajdhani Express</h3>
    </div>
  </div>
  {/* Times & Availability */}
</div>
```

### 4. 🧭 Station & Platform Coach Locator
```tsx
<div className="rounded-lg border border-[#dcdce5] bg-white p-5">
  <div className="flex items-center justify-between border-b border-[#dcdce5] pb-3">
    <h3 className="text-base font-bold text-[#121117]">Platform & Coach Formation</h3>
    <span className="rounded bg-[#ffdf3d] px-2 py-0.5 text-xs font-bold text-[#121117]">Platform 3</span>
  </div>
  {/* 24-Coach Interactive Rail with 4px rounded rectangles */}
</div>
```

---

## 6. Ready-to-Use Tailwind v4 CSS Theme (`globals.css`)

```css
@import "tailwindcss";

@theme {
  /* Colors */
  --color-terracotta: #ff6b4a;
  --color-preply-pink: #ff7aac;
  --color-midnight-ink: #121117;
  --color-soft-white: #ffffff;
  --color-mist-gray: #f4f4f8;
  --color-smoke: #dcdce5;
  --color-pewter: #6a697c;
  --color-graphite: #4d4c5c;
  --color-signal-yellow: #ffdf3d;
  --color-cnf: #059669;
  --color-rac: #d97706;
  --color-wl: #dc2626;
  --color-sky-pop: #99c5ff;

  /* Typography */
  --font-display: 'Platform', 'Plus Jakarta Sans', 'Syne', sans-serif;
  --font-body: 'Figtree', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-24: 24px;
  --spacing-32: 32px;
  --spacing-48: 48px;
  --spacing-64: 64px;

  /* Border Radius */
  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-full: 9999px;
}
```

---

## 7. Do's and Don'ts for Yaatri

### ✅ DO:
- Keep all functional pages on a unified `max-w-[1200px]` centered grid.
- Use `Platform / Plus Jakarta Sans` weight `700` for all display titles above 24px.
- Use 1px `#dcdce5` hairlines to structure cards, tables, and station coach blueprints.
- Use rotated `±2°` to `±3°` dark sticker tags (`#121117`) for seat status, PNRs, and coach identifiers.
- Set primary conversion buttons to `#121117` filled dark with white text and a trailing `→` arrow.
- Keep border radius strictly at `4px` for buttons/inputs and `8px` for cards.

### ❌ DON'T:
- Don't mix random container widths (`max-w-3xl`, `max-w-4xl`, `max-w-7xl`) across the booking funnel.
- Don't use soft multi-layer box shadows or floating blurry elevations; the aesthetic is flat and hairline-driven.
- Don't use bubbly `16px` or `24px` border radii on functional forms or cards.
- Don't paint entire interactive buttons bright pink or orange; reserve saturated color for hero canvases and status indicators.
