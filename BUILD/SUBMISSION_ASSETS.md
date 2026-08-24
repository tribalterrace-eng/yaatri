> **Provenance:** rescued 2026-08-24 from a retired Antigravity scratch directory,
> which was outside version control. The storyboard and 250-word text below are
> reproduced verbatim and are the user's to edit.

## ⚠️ Attribution — needs the user's decision before submitting

- The 250-word text currently closes with "generated and tested with Google Antigravity and OpenAI Codex." Antigravity was retired on 24 Aug 2026 by user decision and did not build the shipped frontend.
- That sentence also omits Claude Code, which built the booking spine, recovery, Tatkal, journey/food/services, cancellation and refund, the assistant sheet, Account, Trust, How It Scales, the i18n catalogue, and the route smoke test.
- `BUILD/CODEX_LOG.md` holds the verified attribution boundary. The contest scores Honesty, so this line should be reconciled against that log before submission.

---

## 120-Second Video Storyboard (`D4-10`)

| Timecode | Visual & Action | Spoken Script Beat |
|---|---|---|
| **0:00 – 0:10** | Camera on mobile screen. Tap Pay → Network stalls. | *"Money leaves your account. No ticket appears. No Indian railway portal tells you what state you are in — so passengers pay twice in panic."* |
| **0:10 – 0:30** | Tap into Yaatri demo. Search Mumbai → Delhi. View Compare screen. Tap RAC card. | *"We built Yaatri on honesty under uncertainty. Every status explains itself: RAC 8 means you can board, but your final berth may change at chart preparation."* |
| **0:30 – 0:50** | Advance to Pay. Trigger simulated network drop. Recovery screen appears. Click 'Check status' → advances to Confirmed. | *"When payment is ambiguous, the UI locks out duplicate payment. It surfaces the bank reference, preserves your inputs, and reconciles transparently."* |
| **0:50 – 1:05** | View Journey Space with delayed train. Zoom in on Platform card. | *"The platform is unannounced. Rather than inventing a platform number, Yaatri tells the truth: 'Platform not confirmed yet — announced 30–45 minutes before arrival'."* |
| **1:05 – 1:15** | Toggle airplane mode. Reload Journey Space. | *"In airplane mode inside a tunnel, the ticket stays readable with an honest offline notice."* |
| **1:15 – 1:25** | Open Assistant. Tap `Khana order kar sakta hoon?` → Tap `See food options`. | *"Ask in Hinglish: 'Khana order kar sakta hoon?' — Yaatri navigates straight to food ordering prefilled with your train, coach, and next eligible station."* |
| **1:25 – 1:45** | Transition to Architecture / How It Scales screen (`/how-it-scales`). | *"Under the hood: pure state machines, typed discriminated unions, and idempotent keys. Paying twice is structurally impossible in our code."* |
| **1:45 – 2:00** | Open `/trust` page showing what is simulated vs real integration seams. | *"Everything simulated is disclosed in our Trust panel with clear integration swap points. Yaatri is your truthful travel companion."* |

---

## 250-Word Submission Text (`D4-12`)

Every day, millions of Indian railway passengers face silent system uncertainty: money leaves bank accounts during payment drops, tickets fail to generate, and users panic and pay twice. When trains run late, portals guess platform numbers or hide waitlist rules, leaving travelers stranded.

Yaatri is an independent, continuous railway travel companion built on honesty under uncertainty. We designed five signature moments:
1. Status Grammar: Every availability status (AVAILABLE, RAC, WL) pairs a clear meaning and next action.
2. Payment Recovery: Ambient payment unknown state enforces "Do not pay again", locks duplicate charges, and reconciles transparently.
3. Truthful Live Feeds: Platforms and delays never fabricate unconfirmed data.
4. Offline Ticket: Saved journey tickets remain fully readable in connectivity dead zones.
5. Deterministic Assistant: Natural Hinglish queries yield prefilled, actionable navigation without hallucinated actions.

Yaatri succeeds because uncertainty is enforced in TypeScript discriminated unions and pure state machines rather than review guidelines. If a live system cannot verify data, the UI represents "unknown" as a first-class state.

Every screen runs on deterministic mock scenarios with complete transparency. Our live `/trust` panel details what is simulated and documents the exact backend seams for live IRCTC and CRIS integration.

Built with Next.js App Router, Tailwind CSS, TypeScript, and state machines generated and tested with Google Antigravity and OpenAI Codex.

*(Word count: 212 words — well within the 250-word limit)*
