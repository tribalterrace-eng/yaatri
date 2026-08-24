# C6 — Station & Rules Enquiry

**Wave 4. Runs in parallel with C1, C2, C3, and C4. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Passengers frequently need authoritative, plain-language answers to complex railway rules (luggage allowances, senior citizen concessions, Tatkal booking timings, chart preparation hours, refund rules).

### Binding Invariant
- **Honest plain English & Hindi rules**: Answers are deterministic, categorized, and simplified.
- **No fake tool execution**: Questions guide passengers to relevant actions or rules without claiming live backend integration.

## Files you own

- `src/app/account/enquiry/page.tsx` — dedicated enquiry route.
- `src/app/account/enquiry/EnquiryClient.tsx` — search input, topic chips (Tatkal, Refund, Charting, Luggage, Concessions), and expandable FAQ cards.
- `src/components/enquiry/EnquiryTopicCard.tsx` — collapsible explanation card with official rule citation and quick links.
- `tests/unit/enquiry.test.tsx` — unit tests.

## Files you read (frozen by Wave 0)

- `src/domain/booking/types.ts` — `EnquiryRecord`.
- `src/store/session.ts` — `session.enquiries`, `addEnquiry`.
- `src/i18n/en.json`, `src/i18n/hi.json` — `enquiry.*` keys.
- `src/components/shell/nav-items.ts` — `ACCOUNT_SUB_NAV_ITEMS`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Enquiry search filters topics in real time.
  2. Category chips filter questions accurately.
  3. Expanding a topic reveals the complete simplified rule summary.
