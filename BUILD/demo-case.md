# Canonical demo case — Journey Control continuity

**Status:** approved synthetic demo ledger for Rail Signal references and future scoped implementation tasks.
**Boundary:** every identifier, service state, time, availability and outcome below is deterministic prototype data. This is not a PNR record, timetable, booking, station map, provider response or operator integration.

## Purpose

Use one coherent Journey Case to demonstrate Yaatri's incremental redesign of a railway journey system: Home identifies a change, Journey Control explains the impact and preserves choice, and Services prepares contextual help. A builder may change only presentation copy or values that a matching deterministic fixture actually supplies; it must not copy this ledger into a live-data claim.

## Case identity and passenger context

| Field | Canonical synthetic value | Truth condition |
| --- | --- | --- |
| Journey Case | `demo_case_mumbai_delhi_dehradun_01` | Local deterministic case; label **Simulated for prototype** wherever the case influences a decision. |
| Passenger | `demo_passenger_meera_01` | Fictional demo identity; never a verified profile. |
| Ticket/PNR reference | `demo_pnr_MDD_48271` | Demo-only ticket reference, not a lookup key. |
| Seat context | `CNF · coach D2 · berth 31` | Fixture context only; never proof of a real berth or physical location. |
| Travel preference | Hindi/Hinglish available; passenger has selected **reduced walking and step-free transfer preference**. | A declared preference, not a guarantee that either station route is accessible. |
| Assistance preference | Luggage/porter help before boarding and at final arrival; no medical or safety request is active. | A preference. Any request still requires supported capability and native confirmation. |
| Case source | `SIMULATED` · `demo_disruption_transfer_v1` | Never display as provider, railway or live feed. |
| Case freshness | `updatedAt: demo_clock + 2 min` | A scenario-clock value, not a real observation timestamp. |
| Case confidence | `UNCERTAIN` for transfer viability; `UNKNOWN` for platform, exit side, station route and staff availability. | Preserve labels; unknown does not become a recommendation. |

## Journey graph

| Node | Canonical synthetic value | State and evidence |
| --- | --- | --- |
| Leg 1 | `demo_train_mum_del_101` · Mumbai Central → New Delhi · planned arrival 10:10 | Current observed scenario delay: **+38 min**. Source `SIMULATED`; observed time is scenario-derived. Platform and arrival-side are `UNKNOWN`. |
| Transfer | New Delhi self-transfer · planned window 50 min · revised window 12 min after the simulated delay | `UNCERTAIN`: walking duration, platform, lift/elevator route and connection protection are unknown. Do not call it protected or accessible. |
| Leg 2 | `demo_train_del_ddn_204` · New Delhi → Dehradun · planned departure 11:00 | Original plan unchanged. Ticket/seat continuation is `UNKNOWN` until a native simulated comparison record says otherwise; do not imply rebooking. |
| Linked return | `demo_return_ddn_mum_01` · later Dehradun → Mumbai journey, linked to this case | No selected outbound change exists, so return impact is **Not assessed yet** rather than “unaffected.” Never modify it silently. |

## Case attention and decision record

| Field | Canonical state |
| --- | --- |
| Attention state | `DISRUPTED` — the first-leg delay may make the self-transfer tight. |
| Impact statement | “Your Delhi transfer may be tight. The remaining transfer window is 12 minutes in this simulated case.” |
| Safe recommendation | “Compare safe options” is a Tier 1 preparation action. It opens native comparison/recovery context and does not change either leg. |
| Decision record | `original_plan: preserved`; `selected_plan: none`; `last_proposal: demo_plan_b_transfer_01`; `confirmation: none`. |
| Plan B limitation | Availability, fare, inventory, ticket change, protection, cancellation and return consequence are `UNKNOWN` until an approved deterministic native flow provides them. |

## Phase-aware service eligibility

| Need | Current case result | Required native behavior |
| --- | --- | --- |
| Porter before Mumbai boarding | `ELIGIBLE` only in the simulated PREPARING phase; fee, meeting point and ETA are `UNKNOWN`. | Open the reusable request sheet with case context. Show price/meeting point unknown and require explicit confirmation. |
| Transfer accessibility help in Delhi | `UNKNOWN`: no confirmed platform, station route, lift/elevator or assistance capability. | Explain the uncertainty; provide only an actually configured help route. Do not promise staff or route access. |
| Food | `UNKNOWN` until a fixture supplies confirmed ticket, eligible stop/outlet, cutoff and connectivity. | Keep food as a separate native route; do not show a cafe/provider promise. |
| Water/cleaning/comfort | Not requestable until a fixture establishes the ONBOARD phase and necessary context. | Do not surface as immediately available during the transfer. |
| Porter at Dehradun arrival | `UNKNOWN` until destination capability/cutoff is supplied. | May be suggested at the appropriate phase, then uses the same native confirmation sheet. |
| Medical, security, women’s safety | No active need or provider capability. | Remain visually and behaviorally separate from commerce. Native urgent guidance may not claim dispatch or response. |

## Exact cross-surface handoffs

| From | What is shown | Native handoff | What must remain true |
| --- | --- | --- | --- |
| **Home** | One active Journey Case card: Mumbai → Delhi → Dehradun, **Simulated**, +38 min first leg, “transfer may be tight,” 12-minute uncertain transfer, and one primary **Open journey control** action. | Opens the selected case in Journey Control, not a new chat or new journey. | Preserve case ID, source/freshness, CNF demo context, original itinerary and unknown platform/access values. |
| **Journey Control** | Two-leg graph, impact-first disruption card, evidence/limits, original-plan decision record and reversible Plan B. | **Compare safe options** opens a closed native comparison/recovery view. **Get station help** opens only a configured native help/service view. | No silent itinerary/return change, no generated URL, no live PNR/timetable claim, and no assistant-executed protected action. |
| **Services** | The same case context, current phase and freshness; at most one relevant recommendation. During PREPARING it may show porter-before-boarding eligibility with unknown fee/meeting point. | Opens the reusable porter request sheet with read-only `demo_pnr_MDD_48271`, D2/31 and Mumbai context. | Confirmation creates only a simulated local request. No staff dispatch, platform, ETA, payment or provider claim. |
| **Return handoff** | If a future native comparison creates a selected simulated outbound option, show that a linked return needs review. | Opens return detail/review only when that native route exists. | “Not assessed yet” remains until a typed case update; never show “not affected” by default. |

## Rendering invariants

- The case label, source/freshness and confidence/unknown labels travel with all consequence-bearing cards.
- Times and IDs use tabular numerals; state never relies on colour alone.
- Use the original route-and-waypoint identity and assistant SVG glyph only; do not use retired marks, avatars, institutional marks, literal flags or tricolour status treatment.
- The same synthetic case may be shown at Home, Journey Control and Services, but each surface shows only the information needed for its phase.
- If a fixture cannot supply a canonical field, render `Unknown` or remove the unsupported action; do not fill with the sample value from a PNG.
