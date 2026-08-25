'use client';

import Link from 'next/link';
import { useT } from '@/lib/use-t';

interface TrustRow {
  readonly key: string;
  readonly domain: string;
  readonly real: string;
  readonly simulated: string;
  readonly wouldConnect: string;
}

/**
 * The honesty criterion, as data. Every row names the actual code that
 * exists in this repo — no domain is described more capably than it is.
 */
const ROWS: readonly TrustRow[] = [
  {
    key: 'identity',
    domain: 'Identity & login',
    real: 'A typed passenger profile shape, reused across booking and Account.',
    simulated: 'There is no login. One fixed demo identity, already pre-masked in the fixture — never a real name, phone or email.',
    wouldConnect: 'A real account system with OTP-verified mobile, and optional Aadhaar/DigiLocker linking for concession and Tatkal eligibility.',
  },
  {
    key: 'availability',
    domain: 'Availability — CNF / RAC / WL / GNWL',
    real: 'The status grammar (code, meaning, next action) and the booking and chart state machines that decide what a screen is allowed to show next.',
    simulated: 'Seat counts and waitlist positions are scripted per demo scenario on a fixed clock, not read from live train inventory.',
    wouldConnect: 'A live reservation inventory system holding real-time seat and waitlist counts per train, date, class and quota.',
  },
  {
    key: 'fare',
    domain: 'Fare & quote',
    real: 'The fare breakdown (base, reservation fee, superfast fee, GST) and quote-expiry handling.',
    simulated: 'Fares are fixture values for four demo routes only. No dynamic pricing, no route beyond that fixed set.',
    wouldConnect: 'A fare engine covering the full station and class/quota matrix, updated on the railway\'s own pricing rules.',
  },
  {
    key: 'payment',
    domain: 'Payment',
    real: 'The full booking state machine, including the honest `PAYMENT_UNKNOWN → RECONCILING → CONFIRMED / REFUND_PENDING` path. Every payment attempt is idempotency-keyed, so the same key can never produce a second ticket or a second charge — that is enforced by code, not by review.',
    simulated: 'There is no payment gateway and no bank. Every attempt\'s outcome (success, failure, unknown-then-reconciled) is scripted by the chosen demo scenario, not decided by a real transaction.',
    wouldConnect: 'A PCI-DSS payment gateway (UPI, cards, netbanking) plus the bank\'s reconciliation feed that a real "was I charged" check depends on.',
  },
  {
    key: 'position',
    domain: 'Live position, delay & platform',
    real: 'The journey-phase machine, and the rule that a platform is a value you must prove known before you can render it — there is no code path that can print a platform number nobody confirmed.',
    simulated: 'Delay minutes, next-station ETA and platform confidence are scripted per scenario against the demo clock, not GPS or a live running-status feed.',
    wouldConnect: 'A live train-running-status feed (GPS-based) and station-side platform allocation, the way a real running-status service works today.',
  },
  {
    key: 'food',
    domain: 'Food ordering',
    real: 'The cart, the delivery-cutoff countdown, and an order state machine shared with every other onboard service request.',
    simulated: 'Twelve real food photographs over a small fixed set of outlets. There is no live vendor menu, stock, or delivery-partner dispatch — "confirmed" and "delivered" are timed, not tracked.',
    wouldConnect: 'A licensed onboard-catering vendor network with live menus, stock, and delivery confirmation at the platform.',
  },
  {
    key: 'services',
    domain: 'Onboard service requests (cleaning, water, linen, wheelchair, medical, security, and the rest)',
    real: 'One state machine and one card for all nine services. Coach, berth, PNR and journey phase attach automatically — the passenger only ever picks a need, never a department.',
    simulated: 'No request reaches a real staff member. "Assigned" and the ETA shown are timed placeholders, not a dispatch system talking to crew.',
    wouldConnect: 'A train-crew or housekeeping dispatch app that a real request would actually land on.',
  },
  {
    key: 'refund',
    domain: 'Cancellation & refund',
    real: 'The cancellation and refund state machines, per-passenger partial cancellation that leaves the rest of the ticket untouched, and the four-step refund rail.',
    simulated: 'The deduction percentage and the refund timeline dates are illustrative, not the railway\'s published cancellation-fee table, and no money actually moves.',
    wouldConnect: 'The published cancellation-rule table plus the bank payout rail that turns an approved refund into money back in an account.',
  },
  {
    key: 'assistant',
    domain: 'The assistant',
    real: 'A closed set of navigation intents the assistant is allowed to return, and five deterministic prepared questions answered by reading this session\'s own simulated state — the same question always produces the same answer for the same state.',
    simulated: 'There is no live language model anywhere in this build. Every reply — including the "prepared questions still work" fallback story — comes from the same fixed matcher, always.',
    wouldConnect: 'A language model with tool-calling restricted to this exact allowlist of intents, so it can open a screen but never execute a booking, cancellation or payment on its own.',
  },
];

export default function TrustPage() {
  const t = useT();
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('trust.heading')}</h1>
        <p className="mt-2 text-[15px] leading-6 text-slate">
          {t('trust.intro')}
        </p>
      </div>

      <section className="rounded-xl border border-divider bg-white p-4">
        <h2 className="text-lg font-semibold text-navy">{t('trust.shortVersion')}</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm leading-6 text-slate">
          <li>{t('trust.short.backend')}</li>
          <li>{t('trust.short.payment')}</li>
          <li>{t('trust.short.clock')}</li>
          <li>{t('trust.short.unknown')}</li>
        </ul>
      </section>

      <section aria-label={t('trust.byDomain')} className="rounded-xl border border-divider bg-white p-4">
        <h2 className="text-lg font-semibold text-navy">{t('trust.byDomain')}</h2>
        <div className="mt-3 flex flex-col gap-3 md:hidden" role="list" aria-label={t('trust.byDomain')}>
          {ROWS.map((row) => (
            <article key={row.domain} role="listitem" className="rounded-lg border border-divider p-3">
              <h3 className="font-semibold leading-5 text-navy">
                {t(`trust.row.${row.key}.domain` as Parameters<typeof t>[0])}
              </h3>
              <dl className="mt-3 flex flex-col gap-3 text-sm leading-6">
                <div>
                  <dt className="font-semibold text-navy">{t('trust.real')}</dt>
                  <dd className="text-slate">{t(`trust.row.${row.key}.real` as Parameters<typeof t>[0])}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-navy">{t('trust.simulated')}</dt>
                  <dd className="text-slate">{t(`trust.row.${row.key}.simulated` as Parameters<typeof t>[0])}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-navy">{t('trust.future')}</dt>
                  <dd className="text-slate">{t(`trust.row.${row.key}.future` as Parameters<typeof t>[0])}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
        <div className="mt-3 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-divider">
                <th scope="col" className="py-2 pr-4 font-semibold text-navy">{t('trust.domain')}</th>
                <th scope="col" className="py-2 pr-4 font-semibold text-navy">{t('trust.real')}</th>
                <th scope="col" className="py-2 pr-4 font-semibold text-navy">{t('trust.simulated')}</th>
                <th scope="col" className="py-2 font-semibold text-navy">{t('trust.future')}</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.domain} className="border-b border-divider align-top last:border-none">
                  <th scope="row" className="py-3 pr-4 font-medium text-ink">{t(`trust.row.${row.key}.domain` as Parameters<typeof t>[0])}</th>
                  <td className="py-3 pr-4 leading-6 text-slate">{t(`trust.row.${row.key}.real` as Parameters<typeof t>[0])}</td>
                  <td className="py-3 pr-4 leading-6 text-slate">{t(`trust.row.${row.key}.simulated` as Parameters<typeof t>[0])}</td>
                  <td className="py-3 leading-6 text-slate">{t(`trust.row.${row.key}.future` as Parameters<typeof t>[0])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-divider bg-white p-4">
        <h2 className="text-lg font-semibold text-navy">{t('trust.notAffiliated')}</h2>
        <p className="mt-2 text-sm leading-6 text-slate">
          {t('trust.notAffiliatedBody')}
        </p>
      </section>

      <Link
        href="/how-it-scales"
        className="inline-flex min-h-11 w-fit items-center text-sm font-medium text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        {t('trust.scaleLink')}
      </Link>
    </div>
  );
}
