# 01 — Brief

Why we are building, what wins, and what gets us disqualified.

---

## 1. The contest

**Build What Moves India** — an independent builder initiative by Varun Mayya in partnership with OpenAI. Not a government hackathon. No promise of adoption.

**The ask:** pick one real problem you have personally hit on an Indian public-service website. Build a simpler, clearer, more useful way to solve it. IRCTC is named as an example.

### Dates

| Milestone | Date |
|---|---|
| Round 1 submission closes | **28 Aug 2026, 20:00 IST** — no grace period |
| Top 250 reviewed by team + OpenAI | 28 Aug – 1 Sep |
| One week of mentorship (WhatsApp, 5 mentors) | 1 – 7 Sep |
| Resubmit improved build | 7 Sep 2026 |
| Top 10 announced | 8 – 12 Sep |
| Finals, Bengaluru, filmed | 12 Sep 2026 |

### Prizes

- **Top 10** — a year of Codex Pro + a Codex Micro
- **Top 3** — the above + a MacBook
- **Winner** — the above + a trip to San Francisco (visa permitting)

### Eligibility

18+. Solo or a team of two.

**We are entering solo (D10).** Practical consequences: the partner-email field stays **blank**, only one registration exists, and **you present the video alone**. The registration email is your identity for the entire contest — submit from that exact address. A mismatch can cost the entry, and entries cannot be moved to another address.

---

## 2. Submission requirements — the actual deliverable

Four things. Round 1 is scored on these, not on your repo.

1. **A live public browser link.** Opens without requesting access. Reviewers will not download an app, will not clone a repo, will not request permissions. If the project needs a login, supply **mock** credentials. Never a real password.
2. **One video, maximum 2 minutes.** Minute 1: demo it as a citizen. Minute 2: how you built it and why you made those choices.
3. **A summary under 250 words.** What it is, and why it is better than the current experience.
4. **Partner's registered email** — **blank, we are solo.**

> **This reframes the whole project.** The deliverable is not "an app." It is *a link that works in a stranger's browser, plus two minutes of film, plus 250 words.* Every build decision should be judged against whether it improves one of those four artifacts. A feature that cannot appear in the video and cannot be reached in 90 seconds from a cold URL is, for Round 1 purposes, invisible.

---

## 3. How it is judged

Six criteria, stated by the organizers:

| Criterion | The question | Where we win it |
|---|---|---|
| **Problem** | Is this a real and important user problem? | Payment debited / no ticket. Waitlist blindness. Both are near-universal in India and neither is designed for today. |
| **Working build** | Does the main journey actually work? | One deterministic path: cold URL → booked → travelling → problem → resolved. No dead ends. |
| **Usability** | Is it simpler, clearer, more accessible? | Railway code + plain meaning + next action, on every status. 360px first. |
| **Product thinking** | Are the choices thoughtful and well explained? | Minute 2 of the video. The Trust Panel. The one-primitive-many-services pattern. |
| **End-to-end thinking** | Does it address backend, infrastructure and process — not just the interface? | State machines, idempotency, reconciliation, the "How this scales" surface. **This is the criterion most entries will fail.** |
| **Honesty** | Are limitations, mock data and dependencies clearly disclosed? | The Trust Panel — a first-class product surface, not a footnote. **This is the criterion most entries will forget entirely.** |

**From the founder's own framing:** the focus is on *creative ideas, interfaces and interactions* rather than code volume, and reviewers test the **citizen-facing** side, not an admin panel.

Reconcile that with "end-to-end thinking" like this: **do not build an admin console. Do make the backend thinking visible and explain it.** A one-screen architecture surface inside the product plus 30 seconds in the video satisfies the criterion at roughly 1% of the cost of actually building an operator console.

**Explicit warning from the FAQ:** *"Will visual design alone win? Good design matters, but it is not enough."* And: *"Every feature you demo must work. If you present it on stage, show it working; do not rely on an explanation."*

---

## 4. Hard rules — do not break these

### Required

- The prototype **must be built with Codex.** Not optional. From the FAQ: *"Is Codex mandatory? Yes, for the prototype submitted to this hackathon."* Codex must be **meaningfully involved**, and the submission must explain how it contributed. Other tools and libraries are permitted if you have the right to use them **and disclose them**.
- All data, accounts, payments, OTPs and backends are **mocked or synthetic**.
- The build must be **made for this hackathon.** Starter templates and open-source components are fine if licensed and disclosed.

### Forbidden

- Touching, testing or interfering with any live government system.
- Reverse-engineering private systems or using undocumented private APIs.
- Scraping personal or restricted data.
- Real Aadhaar numbers, PAN details, passwords, OTPs, payment details or health data.
- **Presenting the prototype as an official government product.**
- **Using government logos in a way that suggests approval or partnership.**
- Submitting an old project with cosmetic changes.
- Shipping code, assets or data you do not have the rights to.

---

## 5. Branding — decided, and why

**Decision (24 Aug, confirmed):** the product is **Yaatri**, described as *an independent companion for Indian Railways passengers*. The railway visual world stays. The institutional identity goes.

That distinction is the whole point, so hold onto it:

| Keep — this is context | Remove — this is impersonation |
|---|---|
| Navy `#17324D` + Signal Orange `#F26A2E` | The भारतीय रेल / INDIAN RAILWAY logotype lockup as *our* mark |
| The swoosh/track motif, used as Yaatri's own mark | The Ashoka Chakra on the assistant mascot's cap |
| Train and station photography, Vande Bharat livery included | "INDIAN RAILWAY" on the mascot's chest |
| Real train numbers and names in fixtures (12951 Rajdhani etc.) | "Order through IRCTC eCatering" as if we were IRCTC |
| Berth schematics, class codes, PNR format, railway grammar | Any framing that reads as an official or endorsed product |

Naming the railway to say *what you work with* is fine. Wearing its logo to say *who you are* is not. Yaatri is a companion for Indian Railways travel; it is not Indian Railways.

**Why this was not optional.** The brand work already produced would, shipped unchanged, sit directly on the wrong side of two explicit rules.

**What exists today:**

- A logo lockup reading **भारतीय रेल / INDIAN RAILWAY** with a tricolour-swoosh train mark, produced in hero, symbol, app-icon, favicon and stacked variants.
- Hero posters carrying that lockup with the strapline *"Your Journey, Our Priority."*
- An assistant mascot wearing a stationmaster's cap bearing the **Ashoka Chakra**, with "INDIAN RAILWAY" on its chest.
- A food menu sheet whose footer reads *"Order through IRCTC eCatering."*

**Why that is a problem:** *भारतीय रेल* is the literal official Hindi name of Indian Railways. Combined with a railway logotype, the national wheel, and an IRCTC service reference, a reviewer opening the live link cannot tell this is an independent prototype. That is precisely the outcome the rules forbid — and it is also the honesty criterion working against us.

**The changes, in full — this is task `D3-11`:**

| Change | From | To |
|---|---|---|
| Name | Bhartiya Rail / Indian Railway | **Yaatri** (यात्री) |
| Mark | Railway logo lockup | Yaatri wordmark + the existing swoosh, no Devanagari government name |
| Mascot | Cap with Ashoka Chakra, "INDIAN RAILWAY" on chest | Same mascot, plain navy cap, no national emblem, no chest wordmark |
| Food footer | "Order through IRCTC eCatering" | "Simulated catering partner — demo data" |
| Every page footer | — | *"Yaatri is an independent hackathon prototype and a companion for Indian Railways passengers. Not affiliated with, endorsed by, or connected to Indian Railways or IRCTC. All data is simulated."* |
| Train photography | Coaches liveried "INDIAN RAILWAY" | **Keep.** Depicting real trains is fine — it is logo-as-our-identity that is the problem, not the existence of trains. |
| Train numbers and names | 12951 Mumbai Rajdhani etc. | **Keep.** Naming real trains is descriptive, and it makes the fixtures feel true. |

**"Yaatri" is also the better product name.** The thesis is that a passenger should never have to know which railway department owns a service. Naming the product after the *institution* contradicts that. Naming it after the *passenger* states it. The tagline follows for free: **"Your journey, end to end."**

Palette, icon pack, berth schematics, food photography and hero imagery all survive untouched. This is a wordmark swap and a find-replace, not a redesign.

---

## 6. The product

### Thesis

> **Yaatri turns a railway ticket into one continuous journey.**
>
> Plan → Compare → Book → Pay → Ticket → Travel → Eat / Ask / Get help → Resolve → History.
>
> The passenger never has to learn which portal owns PNR, catering, cancellation, TDR, live status or grievance. The product exposes *intent* and keeps railway rules and complexity underneath.

### The problem, stated as a judge would want to hear it

Booking a train in India is not one experience. It is six disconnected ones — IRCTC for tickets, a different flow for PNR, eCatering for food, NTES for running status, Rail Madad for complaints, a bank statement for refunds. Each one asks you to re-identify yourself and re-explain your journey. And they are at their worst at exactly the moments that matter most:

- **Money left your account. No ticket appeared.** No portal will tell you what state you are in. So people pay twice.
- **You are WL 12.** Nobody will tell you what that means for your evening, and the chart prepares four hours before departure with no warning.
- **Your train is three hours late and you do not know which platform.** So the app invents one, or shows nothing.
- **You cancelled six days ago.** Where is the money? "Processing."

Every one of those is a *state visibility* failure, not a feature gap. That is the product's angle: **a railway product that tells the truth about what state you are in, and always names the next safe action.**

### The five signature moments

These are what we are actually being scored on. Each is a beat in the two-minute video.

1. **Comparison you can read.** Every train row carries the code *and* the meaning. `RAC 8 — You can board. Your final berth may change.` Switch class, quota and date without losing your search.
2. **Payment uncertainty, handled.** Money debited, booking state unknown. We show the transaction reference, the true state, what is preserved, an explicit *do not pay twice*, and a reconciliation timeline that resolves in front of the judge. We never call `UNKNOWN` a failure.
3. **A ticket that works with no network.** The Journey Space ticket is cached and renders in airplane mode. Indian long-distance routes lose signal for hours; every existing app fails there. Turning on airplane mode on stage is the demo's best 8 seconds.
4. **Honest waitlist confidence.** `WL 12 — Likely to confirm. Based on this train's last 30 days.` With a stated basis, a confidence level, and a pre-arranged Plan B if the chart goes against you. Never a fake guarantee.
5. **An assistant that opens the interface, not a chat log.** Ask `Khana order kar sakta hoon?` and get a **See food options** button that lands you in the real food UI, prefilled with your train, coach and next eligible stop. High-consequence requests always open native confirmation. Works with the AI key removed.

### What we are deliberately not building

Explore, tourism, hotels, buses, loyalty, wallet ledger, multi-city, return journeys, deep TDR, standalone enquiry pages, an admin console, and any real integration. Cut before any of the five signature moments is weakened.

---

## 7. Submission-day checklist

Run this Friday morning. Every line is a rule, not a nicety.

**The link**
- [ ] Public URL loads in a fresh incognito browser with no login and no permission prompt
- [ ] Loads at 360×800 without horizontal scroll
- [ ] Demo entry is one tap from the landing screen
- [ ] Mock credentials are shown on-screen and also pasted into the form
- [ ] Full judge path completes twice from a fresh reset without a console error
- [ ] Trust Panel is reachable from every screen
- [ ] Independence disclaimer visible in the footer of every page
- [ ] No Ashoka Chakra, no भारतीय रेल logotype lockup, no "IRCTC" used as our own service name
- [ ] Every page footer carries the independence line
- [ ] No API key in client bundle (`grep -r "sk-" .next/` returns nothing)
- [ ] Assistant still answers the five prepared questions with the AI key removed

**The video (≤ 2:00)**
- [ ] 0:00–1:00 — citizen demo, no narration about code
- [ ] 1:00–2:00 — how it was built, why those choices, **how Codex contributed**, what is mocked
- [ ] Airplane-mode ticket moment is in minute 1
- [ ] Public link, no access request

**The 250 words**
- [ ] Names the specific problem and who has it
- [ ] Says what is better and why
- [ ] States plainly what is real and what is mocked
- [ ] Discloses Codex, the OpenAI model, and every other tool used
- [ ] Under 250 words — counted, not estimated

**Admin**
- [ ] Submitted from the exact registered email
- [ ] Partner-email field left **blank** — solo entry
- [ ] Submitted by **18:00 IST**, not 19:59

---

## Sources

- [Builder brief — Build What Moves India](https://buildwhatmovesindia.com/brief)
- [FAQ — Build What Moves India](https://buildwhatmovesindia.com/faq)
- [OpenAI backs 'Build what moves India' hackathon — Storyboard18](https://www.storyboard18.com/digital/varun-mayya-openai-launch-hackathon-for-indias-public-services-ws-l-107276.htm)
- [Build What Moves India: OpenAI Public UX Hackathon — explainx.ai](https://explainx.ai/blog/build-what-moves-india-openai-hackathon-public-websites-august-2026)
- Announcement video (user-supplied summary): https://www.youtube.com/watch?v=NjKwtdv9WPs
