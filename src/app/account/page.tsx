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
        {/* Left Column (6 cols): Profile, Quick Actions, & Passengers */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* Screen 10: Profile Header with Avatar & Premium Member badge */}
          <section aria-label={copy.profile} className="flex items-center gap-4 rounded-xl border border-divider bg-white p-4 sm:p-5 shadow-xs">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-orange bg-canvas shadow-xs">
              <img
                src="/images/persona/aarav_sharma.jpg"
                alt={DEMO_USER.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-navy">{DEMO_USER.name}</h2>
                <span className="rounded-full bg-[#FFF1E9] px-2 py-0.5 text-[11px] font-semibold text-orange">
                  Premium Member
                </span>
              </div>
              <p className="text-xs text-slate">{DEMO_USER.maskedMobile} · {DEMO_USER.maskedEmail}</p>
              <p className="mt-1 text-[11px] text-slate">Member since May 2025</p>
            </div>
          </section>

          {/* Screen 10: 4-Column Stat Summary Grid */}
          <section aria-label="Trip Summary Counters" className="rounded-xl border border-divider bg-white p-4 shadow-xs">
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="rounded-lg bg-canvas p-2.5">
                <p className="tabular text-xl font-bold text-navy">5</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate">Trips</p>
              </div>
              <div className="rounded-lg bg-canvas p-2.5">
                <p className="tabular text-xl font-bold text-navy">{upcomingCount}</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate">{copy.upcoming}</p>
              </div>
              <div className="rounded-lg bg-canvas p-2.5">
                <p className="tabular text-xl font-bold text-navy">{completedCount}</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate">{copy.completed}</p>
              </div>
              <div className="rounded-lg bg-canvas p-2.5">
                <p className="tabular text-xl font-bold text-navy">{savedPassengers.length}</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate">Saved</p>
              </div>
            </div>
          </section>

          {/* Screen 10: 4-Tile Quick Access Grid */}
          <section aria-label="Quick Access" className="rounded-xl border border-divider bg-white p-4 shadow-xs">
            <h2 className="text-base font-semibold text-navy">Quick Access</h2>
            <div className="mt-3 grid grid-cols-4 gap-2 text-center">
              <Link
                href="/pnr"
                className="flex flex-col items-center gap-1.5 rounded-lg bg-canvas p-2.5 text-navy transition-colors hover:bg-action/10 hover:text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-action shadow-xs">
                  🎫
                </span>
                <span className="text-xs font-medium">My Tickets</span>
              </Link>
              <Link
                href="/account/wallet"
                className="flex flex-col items-center gap-1.5 rounded-lg bg-canvas p-2.5 text-navy transition-colors hover:bg-action/10 hover:text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-action shadow-xs">
                  💳
                </span>
                <span className="text-xs font-medium">Wallet</span>
              </Link>
              <Link
                href="/account/loyalty"
                className="flex flex-col items-center gap-1.5 rounded-lg bg-canvas p-2.5 text-navy transition-colors hover:bg-action/10 hover:text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-action shadow-xs">
                  ⭐
                </span>
                <span className="text-xs font-medium">Loyalty</span>
              </Link>
              <Link
                href="/account"
                className="flex flex-col items-center gap-1.5 rounded-lg bg-canvas p-2.5 text-navy transition-colors hover:bg-action/10 hover:text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-action shadow-xs">
                  👤
                </span>
                <span className="text-xs font-medium">Profile</span>
              </Link>
            </div>
          </section>

          <section aria-label={copy.passengers} className="rounded-xl border border-divider bg-white p-4 shadow-xs">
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

        {/* Right Column (6 cols): Trips, Ticket Status, Refunds, & Grievances */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          <section aria-label={copy.trips} className="rounded-xl border border-divider bg-white p-4 shadow-xs">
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

          <section aria-label={copy.ticket} className="rounded-xl border border-divider bg-white p-4 shadow-xs">
            <h2 className="text-lg font-semibold text-navy">{copy.ticket}</h2>
            <div className="mt-3">
              <TicketSection frontend={frontend} hasJourney={ready} noTicketTitle={copy.ticketNoneTitle} unknownTitle={copy.ticketUnknownTitle} />
            </div>
          </section>

          <section aria-label={copy.refund} className="rounded-xl border border-divider bg-white p-4 shadow-xs">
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

          <section aria-label={copy.grievances} className="rounded-xl border border-divider bg-white p-4 shadow-xs">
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
