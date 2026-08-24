'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { TicketCard } from '@/components/journey';
import { useLocale } from '@/lib/use-t';
import { Button, EmptyState } from '@/components/ui';
import type { DemoUser, PassengerProfile } from '@/domain/identity/types';
import { isRefundOpen } from '@/domain/resolve/machine';
import { demoId, formatINR } from '@/domain/shared/primitives';
import { getDemoFrontendState, type DemoFrontendState } from '@/lib/demo-view-models';
import type { Locale } from '@/lib/i18n';
import { useSessionStore } from '@/store/session';

/**
 * The demo account holder. Pre-masked in the fixture, per
 * `domain/identity/types.ts` — never derived from a real address or phone.
 * Shares an identity with the seeded default passenger (`demo-view-models.ts`
 * `defaultPassengers`) so the ticket and the profile tell one consistent story.
 */
const DEMO_USER: DemoUser = {
  id: demoId('user', 'ananya-rao'),
  name: 'Ananya Rao',
  maskedEmail: 'an•••@demo.yaatri',
  maskedMobile: '+91 ••••• ••342',
  locale: 'en',
};

/**
 * This page keeps its own copy table rather than using the shared catalogue,
 * but it must not keep its own *locale* — a second, page-local language state
 * would let the header say Hindi while this page said English, and would
 * forget the choice on navigation. So the toggle below reads and writes the
 * same persisted locale the header does.
 */
type AccountLocale = Locale;

/**
 * Structural copy for this page only. The shared `src/i18n/*.json` files are
 * Task 7's to extend — this stays local so the toggle works today without
 * touching a frozen file.
 */
const COPY: Record<AccountLocale, Record<string, string>> = {
  en: {
    heading: 'Account',
    subheading: 'Profile, saved passengers, trips and support — all simulated.',
    profile: 'Profile',
    profileNote: 'A fixed demo identity. Never a real Aadhaar, phone number or email, even in the underlying fixture.',
    passengers: 'Saved passengers',
    passengersEmptyTitle: 'No saved passengers yet',
    passengersEmptyBody: 'Passengers you add while booking are saved here for next time.',
    trips: 'Trips',
    tripsNote: 'Counts reflect this demo session — one simulated journey, not a travel history database.',
    upcoming: 'Upcoming',
    completed: 'Completed',
    openRefunds: 'Open refunds',
    ticket: 'Current ticket',
    ticketUnknownTitle: 'Ticket status unknown',
    ticketNoneTitle: 'No ticket for this journey',
    refund: 'Refunds',
    refundEmptyTitle: 'No refunds in progress',
    refundEmptyBody: 'Any refund from a cancellation would appear here with its timeline.',
    viewTimeline: 'View refund timeline',
    grievances: 'Grievances',
    grievancesEmptyTitle: 'No grievances filed',
    grievancesEmptyBody: 'Grievance filing is not built in this demo. A real deployment would connect to the railway’s official grievance system.',
    primaryAction: 'Plan a journey',
    language: 'Language',
  },
  hi: {
    heading: 'खाता',
    subheading: 'प्रोफ़ाइल, सेव किए यात्री, यात्राएं और सहायता — सभी सिम्युलेटेड।',
    profile: 'प्रोफ़ाइल',
    profileNote: 'एक तय डेमो पहचान। कभी असली आधार, फोन नंबर या ईमेल नहीं, फिक्सचर में भी नहीं।',
    passengers: 'सेव किए यात्री',
    passengersEmptyTitle: 'अभी कोई सेव किया यात्री नहीं',
    passengersEmptyBody: 'बुकिंग के दौरान जोड़े गए यात्री अगली बार के लिए यहां सेव होते हैं।',
    trips: 'यात्राएं',
    tripsNote: 'यह गिनती इस डेमो सत्र को दर्शाती है — एक सिम्युलेटेड यात्रा, कोई असली यात्रा इतिहास डेटाबेस नहीं।',
    upcoming: 'आगामी',
    completed: 'पूर्ण',
    openRefunds: 'लंबित रिफ़ंड',
    ticket: 'मौजूदा टिकट',
    ticketUnknownTitle: 'टिकट की स्थिति अभी पता नहीं',
    ticketNoneTitle: 'इस यात्रा के लिए कोई टिकट नहीं',
    refund: 'रिफ़ंड',
    refundEmptyTitle: 'कोई रिफ़ंड प्रगति में नहीं',
    refundEmptyBody: 'किसी कैंसिलेशन से रिफ़ंड होने पर वह उसकी टाइमलाइन के साथ यहां दिखेगा।',
    viewTimeline: 'रिफ़ंड टाइमलाइन देखें',
    grievances: 'शिकायतें',
    grievancesEmptyTitle: 'कोई शिकायत दर्ज नहीं',
    grievancesEmptyBody: 'इस डेमो में शिकायत दर्ज करना नहीं बनाया गया है। असली प्रोडक्ट रेलवे के आधिकारिक शिकायत तंत्र से जुड़ता।',
    primaryAction: 'यात्रा की योजना बनाएं',
    language: 'भाषा',
  },
};

function passengerSummary(passenger: PassengerProfile): string {
  return `${passenger.age} · ${passenger.gender} · ${passenger.berthPreference} berth`;
}

/**
 * `DemoTicketState` is a three-way discriminated union on purpose — only
 * `unknown` and `none` carry `meaning`; `available` carries the real
 * `Ticket` instead. That is the mechanism that stops this screen from ever
 * claiming a ticket exists while its payment outcome is still unresolved,
 * so this narrows on `kind` explicitly rather than reaching past it.
 */
function TicketSection({ frontend, hasJourney, noTicketTitle, unknownTitle }: { frontend: DemoFrontendState; hasJourney: boolean; noTicketTitle: string; unknownTitle: string }) {
  if (!hasJourney || frontend.kind !== 'ready') {
    return <EmptyState title={noTicketTitle} />;
  }

  const { ticket } = frontend;
  if (ticket.kind === 'available') {
    return (
      <TicketCard
        ticket={ticket.value}
        now={frontend.now}
        cachedAt={ticket.cachedAt}
        offline={frontend.activeJourney.offline}
        actionHref={`/journey/${frontend.activeJourney.id}`}
      />
    );
  }

  return <EmptyState title={ticket.kind === 'unknown' ? unknownTitle : noTicketTitle} body={ticket.meaning} />;
}

/** Same reasoning as `TicketSection`: narrow on `frontend.kind` before touching `refund`. */
function RefundSection({ frontend, hasJourney, emptyTitle, emptyBody, viewTimelineLabel }: { frontend: DemoFrontendState; hasJourney: boolean; emptyTitle: string; emptyBody: string; viewTimelineLabel: string }) {
  if (!hasJourney || frontend.kind !== 'ready' || !frontend.refund) {
    return <EmptyState title={emptyTitle} body={emptyBody} />;
  }

  const { refund, activeJourney } = frontend;
  return (
    <div className="rounded-lg bg-canvas p-3">
      <p className="text-base font-semibold text-navy">{formatINR(refund.amountP)}</p>
      <p className="mt-1 text-sm text-slate">
        {refund.state.replace(/_/g, ' ').toLowerCase()} · {refund.destinationMasked}
      </p>
      <a
        href={`/journey/${activeJourney.id}/refund`}
        className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-action"
      >
        {viewTimelineLabel}
      </a>
    </div>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const [locale, setLocale] = useLocale();
  const copy = COPY[locale];

  const session = useSessionStore((state) => state.session);
  const draft = useSessionStore((state) => state.draft);
  const savedPassengers = useSessionStore((state) => state.savedPassengers);
  const foodCart = useSessionStore((state) => state.foodCart);
  const serviceRequests = useSessionStore((state) => state.serviceRequests);
  const demoJourneyActive = useSessionStore((state) => state.demoJourneyActive);

  const frontend = getDemoFrontendState({ session, draft, savedPassengers, foodCart, serviceRequests, assistant: null });
  // Same gate as `journey/page.tsx`. `getDemoFrontendState` derives a journey
  // from the scenario alone, so without this the account screen shows a ticket
  // and trip counts to someone /home is simultaneously telling "No journey yet".
  const ready = demoJourneyActive && frontend.kind === 'ready';

  const phase = ready ? frontend.activeJourney.snapshot.phase : null;
  const upcomingCount = phase && phase !== 'COMPLETED' && phase !== 'CANCELLED' ? 1 : 0;
  const completedCount = phase === 'COMPLETED' ? 1 : 0;
  const openRefundCount = ready && frontend.refund && isRefundOpen(frontend.refund.state) ? 1 : 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{copy.heading}</h1>
          <p className="mt-1 text-sm text-slate">{copy.subheading}</p>
        </div>
        <div className="flex shrink-0 gap-1 rounded-full border border-divider bg-white p-1" role="group" aria-label={copy.language}>
          <button
            type="button"
            aria-pressed={locale === 'en'}
            onClick={() => setLocale('en')}
            className={`min-h-11 min-w-11 rounded-full px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
              locale === 'en' ? 'bg-navy text-white' : 'text-slate'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            aria-pressed={locale === 'hi'}
            onClick={() => setLocale('hi')}
            className={`min-h-11 min-w-11 rounded-full px-3 text-sm font-medium font-[family-name:var(--font-devanagari)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
              locale === 'hi' ? 'bg-navy text-white' : 'text-slate'
            }`}
          >
            हिं
          </button>
        </div>
      </div>

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column (6 cols): KYC Profile, Money & Verification */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* Official Aadhaar & IRCTC KYC Profile Card */}
          <section aria-label={copy.profile} className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-white shadow-xs">
                  <span className="text-xl font-bold">AR</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-navy">{DEMO_USER.name}</h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-cnf/15 px-2.5 py-0.5 text-[11px] font-bold text-cnf">
                      ✓ KYC Verified
                    </span>
                  </div>
                  <p className="text-xs text-slate">{DEMO_USER.maskedMobile} · {DEMO_USER.maskedEmail}</p>
                </div>
              </div>
            </div>

            {/* KYC Verification Badges Grid */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-divider pt-3.5 text-xs">
              <div className="rounded-lg bg-canvas p-2.5">
                <p className="text-[11px] font-medium text-slate">Aadhaar Verification</p>
                <p className="mt-0.5 font-bold text-navy">UIDAI Verified ✓</p>
              </div>
              <div className="rounded-lg bg-canvas p-2.5">
                <p className="text-[11px] font-medium text-slate">IRCTC Linked ID</p>
                <p className="mt-0.5 font-mono font-bold text-navy">ANANYA_RAO_92</p>
              </div>
              <div className="rounded-lg bg-canvas p-2.5">
                <p className="text-[11px] font-medium text-slate">DigiLocker Identity</p>
                <p className="mt-0.5 font-bold text-navy">Synced & Active</p>
              </div>
              <div className="rounded-lg bg-canvas p-2.5">
                <p className="text-[11px] font-medium text-slate">Tatkal Clearance</p>
                <p className="mt-0.5 font-bold text-orange">Tier-1 Instant</p>
              </div>
            </div>
          </section>

          {/* Money & Instant Refund Wallet */}
          <section aria-label="Wallet & Refund Balance" className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate">Refunds & eWallet</h3>
                <p className="mt-1 text-2xl font-bold text-navy">₹1,240.00</p>
              </div>
              <Link
                href="/account/wallet"
                className="rounded-lg bg-action px-3 py-1.5 text-xs font-semibold text-white hover:bg-action/90"
              >
                View Ledger
              </Link>
            </div>
            <p className="mt-2 text-xs text-slate">
              Auto-credited to original payment method or IRCTC eWallet within 24-48 hours.
            </p>
          </section>

          {/* Cancellation Charges & Refund Rules Slabs */}
          <section aria-label="Cancellation Rules" className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <h3 className="text-base font-bold text-navy">Railway Cancellation & Refund Slabs</h3>
            <p className="mt-1 text-xs text-slate">Official Indian Railways refund schedule for confirmed e-tickets:</p>

            <div className="mt-3 flex flex-col divide-y divide-divider text-xs text-slate">
              <div className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-navy">&gt; 48 hours before departure</p>
                  <p className="text-[11px]">Flat clerkage fee per passenger</p>
                </div>
                <span className="font-semibold text-navy">₹180 (3A) · ₹240 (1A/EC)</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-navy">48 hrs to 12 hrs before</p>
                  <p className="text-[11px]">25% of total ticket fare</p>
                </div>
                <span className="font-semibold text-orange">25% deducted</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-navy">12 hrs to 4 hrs (charting)</p>
                  <p className="text-[11px]">50% of total ticket fare</p>
                </div>
                <span className="font-semibold text-orange">50% deducted</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-navy">After Chart Preparation</p>
                  <p className="text-[11px]">No counter refund. File TDR online</p>
                </div>
                <span className="font-semibold text-action">TDR Required</span>
              </div>
            </div>
          </section>

          {/* Saved Passengers Section */}
          <section aria-label={copy.passengers} className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <h2 className="text-lg font-semibold text-navy">{copy.passengers}</h2>
            {savedPassengers.length > 0 ? (
              <ul className="mt-3 flex flex-col divide-y divide-divider">
                {savedPassengers.map((passenger) => (
                  <li key={passenger.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium text-ink">{passenger.name}</p>
                    <p className="mt-0.5 text-sm text-slate">{passengerSummary(passenger)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState className="mt-3" title={copy.passengersEmptyTitle} body={copy.passengersEmptyBody} />
            )}
          </section>
        </div>

        {/* Right Column (6 cols): Trips, Ticket Status, Refund Timeline, & Grievances */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* Trips Summary */}
          <section aria-label={copy.trips} className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <h2 className="text-lg font-semibold text-navy">{copy.trips}</h2>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-canvas p-3 text-center">
                <p className="tabular text-2xl font-semibold text-navy">{upcomingCount}</p>
                <p className="mt-1 text-xs text-slate">{copy.upcoming}</p>
              </div>
              <div className="rounded-lg bg-canvas p-3 text-center">
                <p className="tabular text-2xl font-semibold text-navy">{completedCount}</p>
                <p className="mt-1 text-xs text-slate">{copy.completed}</p>
              </div>
              <div className="rounded-lg bg-canvas p-3 text-center">
                <p className="tabular text-2xl font-semibold text-navy">{openRefundCount}</p>
                <p className="mt-1 text-xs text-slate">{copy.openRefunds}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-slate">{copy.tripsNote}</p>
              <Link
                href="/account/history"
                className="text-xs font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                View full history →
              </Link>
            </div>
          </section>

          {/* Refund Status Codes Card */}
          <section className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate">IRCTC Refund Reference Codes</h3>
            <div className="mt-3 grid gap-2 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-canvas p-2.5">
                <div>
                  <span className="font-mono font-bold text-navy">REFUND_APP_01</span>
                  <p className="text-[11px] text-slate">Approved by Indian Railways</p>
                </div>
                <span className="rounded-full bg-cnf/15 px-2 py-0.5 text-[10px] font-bold text-cnf">Settled</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-canvas p-2.5">
                <div>
                  <span className="font-mono font-bold text-navy">BANK_PROC_02</span>
                  <p className="text-[11px] text-slate">Transfer in-transit via NPCI</p>
                </div>
                <span className="rounded-full bg-action/15 px-2 py-0.5 text-[10px] font-bold text-action">Processing</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-canvas p-2.5">
                <div>
                  <span className="font-mono font-bold text-navy">TDR_TR_03</span>
                  <p className="text-[11px] text-slate">TDR Claim review by Zonal CCM</p>
                </div>
                <span className="rounded-full bg-orange/15 px-2 py-0.5 text-[10px] font-bold text-orange">Under Review</span>
              </div>
            </div>
          </section>

          {/* Ticket Section */}
          <section aria-label={copy.ticket} className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <h2 className="text-lg font-semibold text-navy">{copy.ticket}</h2>
            <div className="mt-3">
              <TicketSection frontend={frontend} hasJourney={ready} noTicketTitle={copy.ticketNoneTitle} unknownTitle={copy.ticketUnknownTitle} />
            </div>
          </section>

          {/* Refund Section */}
          <section aria-label={copy.refund} className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <h2 className="text-lg font-semibold text-navy">{copy.refund}</h2>
            <div className="mt-3">
              <RefundSection
                frontend={frontend}
                hasJourney={ready}
                emptyTitle={copy.refundEmptyTitle}
                emptyBody={copy.refundEmptyBody}
                viewTimelineLabel={copy.viewTimeline}
              />
            </div>
          </section>

          {/* Grievances Section */}
          <section aria-label={copy.grievances} className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-navy">{copy.grievances}</h2>
              <Link
                href="/account/grievances"
                className="text-xs font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                Rail Madad portal →
              </Link>
            </div>
            <div className="mt-3">
              <EmptyState title={copy.grievancesEmptyTitle} body={copy.grievancesEmptyBody} />
            </div>
          </section>

          <Button variant="primary" fullWidth onClick={() => router.push('/plan')}>
            {copy.primaryAction}
          </Button>
        </div>
      </div>
    </div>
  );
}
