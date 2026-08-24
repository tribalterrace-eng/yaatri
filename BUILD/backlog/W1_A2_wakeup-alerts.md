# A2 — Wake-up Alerts

**Wave 1. Runs in parallel with A1, A3, and B1. Read `BUILD/backlog/00_MASTER_PLAN.md` §1 first — its constitution is binding.**

---

## Why this exists

Passengers sleeping on night trains risk missing their arrival station. The concept board assistant screen features a prepared request: *"Wake me up before destination"*. Assets `WakeUpAlarmIcon` and `BellAlertIcon` are drawn and ready in `src/components/icons/`.

### Honesty Invariant (Constitution §1, Invariant 4 & 7)
- **Honest capability disclosure**: The app cannot guarantee push notifications if background execution or notification permissions are missing. The UI must plainly disclose that alarms ring while the tab is active in the browser, with a simulated alert banner and audio chime trigger.
- **Deterministic trigger**: Alarms calculate remaining minutes deterministically from `session.clockMin` against the arrival schedule offset.

## Files you own

- `src/components/journey/WakeUpAlertCard.tsx` — new component allowing passenger to pick lead time (15 min, 30 min, 45 min), set/dismiss the alert, and view the active alarm state.
- `src/app/journey/[id]/WakeUpModal.tsx` — new modal/sheet triggered from the Journey Detail action bar or assistant quick link.
- `src/app/journey/[id]/JourneyDetailClient.tsx` — embed the `WakeUpAlertCard` in the journey timeline.
- `tests/unit/wakeup-alerts.test.tsx` — new unit test file.

## Files you read (frozen by Wave 0)

- `src/store/session.ts` — `session.wakeUpAlerts`, `upsertWakeUpAlert`, `setWakeUpAlerts`.
- `src/domain/booking/types.ts` — `WakeUpAlert` interface.
- `src/i18n/en.json`, `src/i18n/hi.json` — `wakeup.*` keys.
- `src/components/icons/` — `WakeUpAlarmIcon`, `BellAlertIcon`.

## Gate & Verification
```bash
npm run lint && npm run typecheck && npx vitest run && npm run build
```
- Tests assert:
  1. Alert can be configured and persisted in session.
  2. Alert triggers active state when simulated clock reaches lead-time threshold.
  3. Honest disclosure copy renders without false push notification claims.
