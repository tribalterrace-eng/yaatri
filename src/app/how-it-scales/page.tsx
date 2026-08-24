import Link from 'next/link';

interface Machine {
  readonly name: string;
  readonly file: string;
  readonly states: string;
  readonly rule: string;
}

const MACHINES: readonly Machine[] = [
  {
    name: 'Booking / payment',
    file: 'domain/booking/machine.ts',
    states: 'DRAFT → QUOTED → PAYMENT_PENDING → CONFIRMED, with PAYMENT_FAILED, PAYMENT_UNKNOWN → RECONCILING → CONFIRMED / REFUND_PENDING, and INVENTORY_LOST as first-class states.',
    rule: 'PAYMENT_UNKNOWN accepts exactly one event, reconcile. There is no table entry from PAYMENT_UNKNOWN to PAYMENT_FAILED — a screen cannot call an unresolved payment "failed" because the domain will not produce that state, full stop.',
  },
  {
    name: 'Journey phase',
    file: 'domain/journey/machine.ts',
    states: 'UPCOMING → PREPARING → AT_STATION → ONBOARD → ARRIVING → COMPLETED, plus CANCELLED.',
    rule: 'Every surface (Home, the ticket, Services, the assistant) reads this one phase to decide what to show — there is no second, screen-local notion of "where the passenger is".',
  },
  {
    name: 'Chart',
    file: 'domain/resolve/machine.ts',
    states: 'CHART_PENDING → CHART_PREPARING → CHART_CONFIRMED / CHART_RAC / CHART_WAITLISTED.',
    rule: 'A still-waitlisted ticket after charting triggers an automatic refund path — the state machine encodes that consequence, not a screen.',
  },
  {
    name: 'Cancellation',
    file: 'domain/resolve/machine.ts',
    states: 'NONE → CANCEL_REQUESTED → CANCELLED / PARTIALLY_CANCELLED → MODIFIED_TICKET.',
    rule: 'Partial cancellation reissues a modified ticket without resetting the remaining passengers\' own CNF/RAC/WL status — that survival is structural, not a UI patch.',
  },
  {
    name: 'Refund',
    file: 'domain/resolve/machine.ts',
    states: 'NONE → REFUND_REQUESTED → REFUND_APPROVED → BANK_PROCESSING → REFUNDED.',
    rule: 'An open refund (anything short of REFUNDED) keeps surfacing on Home and Trips even after the journey itself is COMPLETED.',
  },
  {
    name: 'Service request',
    file: 'domain/services/machine.ts',
    states: 'REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED, or CANCELLED.',
    rule: 'One machine, nine services (food excepted, which also uses it) — a tenth service is a fixture entry, not a new state machine.',
  },
];

export default function HowItScalesPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">How this would actually scale</h1>
        <p className="mt-2 text-[15px] leading-6 text-slate">
          Everything on this page is real engineering thinking about a system this prototype does not run. Nothing
          here is an admin console — it is the architecture story: the state machines that already exist in this
          codebase, why double-charging is structurally impossible, how a real reconciliation loop would work, where
          the mock boundary sits today, the offline strategy, and what genuinely breaks at Indian Railways scale.
        </p>
      </div>

      <section aria-label="State machines" className="rounded-xl border border-divider bg-white p-4">
        <h2 className="text-lg font-semibold text-navy">The state machines</h2>
        <p className="mt-2 text-sm leading-6 text-slate">
          Every operational status in Yaatri — availability, payment, journey phase, chart, cancellation, refund,
          service requests — is produced by one of six small, explicit machines
          (<code className="rounded bg-canvas px-1 py-0.5 text-[13px]">domain/shared/machine.ts</code> defines the
          shared primitive). A screen may request a transition; it can never assign a status string directly. Every
          machine rejects an undeclared transition by throwing, and every transition table is validated at module
          load, not left to code review.
        </p>
        <div className="mt-4 flex flex-col gap-4">
          {MACHINES.map((machine) => (
            <div key={machine.name} className="rounded-lg bg-canvas p-3">
              <p className="text-sm font-semibold text-navy">
                {machine.name} <span className="font-normal text-slate">· {machine.file}</span>
              </p>
              <p className="mt-1 text-sm leading-6 text-slate">{machine.states}</p>
              <p className="mt-1 text-sm leading-6 text-ink">{machine.rule}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Idempotency" className="rounded-xl border border-divider bg-white p-4">
        <h2 className="text-lg font-semibold text-navy">Idempotency — why double-charging cannot happen</h2>
        <p className="mt-2 text-sm leading-6 text-slate">
          Every payment attempt carries an idempotency key, and outcomes are derived deterministically from that key
          (<code className="rounded bg-canvas px-1 py-0.5 text-[13px]">mocks/scenarios/derive.ts</code>: the PNR and
          transaction reference are both a stable hash of the key, never a randomly generated value). The real
          design principle this stands in for: a payment write should be keyed, not counted. A server that receives
          the same idempotency key twice — because a request timed out and the client retried, or because a judge
          mashed the Pay button — must look up the existing outcome for that key and return it, rather than
          attempting a second charge or minting a second ticket. There is structurally nothing “second” for a repeat
          key to create, because the key is the identity of the attempt, not a label on it.
        </p>
        <p className="mt-2 text-sm leading-6 text-slate">
          That is also why the recovery screen (<code className="rounded bg-canvas px-1 py-0.5 text-[13px]">/book/[draftId]/recovery</code>)
          only ever offers <em>Check status</em>, never a second Pay button, while a payment is unresolved — retrying
          the write is safe because it is idempotent, but re-showing the payment FORM is not, because the passenger
          re-entering payment details assumes a new attempt is needed when one may already be in flight.
        </p>
      </section>

      <section aria-label="Reconciliation" className="rounded-xl border border-divider bg-white p-4">
        <h2 className="text-lg font-semibold text-navy">The reconciliation model</h2>
        <p className="mt-2 text-sm leading-6 text-slate">
          <code className="rounded bg-canvas px-1 py-0.5 text-[13px]">PAYMENT_UNKNOWN</code> exists because a payment
          gateway callback can be delayed, dropped, or arrive out of order relative to the passenger closing the app
          — the honest state, until the outcome is known, is “we are checking”, never “failed”. A real
          implementation resolves this two ways at once: a webhook from the payment gateway/bank that updates the
          booking the moment the outcome is known, and a periodic sweep job that queries the gateway directly for
          every booking still sitting in <code className="rounded bg-canvas px-1 py-0.5 text-[13px]">PAYMENT_UNKNOWN</code> past
          some threshold, in case the webhook itself was lost. Both paths call the exact same idempotent
          “reconcile with outcome X” operation the machine already models as
          <code className="rounded bg-canvas px-1 py-0.5 text-[13px]"> reconciledConfirmed</code> /
          <code className="rounded bg-canvas px-1 py-0.5 text-[13px]"> reconciledRefundPending</code>, so it does not
          matter which path wins the race — the second caller finds the booking already resolved and does nothing.
        </p>
      </section>

      <section aria-label="Adapter seams" className="rounded-xl border border-divider bg-white p-4">
        <h2 className="text-lg font-semibold text-navy">Where the mock boundary sits</h2>
        <p className="mt-2 text-sm leading-6 text-slate">
          <code className="rounded bg-canvas px-1 py-0.5 text-[13px]">src/lib/demo-view-models.ts</code> is the
          single seam. It exports one function, <code className="rounded bg-canvas px-1 py-0.5 text-[13px]">getDemoFrontendState</code>,
          that turns session and scenario state into the exact typed shape every screen renders. Every route in this
          app reads that shape and nothing else — no route imports a fixture or a scenario file directly. That means
          a real backend integration does not touch a single screen: it implements a service that returns the same
          <code className="rounded bg-canvas px-1 py-0.5 text-[13px]"> DemoFrontendState</code> shape from real data —
          PRS inventory instead of <code className="rounded bg-canvas px-1 py-0.5 text-[13px]">mocks/scenarios/scenarios.ts</code>,
          a payment gateway instead of the scripted <code className="rounded bg-canvas px-1 py-0.5 text-[13px]">PaymentScript</code>,
          a live running-status feed instead of the scripted delay — and the frontend keeps working, unmodified,
          because it was never told which one it was talking to.
        </p>
        <p className="mt-2 text-sm leading-6 text-slate">
          The Trust page lists this domain by domain. The short version: identity, availability, fare, payment, live
          position, food and refund each need one real provider behind this same seam; the assistant needs a model
          behind the same closed intent allowlist it already enforces.
        </p>
      </section>

      <section aria-label="Offline strategy" className="rounded-xl border border-divider bg-white p-4">
        <h2 className="text-lg font-semibold text-navy">Offline strategy</h2>
        <p className="mt-2 text-sm leading-6 text-slate">
          The product already separates two kinds of truth: a ticket, which is a fact you own the moment it is
          issued, and live status, which is a claim with an age (the <code className="rounded bg-canvas px-1 py-0.5 text-[13px]">Observed&lt;T&gt;</code> type
          — every time-sensitive value carries its own freshness). That split is exactly what an offline strategy
          needs. The ticket itself is cached the moment it is confirmed and stays readable with no network at all,
          in coach, on a train with no signal. Anything live — delay, next station, platform — renders from the last
          value it had, visibly labelled with when it was last updated, and turns honest the moment it goes stale
          rather than silently pretending to be current. Reconnection triggers a background revalidation, not a
          blocking spinner over the ticket the passenger already has.
        </p>
      </section>

      <section aria-label="National-scale risks" className="rounded-xl border border-divider bg-white p-4">
        <h2 className="text-lg font-semibold text-navy">What breaks at 2.3 crore passengers a day</h2>
        <ul className="mt-2 flex flex-col gap-3 text-sm leading-6 text-slate">
          <li>
            <strong className="text-ink">Tatkal at 10:00:00.</strong> The entire day&apos;s demand for a route lands
            in the same one-second window against the same small pool of berths. That is a thundering-herd problem
            no amount of general web scaling fixes on its own — it needs a queue in front of the booking write path
            (admit requests at a controlled rate, not first-packet-wins), inventory held in a fast, single-writer
            store per train/date/class/quota rather than a general relational table, and a client that is honest
            about queue position rather than a frozen spinner.
          </li>
          <li>
            <strong className="text-ink">Inventory correctness under contention.</strong> Two passengers can never
            be sold the same last berth. That means the seat decrement and the booking write must be one atomic
            operation (or a compare-and-swap loop with the seat count) per train/date/class/quota — not “check
            availability” then “write the booking” as two separate calls, which is exactly the gap that oversells.
          </li>
          <li>
            <strong className="text-ink">Hot partitions.</strong> A handful of routes and dates (long weekends,
            festival travel) take a wildly disproportionate share of traffic. Sharding or partitioning by train and
            date, with those specific hot keys able to scale independently, matters more than raw cluster size.
          </li>
          <li>
            <strong className="text-ink">Read/write asymmetry.</strong> Availability is checked orders of magnitude
            more often than a booking is actually written. That argues for a cached, eventually-consistent read path
            for browsing availability, backed by the strongly-consistent write path only at the moment of booking —
            not one system trying to be both.
          </li>
          <li>
            <strong className="text-ink">Reconciliation at volume.</strong> The sweep job described above has to
            run over every booking sitting in <code className="rounded bg-canvas px-1 py-0.5 text-[13px]">PAYMENT_UNKNOWN</code> or
            <code className="rounded bg-canvas px-1 py-0.5 text-[13px]"> RECONCILING</code>, continuously, without
            becoming a second thundering-herd problem against the payment gateway itself — it needs its own rate
            limit and backoff, separate from passenger-facing traffic.
          </li>
          <li>
            <strong className="text-ink">Notification fanout.</strong> A single delay or platform change can be
            relevant to every passenger on that train at once — tens of thousands of SMS/push notifications from one
            event. That needs a fan-out queue, not a loop that sends synchronously in the request that detected the
            change.
          </li>
          <li>
            <strong className="text-ink">Abuse and bot pressure on Tatkal.</strong> Automated booking agents are a
            known, adversarial problem at this scale, not a hypothetical one — this needs bot detection and per
            account/IP rate limiting in front of the booking path specifically, tuned for the Tatkal window rather
            than general traffic.
          </li>
          <li>
            <strong className="text-ink">Regional failure.</strong> A single-region outage during a Tatkal window is
            a headline, not an inconvenience. Multi-region active/standby for the booking write path, with a fast,
            tested failover, is a requirement at this scale, not an optimisation.
          </li>
        </ul>
      </section>

      <Link
        href="/trust"
        className="inline-flex min-h-11 w-fit items-center text-sm font-medium text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        ← What is real, what is mocked
      </Link>
    </div>
  );
}
