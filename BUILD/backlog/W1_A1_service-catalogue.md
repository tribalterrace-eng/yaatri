# A1 — Service Catalogue Completion

**Wave 1. Runs in parallel with A2 (wake-up alerts), A3 (PNR lookup), and B1 (travel history). Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

`00_MASTER_PLAN.md` §3 and `_archive/.../ONBOARD_JOURNEY.md` identify Hygiene (*berth cleaning · toilet cleaning · drinking water*) and Safety (*emergency medical · security assistance · women safety support*) as distinct, non-overlapping passenger needs.

In the initial build, `women-safety` was merged into generic `security`, and `blanket` / `pillow` were collapsed under `linen`. This brief completes the catalogue to all 14 distinct service kinds, connecting the pre-drawn SVG assets `ToiletIcon`, `SafetyIcon`, and `LinenIcon` in `src/components/icons/`.

### Binding Invariant
- **`women-safety` is urgent**: Like `medical` and `security`, it bypasses ordering cutoffs and cannot be auto-cancelled.
- **Context is automatic**: The request attaches train, coach, and berth from the journey automatically without asking the passenger.

## Files you own

- `src/app/journey/[id]/services/ServiceRequestGrid.tsx` — enhance the grid with category filters (Hygiene, Comfort, Safety, Food) and distinct cards for toilet, women-safety, blanket, and pillow.
- `src/components/journey/ServiceRequestCard.tsx` — render the distinct cards with proper status pills and action states.
- `tests/unit/journey-services.test.tsx` — extend unit tests asserting all 14 services render, attach context, and maintain urgency rules.

## Files you read (frozen by Wave 0)

- `src/domain/services/machine.ts` & `types.ts` — contains the extended `ServiceKind` union and `URGENT_SERVICES`.
- `src/store/session.ts` — `serviceRequests`, `upsertServiceRequest`.
- `src/lib/demo-view-models.ts` — `SERVICE_CATALOG`, `DemoServiceCatalogItem`.
- `src/components/icons/*` — `ToiletIcon`, `SafetyIcon`, `LinenIcon`, `MedicalIcon`, `SecurityIcon`, `WaterIcon`, `CleaningIcon`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests must assert that `women-safety` requests are flagged as urgent and receive immediate confirmation.
- Tests must assert that `toilet`, `blanket`, and `pillow` render with appropriate ETA and request cards.
