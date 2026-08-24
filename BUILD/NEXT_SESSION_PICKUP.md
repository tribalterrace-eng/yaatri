# Yaatri — session pickup

**Rewritten 2026-08-24 ~21:30 IST. This file alone is enough to start. Read it fully; open other docs only when it points you at them.**

Deadline: **Fri 28 Aug 2026, 20:00 IST** (self-imposed ship-by 18:00). Contest: Build What Moves India. Entry is solo; the registration email is the contest identity.

---

## 1. Current state — verified, not claimed

- **Everything is built, pushed, and live.** Working tree clean at `49166d3`.
- Live URL (no auth wall, verified): **https://yaatri-tribalterrace-8221s-projects.vercel.app**
- Gate at last push: `npm run lint && npm run typecheck && npx vitest run && npm run build` → **433/433 tests, 48 files, 43 routes, all clean.** Re-run this before trusting it in a new session.
- Scope: the original 21-route booking spine **plus all 21 backlog features** (Waves 0–5: service catalogue incl. women-safety/toilet/blanket/pillow, wake-up alerts, PNR lookup, travel history, coach/berth selection, return + multi-city, Rail Madad, wallet, loyalty, deep TDR, Discover, tourism, stays, buses, enquiry, Simple Mode, Hindi 258/258 keys, `/admin` console).
- Deploys: push to `main` → Vercel auto-deploys in ~30–40s. Verify with content greps on the live URL, not just HTTP 200.

## 2. Roles — decided by the user, do not re-litigate

- **User** decides; asks in chat.
- **Claude** = orchestrator: plans, audits, writes prompts, verifies, commits/pushes on the user's word. Does NOT build features.
- **Antigravity** = builder. The user pastes prompts into it and pastes its gate output back. **Always verify its reports against source — multiple reports this project were wrong (claimed byte-identical files that differed; claimed a fix applied that wasn't).**
- **Do not spawn subagents/workflows** — the user has credit constraints and killed them before. Work inline.
- **UI polish is deferred by user decision.** Do not raise it as a blocker. **Do not remind about the video/250-word summary** — user handles those, asked not to be reminded.

## 3. What remains

1. **Video (≤2 min) + 250-word summary** — user's task. Assets: `BUILD/SUBMISSION_ASSETS.md`. ⚠️ Its 250-word text still credits Antigravity/Codex and omits Claude Code — the attribution flag at the top of that file must be resolved before submission (Honesty is scored).
2. **UI polish pass** — typography/spacing/color; user wants it "later".
3. Minor known edges (documented, low priority): organic refund-pending path hits a journey-gated refund page; some view-model meaning strings (delay/platform, freshness stamps) are English in Hindi mode — fixing needs the frozen `demo-view-models.ts`, report the seam instead of unfreezing.

## 4. Invariants (binding — full text in `BUILD/backlog/00_MASTER_PLAN.md` §1)

The three that keep recurring:
1. **`PAYMENT_UNKNOWN` has one exit: `reconcile`.** Never render unknown as failure, never offer a retry on it.
2. **Never fabricate data.** No hardcoded PNR/train/fare fallbacks (`?? '2847356829'` was eradicated twice — grep for magic values in any new code). Unknown renders its `.meaning`.
3. **Journey-scoped surfaces gate on `demoJourneyActive && frontend.kind === 'ready'`** — this bug shipped SIX times. Any new journey surface must add the gate; `journey-gate.test.tsx` is the pattern.

Also: search grammar (AVAILABLE n) never on booked surfaces — ticket grammar is CNF/RAC/WL. No real org as product/office ("IRCTC Executive Lounge" class of bug). Determinism: no `Math.random()`, no wall clock. Money is integer Paise.

## 5. Wiring facts that cost time (learned the hard way)

- `recordBooking(id, state)` in `session.ts` is what activates a journey; PaymentForm (confirmed path only) and RecoveryPanel (reconciled-confirmed only) call it. It sat uncalled for hours — "Booking confirmed" showed while /journey said no trips.
- Canonical ids: derive via `demoId(...)`/view model, never hardcode. Journey id is `demo_journey_booking-12951`-shaped; booking id `demo_booking_12951`.
- Train URLs need the full id: `/train/demo_train_12951` (bare `12951` correctly 404s).
- Frozen contracts (consume, don't edit; stop and report if a fix seems to need them): `demo-view-models.ts`, `src/domain/**`, `src/mocks/**`, `src/store/session.ts`, `src/i18n/*` (extend keys additively only, exact en/hi parity — a test enforces it), shared `src/components/ui/**`.
- `src/app/%5F_demo` is the URL-encoded folder serving `/__demo` — never rename. `bhartiya-rail-mark.png` filename is deliberate — never rename.
- `_archive/` is superseded (old branding). Never feed it to a builder.

## 6. Browser-verification quirks (production QA)

- Plain synthetic clicks often no-op on React; use `javascript_tool` + `.click()`, and `form.requestSubmit()` for form submits.
- Read state in the NEXT call, never the same evaluation as the click (false negatives otherwise — happened twice).
- Inputs may not exist in the same evaluation as navigation; query on the following call. Inputs have generated ids (`_r_0_`), no names.
- Demo state is localStorage (`yaatri-demo-session`); hard reset = remove key + reload. `/__demo` panel (or 3-tap footer logo) drives scenarios.
- Full judge-path repro that works: reset → Continue as demo → /plan → `requestSubmit` → View details → Book this train → fill `_r_0_` name / number age / `_r_5_` mobile → Continue to review → Continue to payment → `Pay ₹…` → /journey shows CNF card.

## 7. Working agreement

- Verify every builder claim against source before believing it; verify deploys by content on the live URL; run the gate yourself before any push.
- Commit in reviewed logical chunks with real messages; push only on the user's explicit word.
- Test count only grows (433 baseline). Under parallel load 3 suites can time out spuriously — rerun in isolation before suspecting them.

## 8. Doc map (open only as needed)

| Doc | For |
|---|---|
| `BUILD/backlog/00_MASTER_PLAN.md` | Constitution, invariants, wave history |
| `BUILD/SUBMISSION_ASSETS.md` | Video storyboard, 250-word text + attribution flag |
| `BUILD/CODEX_LOG.md` | Verified tool-attribution boundary |
| `docs/backend-handoff.md` | Frontend→backend seams (post-hackathon) |
| `BUILD/01–06_*.md` | Original brief/spec/design/engineering |
