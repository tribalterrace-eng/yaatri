# Yaatri service capability map

Status: planning inventory, read-only audit. This document describes the current prototype; it is not evidence of live provider integration.

## Executive summary

Yaatri has a working deterministic, client-side service-request surface backed by one shared state machine and persisted Zustand state. It does not currently have a service API, provider adapter, dispatch system, live availability feed, station-vendor integration, KYC integration, or kiosk integration. Food and all onboard requests are simulated and must be labelled that way.

## Implemented capabilities

| Capability | Current implementation | Truth boundary |
|---|---|---|
| Onboard service catalog | `src/lib/demo-view-models.ts` `SERVICE_CATALOG`; 14 kinds: cleaning, toilet, water, linen, blanket, pillow, temperature, porter, wheelchair, elderly assistance, medical, security, women’s safety, food | Catalog is deterministic UI metadata, not provider availability |
| Shared request lifecycle | `src/domain/services/machine.ts`: `REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED`, with cancellation before work begins | Local state transition only; no staff dispatch |
| Context attachment | `src/domain/services/types.ts`: journey, PNR, coach, berth, requestedAt, approximate ETA and idempotency key | Context is derived from the demo ticket; does not prove the passenger’s physical location |
| Services UI | `/journey/[id]/services`, `/services`, `ServiceRequestGrid`, `ServiceRequestCard`, shared icons | Requests are created in browser state; no network write |
| Urgent routing grammar | Medical, security and women’s safety are marked urgent and bypass food-style cutoffs | “Sent immediately” is simulated copy; no emergency response guarantee |
| Food ordering | `/journey/[id]/food`, `FoodOrdering`, 12 fixed WebPs, food fixtures, outlet/station mapping, cart, cutoff and shared order state | Outlet menu, stock, cutoff and delivery are deterministic fixtures; order status is timed/simulated |
| Journey context | `src/domain/journey/machine.ts` phases; `SERVICEABLE_PHASES = AT_STATION, ONBOARD`; snapshot has next stop, platform Maybe, freshness and food cutoff | No live position/platform/vendor feed |
| Enquiry/rules | `/account/enquiry`, `SEEDED_ENQUIRIES`, `EnquiryTopicCard` | Seeded explanatory content; citations need ongoing source review |
| Grievances | `/account/grievances`, `GrievanceRecord` and grievance categories/statuses | Local/demo record only; no Rail Madad or government submission |
| Wallet | `/account/wallet`, `WalletLedger`, `WalletState`, wallet state machine, simulated top-up and reconciliation | No bank, UPI, IRCTC wallet or real-money movement |

## Partial or intentionally simulated

- Food is the only station-bound service (`isStationBound('food')`); it uses `foodCutoffMin`, next-stop eligibility and fixed `FOOD_OUTLETS`. There is no live cafe/vendor dispatch, stock, SLA, payment capture or delivery proof.
- Service ETAs are hard-coded advisory values in `ServiceRequestGrid.tsx` (for example cleaning 10 minutes, water 6, porter 12); urgent services use `null`. They are not operational SLAs.
- `src/app/api/assistant/route.ts` can return typed navigation actions for food/services, but it is not a service execution API. The assistant must not submit service, cancellation, TDR, KYC or wallet actions.
- `src/domain/identity/types.ts` defines synthetic `DemoUser`, `PassengerProfile` and `IdentityReadiness` shapes, but no identity/KYC API or verification provider exists.
- Account currently displays hard-coded KYC-like labels (Aadhaar/UIDAI, linked ID, DigiLocker, Tatkal clearance) and a hard-coded wallet/refund summary. These are demo presentation claims and must not be described as verified identity, live IRCTC linkage or real balance.
- `WalletLedger` supports deterministic simulated top-ups and local reconciliation with idempotency keys. It is suitable for checkout-state demonstrations, not a payment product.
- There is no kiosk route, kiosk domain type, kiosk fixture, hardware integration or station self-service contract found.

## Missing capabilities

- Service API routes/provider adapters for create, status, cancel, retry, assignment, SLA, escalation and audit history.
- Live train position, coach/berth validation, station platform, onboard staff dispatch, station vendor inventory and delivery confirmation.
- Real eligibility policy by train, class, coach, station, journey phase, berth and service hours.
- Provider-backed food ordering, menus, allergen data, tax/fee calculation, stock, refund and delivery-partner reconciliation.
- KYC/identity verification, consent, document handling, IRCTC account linking, DigiLocker/UIDAI integration and secure credential storage.
- Wallet funding, withdrawal, bank reconciliation, payment-provider webhooks, refunds and fraud/risk controls.
- Kiosk mode, station-device authentication, offline queueing, printer/receipt, accessibility hardware and operator handoff.
- Cross-device/session persistence and server-side idempotency; current keys are demo-local.

## Journey phase → service eligibility

| Phase | Services to show | Rule |
|---|---|---|
| `UPCOMING`, `PREPARING` | Planning/help only; no onboard dispatch | Allow ticket/account/enquiry preparation. Do not imply staff can reach a future train. |
| `AT_STATION` | Cleaning, toilet, water, linen/blanket/pillow, temperature, porter, wheelchair, elderly assistance, medical, security, women’s safety; food only when an eligible upcoming stop/outlet exists | Attach confirmed journey/coach/berth; show freshness and exact simulated status. |
| `ONBOARD` | Same onboard set; food until the next eligible stop cutoff | Use next-stop and cutoff fields; no order after cutoff. |
| `ARRIVING` | Safety/medical/assistance only when context supports it; food generally closed unless an eligible stop rule says otherwise | Never invent platform, staff ETA or arrival certainty. |
| `COMPLETED`, `CANCELLED` | History, grievance, refund/enquiry only | Do not present active onboard dispatch or food as available. |

The current implementation gates the service route through `demoJourneyActive`, active journey identity, confirmed CNF/RAC seat, and `SERVICEABLE_PHASES`; phase-specific UI refinement should preserve these gates.

## Unsafe-to-claim statements

- “A porter/cleaner/doctor/security officer has been dispatched” — only a local `REQUESTED` state exists.
- “Food is available on this train,” “onboard cafe,” “cafe car,” “restaurant car,” or “delivery is guaranteed” — only fixed station outlets and simulated food orders exist. Do not infer an onboard cafe from the food UI.
- “A meal will arrive at your berth” — current fixture semantics are delivery at an eligible station stop.
- “KYC verified,” “Aadhaar/UIDAI verified,” “DigiLocker synced,” “IRCTC linked,” or “Tatkal clearance” — current account labels are not provider-backed evidence.
- “Wallet balance is real,” “instant refund,” “bank reconciliation complete,” “payment succeeded,” or “money was credited” — wallet/payment states are simulated.
- “139/Rail Madad/government system notified” — no outbound government or Rail Madad API exists.
- Any exact live platform, service SLA, stock level, vendor rating or emergency response time.

## Recommended shared contract for future adapters

Keep the existing domain shape and extend it rather than creating service-specific cards:

```ts
interface ServiceCapability {
  kind: ServiceKind;
  eligibility: 'ELIGIBLE' | 'INELIGIBLE' | 'UNKNOWN';
  reason: string;
  phase: JourneyPhase;
  journeyId: DemoId<'journey'>;
  pnr?: string;
  coach?: string;
  berth?: number;
  stationCode?: StationCode;
  availableUntil?: IsoInstant;
  source: 'SIMULATED' | 'PROVIDER' | 'USER';
  sourceUpdatedAt: IsoInstant;
  confidence: 'KNOWN' | 'UNCERTAIN' | 'UNKNOWN';
}

interface ServiceRequestEnvelope extends ServiceCapability {
  requestId: DemoId<'service'>;
  idempotencyKey: string;
  state: ServiceState;
  requestedAt: IsoInstant;
  assignedAt?: IsoInstant;
  completedAt?: IsoInstant;
  etaMin?: number | null;
  providerReference?: string;
  updates: readonly { at: IsoInstant; state: ServiceState; message: string }[];
}
```

Required future API operations: `capabilities(journeyContext)`, `create(request)`, `getStatus(requestId)`, `cancel(requestId)`, and `reconcile(idempotencyKey)`. Provider responses must carry source, freshness, confidence and explicit unknowns. Urgent requests need escalation/contact metadata, but UI must never claim emergency coverage without a provider response.

## Reuse map

- State/transition: `src/domain/services/machine.ts`, `src/domain/shared/machine.ts`.
- Request contract: `src/domain/services/types.ts`; food specialization: `src/domain/food/types.ts`.
- Journey gating/context: `src/domain/journey/machine.ts`, `src/domain/journey/types.ts`, `src/lib/demo-view-models.ts`.
- UI: `src/app/journey/[id]/services/ServiceRequestGrid.tsx`, `src/app/journey/[id]/food/FoodOrdering.tsx`, `src/components/journey/ServiceRequestCard.tsx`, `src/components/rail/{Freshness,StatusExplained,RailProgress}.tsx`.
- Persistence: `src/store/session.ts` (`serviceRequests`, `foodCart`, `wallet`, `enquiries`).
- Fixtures: `src/mocks/fixtures/food.ts`, `src/mocks/fixtures/enquiry.ts`, `src/mocks/scenarios/*`, train `foodDelivery` flags.
- Existing API seam: current `/api/*` routes demonstrate envelope/idempotency patterns, but no service endpoint exists. Add a service route only after the contract is approved.
- Safety/audit: `src/domain/grievance/types.ts`, `/account/grievances`, `/account/enquiry`, `/trust` and `BUILD/03_DESIGN.md` truthfulness rules.

## Kiosk concept status

No kiosk capability is implemented. If later approved, treat kiosk as a separate client mode over the same read/request contracts: short-lived device/session identity, accessibility-first large targets, offline queue with visible pending state, receipt/printer seam, operator escalation and no local storage of real KYC/payment secrets. It must not be introduced as an implied current feature.
