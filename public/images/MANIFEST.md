# Public Images Manifest

Generated: 2026-08-24

## Summary

- **Total files**: 23
- **Referenced in finished surfaces**: 8
- **Unreferenced assets**: 3 (hero images not yet in use)
- **Total organized by category**: Brand (1), Hero images (3), Berth schematics (6), Food menu (12), Design reference (not shipped)

## Asset Inventory and Usage

### Brand

| File | Path | Depicts | Source | Status |
|------|------|---------|--------|--------|
| bhartiya-rail-mark.png | `/images/brand/bhartiya-rail-mark.png` | Abstract train-and-track mark, Yaatri product symbol | Referenced in: `src/app/layout.tsx` (favicon), `src/app/page.tsx` (landing hero), `src/components/shell/DesktopNav.tsx` | Active |

### Hero Images

| File | Path | Depicts | Source | Status |
|------|------|---------|--------|--------|
| hero-station-bhartiya.png | `/images/hero-station-bhartiya.png` | Passengers at Indian railway station platform | Referenced in: `src/app/page.tsx` (landing hero) | Active |
| hero-station.webp | `/images/hero-station.webp` | Railway station platform, passengers | Unreferenced in finished surfaces | Unused |
| hero-vande-bharat.webp | `/images/hero-vande-bharat.webp` | Vande Bharat train exterior | Unreferenced in finished surfaces | Unused |

### Berth Schematics (Explanatory)

| File | Path | Depicts | Source | Status |
|------|------|---------|--------|--------|
| 1a-first-ac.svg | `/images/berths/1a-first-ac.svg` | 1A (First AC) berth layout schematic | Referenced in: `src/app/train/[trainId]/TrainDetail.tsx` (dynamic rendering) | Active |
| 2a-ac-two-tier.svg | `/images/berths/2a-ac-two-tier.svg` | 2A (Two-Tier AC) berth layout schematic | Referenced in: `src/app/train/[trainId]/TrainDetail.tsx` (dynamic rendering) | Active |
| 3a-ac-three-tier.svg | `/images/berths/3a-ac-three-tier.svg` | 3A (Three-Tier AC) berth layout schematic | Referenced in: `src/app/train/[trainId]/TrainDetail.tsx` (dynamic rendering) | Active |
| chair-car-cc.svg | `/images/berths/chair-car-cc.svg` | Chair Car (CC) seating schematic | Referenced in: `src/app/train/[trainId]/TrainDetail.tsx` (dynamic rendering) | Active |
| executive-chair-car-ec.svg | `/images/berths/executive-chair-car-ec.svg` | Executive Chair Car (EC) seating schematic | Referenced in: `src/app/train/[trainId]/TrainDetail.tsx` (dynamic rendering) | Active |
| sleeper.svg | `/images/berths/sleeper.svg` | Sleeper class (SL) berth layout schematic | Referenced in: `src/app/train/[trainId]/TrainDetail.tsx` (dynamic rendering) | Active |

### Food Menu Imagery (Simulated)

| File | Path | Depicts | Source | Status |
|------|------|---------|--------|--------|
| aloo-paratha-curd-pickle.webp | `/images/food/aloo-paratha-curd-pickle.webp` | Aloo paratha with curd and pickle | Pre-optimized WebP | Not referenced in finished surfaces |
| chicken-biryani-raita.webp | `/images/food/chicken-biryani-raita.webp` | Chicken biryani with raita | Pre-optimized WebP | Not referenced in finished surfaces |
| chocolate-pastry.webp | `/images/food/chocolate-pastry.webp` | Chocolate pastry | Pre-optimized WebP | Not referenced in finished surfaces |
| filter-coffee.webp | `/images/food/filter-coffee.webp` | Filter coffee | Pre-optimized WebP | Not referenced in finished surfaces |
| masala-chai.webp | `/images/food/masala-chai.webp` | Masala chai | Pre-optimized WebP | Not referenced in finished surfaces |
| masala-dosa-sambar-chutney.webp | `/images/food/masala-dosa-sambar-chutney.webp` | Masala dosa with sambar and chutney | Pre-optimized WebP | Not referenced in finished surfaces |
| mix-veg-cutlet.webp | `/images/food/mix-veg-cutlet.webp` | Mixed vegetable cutlet | Pre-optimized WebP | Not referenced in finished surfaces |
| paneer-butter-masala-rice.webp | `/images/food/paneer-butter-masala-rice.webp` | Paneer butter masala with rice | Pre-optimized WebP | Not referenced in finished surfaces |
| poha-peanuts.webp | `/images/food/poha-peanuts.webp` | Poha with peanuts | Pre-optimized WebP | Not referenced in finished surfaces |
| samosa-chutney.webp | `/images/food/samosa-chutney.webp` | Samosa with chutney | Pre-optimized WebP | Not referenced in finished surfaces |
| veg-sandwich.webp | `/images/food/veg-sandwich.webp` | Vegetable sandwich | Pre-optimized WebP | Not referenced in finished surfaces |
| veg-thali.webp | `/images/food/veg-thali.webp` | Vegetarian thali | Pre-optimized WebP | Not referenced in finished surfaces |

## Safety and Usage Notes

### Brand Mark
Safe only as an independent product mark. Never pair with the भारतीय रेल / INDIAN RAILWAY institutional lockup, Ashoka emblem, or affiliation language. Use conveys product independence.

### Berth Schematics
Labeled as "Explanatory schematic — actual coach layout varies" to avoid confusion with actual seat selection UI. Never use for real seat selection interfaces.

### Food Imagery
Used as simulated menu items. Design acknowledges this is demo/mockup content, not real railway catering offerings.

### Hero Images
The `hero-station-bhartiya.png` is actively used. The `hero-station.webp` and `hero-vande-bharat.webp` are preserved as potential fallbacks or alternative hero choices.

## Compliance Notes

- All asset files are present in the repository
- No missing references
- 8 assets actively referenced in finished surfaces
- 3 hero/food assets preserved but not yet wired into finished code (teams building journey/services will integrate)
- All paths verified against actual file system (2026-08-24)

## Rights and Provenance

This manifest records file origins and transformations; it does **not** by itself prove usage rights. Before publication, complete a rights review for each shipped asset:
- Document creator or generation tool
- Applicable license or permission
- Compliance with Indian Railways branding guidelines (for mark and schematics)

Placeholder assets (design sheets, assistant mascot, reference materials) are not included in shipping builds; rights review needed only for files in the above inventory.
