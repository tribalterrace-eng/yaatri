# A3 — PNR Status Lookup

**Wave 1. Runs in parallel with A1, A2, and B1. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

PNR status inquiry is the single most executed railway action in India. In Yaatri, PNR was previously only visible on confirmed tickets. This feature gives passengers a dedicated PNR search and tracking surface.

Assets assigned in `00_MASTER_PLAN.md` §3: `PnrIcon` and `TicketIcon` in `src/components/icons/`.

### Binding Invariant (Constitution §1, Invariant 4 & 7)
- **Honest PNR resolution**: Only simulated demo PNRs (and the current session's booking PNRs) resolve to journey tickets.
- Any unsimulated or unknown PNR must render an honest "PNR not found in this demo" message (`pnr.notFoundTitle` and `pnr.notFoundMeaning`), explaining that this is an independent prototype and live CRIS/IRCTC servers are not queried. Never invent a fake chart or fake status.

## Files you own

- `src/app/pnr/page.tsx` — new route for standalone PNR search.
- `src/app/pnr/PnrLookupClient.tsx` — interactive 10-digit PNR input, recent lookups list, and resolved ticket card.
- `src/components/rail/PnrStatusCard.tsx` — display card for resolved PNR details (train, date, boarding, coach/berth, chart status).
- `tests/unit/pnr-lookup.test.tsx` — new unit tests.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `session.pnrLookups`, `addPnrLookup`.
- `src/domain/booking/types.ts` — `PnrLookupRecord`, `Ticket`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `pnr.*` keys.
- `src/components/icons/` — `PnrIcon`, `TicketIcon`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Valid 10-digit demo PNR resolves correctly to ticket details.
  2. Unknown PNR renders honest empty state without throwing or fabricating data.
  3. Lookup history is added to `session.pnrLookups`.
