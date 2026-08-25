# Yaatri public-image manifest

**Status:** active Rail Signal asset authority. An asset may ship only when classified **approved for shipping** in this document. Existing source references do not change an asset's classification; deprecated references migrate only in a separately approved application task.

## Asset lifecycle

| Status | Meaning |
|---|---|
| **approved for shipping** | May be integrated when its documented use and provenance are honored. |
| **reference-only** | May inform composition or implementation but is never rendered in the product. |
| **deprecated — do not ship** | Historical or migration material; do not add new references. |
| **pending review** | Preserve on disk but do not ship until provenance, compliance, and visual review are complete. |

## Approved for shipping

### Independent vector identity — Rail Signal

| File | Path | Depicts | Source | Status |
|---|---|---|---|---|
| yaatri-mark.svg | `/images/brand/yaatri-mark.svg` | Original abstract route and waypoint mark | In-repo SVG, 2026-08-25 | approved for shipping |
| yaatri-lockup-light.svg | `/images/brand/yaatri-lockup-light.svg` | Light-surface product lockup | In-repo SVG, 2026-08-25 | approved for shipping |
| yaatri-lockup-dark.svg | `/images/brand/yaatri-lockup-dark.svg` | Navy-surface product lockup | In-repo SVG, 2026-08-25 | approved for shipping |
| yaatri-app-icon.svg | `/images/brand/yaatri-app-icon.svg` | Square Rail Signal app icon | In-repo SVG, 2026-08-25 | approved for shipping |
| yaatri-app-icon-maskable.svg | `/images/brand/yaatri-app-icon-maskable.svg` | Full-bleed maskable variant of the approved app icon; artwork held inside the 80% maskable safe zone (max radius 45.2 of 128 vs. the 51.2 safe radius) | In-repo SVG, 2026-08-25 | approved for shipping |
| yaatri-route-pattern.svg | `/images/brand/yaatri-route-pattern.svg` | Non-operational route background pattern | In-repo SVG, 2026-08-25 | approved for shipping |
| yaatri-assistant-glyph.svg | `/images/assistant/yaatri-assistant-glyph.svg` | Assistant launcher/action glyph | In-repo SVG, 2026-08-25 | approved for shipping |

Use the identity pack only according to `design/approved/brand-pack.md`. It contains no raster data, scripts, external links, government emblem, flag construction, or institutional lockup.

### Assistant guide character — approved limited raster use

| File | Path | Dimensions | Role | Provenance/status |
|---|---|---:|---|---|
| yaatri-guide-listening.webp | `/images/assistant/yaatri-guide-listening.webp` | 320×320 | Large helper/listening state | Optimized derivative from approved sheet; approved limited use |
| yaatri-guide-thinking.webp | `/images/assistant/yaatri-guide-thinking.webp` | 320×320 | Large thinking/loading state | Optimized derivative from approved sheet; approved limited use |
| yaatri-guide-guidance.webp | `/images/assistant/yaatri-guide-guidance.webp` | 320×320 | Large guidance/empty-state helper | Optimized derivative from approved sheet; approved limited use |
| yaatri-guide-complete.webp | `/images/assistant/yaatri-guide-complete.webp` | 320×320 | Large completion/helper state | Optimized derivative from approved sheet; approved limited use |

Use `yaatri-assistant-glyph.svg` for the launcher and small-scale production UI. Use the optimized character WebPs only in larger empty/onboarding/helper moments; never in urgent/safety surfaces and never as evidence of a live human agent, live model, provider, dispatch or operational status. Full-resolution PNG masters live outside `public/` under `design/approved/masters/assistant/` and cannot ship directly.

### Competition profile — approved limited raster use

| File | Path | Dimensions | Role | Alt text | Provenance/status |
|---|---|---:|---|---|---|
| kirti_bhardwaj.png | `/images/persona/kirti_bhardwaj.png` | 256×256 | Account/profile photo for Kirti Bhardwaj only | Kirti Bhardwaj | Optimized derivative (~104KB) of user-directed source `assets/ChatGPT Image Aug 23, 2026, 11_20_56 PM.png`, 2026-08-25; approved limited use |

This image is presentation-only and must remain limited to the Account/profile surface. It is not identity verification, KYC evidence, an operator account signal, or proof of a live person. Do not reuse it in tickets, safety, payment, support, assistant, or operational-status surfaces.

### Legacy brand — deprecated, do not ship

| File | Path | Depicts | Source | Status |
|------|------|---------|--------|--------|
| bhartiya-rail-mark.png | _removed from `public/`_ | Legacy Bhartiya Rail associated mark | Brand migration complete; zero runtime references; file deleted | removed |
| app_icon.png | _removed from `public/`_ | Legacy raster app icon | Brand migration complete; zero runtime references; file deleted | removed |
| iconography_system.png | _removed from `public/`_ | Historical reference sheet | Brand migration complete; zero runtime references; file deleted | removed |

### Rail Signal editorial hero images — approved for shipping

| File | Path | Dimensions | Source | Status |
|---|---|---:|---|---|
| rail-signal-journey-desktop.webp | `/images/hero/rail-signal-journey-desktop.webp` | 1600 × 901 | OpenAI built-in image generation, edited from original generation, 2026-08-25; prompt in `design/approved/generated-assets-provenance.md` | approved for shipping |
| rail-signal-journey-mobile.webp | `/images/hero/rail-signal-journey-mobile.webp` | 900 × 1125 | OpenAI built-in image generation, edited from original generation, 2026-08-25; prompt in `design/approved/generated-assets-provenance.md` | approved for shipping |

Both images use fictional, non-identifiable modern railway infrastructure. They carry no official livery, readable signage, platform number, flag, government mark or product claim. The PNG masters live outside `public/` under `design/approved/masters/hero/`; application code must consume the optimized WebPs.

### Legacy hero images — pending review

| File | Path | Depicts | Source | Status |
|------|------|---------|--------|--------|
| hero-station.webp | `/images/hero-station.webp` | Railway station platform, passengers | Review provenance, branding, and placement | pending review |
| hero-vande-bharat.webp | `/images/hero-vande-bharat.webp` | Vande Bharat train exterior | Review provenance, branding, and placement | pending review |

### Berth Schematics (Explanatory) — approved for shipping

| File | Path | Depicts | Source | Status |
|------|------|---------|--------|--------|
| 1a-first-ac.svg | `/images/berths/1a-first-ac.svg` | 1A (First AC) berth layout schematic | Existing explanatory diagram | approved for shipping |
| 2a-ac-two-tier.svg | `/images/berths/2a-ac-two-tier.svg` | 2A (Two-Tier AC) berth layout schematic | Existing explanatory diagram | approved for shipping |
| 3a-ac-three-tier.svg | `/images/berths/3a-ac-three-tier.svg` | 3A (Three-Tier AC) berth layout schematic | Existing explanatory diagram | approved for shipping |
| chair-car-cc.svg | `/images/berths/chair-car-cc.svg` | Chair Car (CC) seating schematic | Existing explanatory diagram | approved for shipping |
| executive-chair-car-ec.svg | `/images/berths/executive-chair-car-ec.svg` | Executive Chair Car (EC) seating schematic | Existing explanatory diagram | approved for shipping |
| sleeper.svg | `/images/berths/sleeper.svg` | Sleeper class (SL) berth layout schematic | Existing explanatory diagram | approved for shipping |

### Food Menu Imagery (Simulated) — approved for shipping

| File | Path | Depicts | Source | Status |
|------|------|---------|--------|--------|
| aloo-paratha-curd-pickle.webp | `/images/food/aloo-paratha-curd-pickle.webp` | Aloo paratha with curd and pickle | Supplied WebP | approved for shipping |
| chicken-biryani-raita.webp | `/images/food/chicken-biryani-raita.webp` | Chicken biryani with raita | Supplied WebP | approved for shipping |
| chocolate-pastry.webp | `/images/food/chocolate-pastry.webp` | Chocolate pastry | Supplied WebP | approved for shipping |
| filter-coffee.webp | `/images/food/filter-coffee.webp` | Filter coffee | Supplied WebP | approved for shipping |
| masala-chai.webp | `/images/food/masala-chai.webp` | Masala chai | Supplied WebP | approved for shipping |
| masala-dosa-sambar-chutney.webp | `/images/food/masala-dosa-sambar-chutney.webp` | Masala dosa with sambar and chutney | Supplied WebP | approved for shipping |
| mix-veg-cutlet.webp | `/images/food/mix-veg-cutlet.webp` | Mixed vegetable cutlet | Supplied WebP | approved for shipping |
| paneer-butter-masala-rice.webp | `/images/food/paneer-butter-masala-rice.webp` | Paneer butter masala with rice | Supplied WebP | approved for shipping |
| poha-peanuts.webp | `/images/food/poha-peanuts.webp` | Poha with peanuts | Supplied WebP | approved for shipping |
| samosa-chutney.webp | `/images/food/samosa-chutney.webp` | Samosa with chutney | Supplied WebP | approved for shipping |
| veg-sandwich.webp | `/images/food/veg-sandwich.webp` | Vegetable sandwich | Supplied WebP | approved for shipping |
| veg-thali.webp | `/images/food/veg-thali.webp` | Vegetarian thali | Supplied WebP | approved for shipping |

## Reference-only material

| File or group | Restriction |
|---|---|
| `/images/ui-concept-10-screens-master.jpg` | Composition and information-density evidence only; cannot override product copy, states, navigation, brand, or compliance. |
| `design/*.dc.html` and `design/ui-concept-10-screens.png` | Historical visual evidence only until explicitly promoted into `design/approved/`. |
| `/images/scenic/*`, `/images/station_platform_hero.png`, `/images/vande_bharat_express.png` | Editorial material awaiting provenance, logo, performance, and placement review. |

## Deprecated — do not ship

| File or group | Reason |
|---|---|
| `/images/assistant/mascot_standing.jpg` | Legacy unsanitized mascot. **Removed** from `public/` after the brand migration proved zero runtime references. |
| `/images/assistant/assistant_avatar.jpg` | Legacy assistant raster without Rail Signal review. **Removed** from `public/` after the brand migration proved zero runtime references. |
| `/images/assistant/assistant_mascot_sheet.jpg` | Legacy sheet may contain institutional visual cues. **Removed** from `public/` after the brand migration proved zero runtime references. |

## Safety and Usage Notes

### Brand Mark
The active mark is the original Yaatri route-and-waypoint SVG pack. Never pair it with the भारतीय रेल / INDIAN RAILWAY institutional lockup, Ashoka/government emblem, affiliation language, literal flags, or tricolour stripes. The core mark must remain abstract and independent.

### Berth Schematics
Labeled as "Explanatory schematic — actual coach layout varies" to avoid confusion with actual seat selection UI. Never use for real seat selection interfaces.

### Food Imagery
Used as simulated menu items. Design acknowledges this is demo/mockup content, not real railway catering offerings.

### Hero Images
Only the two Rail Signal editorial WebPs above are approved. Other existing hero imagery remains pending review. Do not treat a source reference as approval.

## Compliance Notes

- The tricolour is never a flag, stripe, logo, lockup, or operational status system.
- Status colours are semantically independent from the brand palette.
- Use `yaatri-assistant-glyph.svg` for small UI; the approved guide-character rasters are limited to larger empty/onboarding/helper moments and are never urgent/safety or live-agent evidence.
- Food copy must state or clearly retain simulated-catering context; do not imply an official catering service.
- A file's presence in the repository or a historic source reference does not establish shipping approval.

## Rights and Provenance

This manifest records file origins and transformations; it does **not** by itself prove usage rights. Before publication, complete a rights review for each shipped asset:

1. document creator or generation tool and date;
2. record the exact prompt or source-license reference;
3. record dimensions, file format, and optimized size;
4. review for flags, emblem, uniform, official lockup, invented product text, payment claim, and affiliation cue;
5. record intended route and alt text.

Raster generation is reserved for editorial railway photography and approved reference compositions—not identity, UI symbols, status graphics, berth maps, food, or assistant uniforms. Never generate or ship literal flags, Ashoka/government imagery, official railway lockups, raster text lockups, or decorative tricolour stripes.
