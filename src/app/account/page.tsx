'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useShallow } from 'zustand/react/shallow';

import { TicketCard } from '@/components/journey';
import { useLocale } from '@/lib/use-t';
import { Button, EmptyState } from '@/components/ui';
import { buttonClasses } from '@/components/ui/Button';
import type { DemoUser, PassengerProfile } from '@/domain/identity/types';
import { isRefundOpen } from '@/domain/resolve/machine';
import { demoId, formatINR } from '@/domain/shared/primitives';
import { getDemoFrontendState, type DemoFrontendState } from '@/lib/demo-view-models';
import type { Locale } from '@/lib/i18n';
import { useSessionStore } from '@/store/session';

/**
 * The user-supplied competition profile. The email is display-only: it is
 * not verified and is not connected to an operator account.
 * Shares an identity with the seeded default passenger (`demo-view-models.ts`
 * `defaultPassengers`) so the ticket and the profile tell one consistent story.
 */
const DEMO_USER: DemoUser = {
  id: demoId('user', 'kirti-bhardwaj'),
  name: 'Kirti Bhardwaj',
  maskedEmail: 'tribalterrace@gmail.com',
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
    profileNote: 'A user-supplied competition profile. The email is display-only; no Aadhaar, KYC or operator account is connected.',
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
    grievancesEmptyBody: 'A support record stays in this browser and is never submitted to an operator or emergency service.',
    primaryAction: 'Plan a journey',
    language: 'Language',
    demoProfile: 'Demo profile',
    identityNotVerified: 'Not verified in this prototype',
    noOperatorAccount: 'No operator account is connected',
    browserOnly: 'Stored in this browser only',
    protectedNative: 'Always confirmed in native screens',
    walletHeading: 'Wallet and refund ledger',
    localRecords: 'Local simulated records only',
    walletBoundary: 'No bank, wallet provider, or refund transfer is connected. Any amount shown in the ledger is a deterministic demo record.',
    cancellationBoundary: 'Cancellation and refund boundary',
    cancellationBoundaryBody: 'The prototype can show a deterministic cancellation or refund state, but it cannot quote an official rule, submit a claim, or move money. Review and confirmation remain in the native cancellation, refund, or TDR screen.',
  },
  hi: {
    heading: 'खाता',
    subheading: 'प्रोफ़ाइल, सेव किए यात्री, यात्राएं और सहायता — सभी सिम्युलेटेड।',
    profile: 'प्रोफ़ाइल',
    profileNote: 'प्रतियोगिता के लिए उपयोगकर्ता द्वारा दी गई प्रोफ़ाइल। ईमेल केवल प्रदर्शन के लिए है; कोई आधार, KYC या ऑपरेटर खाता जुड़ा नहीं है।',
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
    grievancesEmptyBody: 'सहायता रिकॉर्ड इसी ब्राउज़र में रहता है और किसी ऑपरेटर या आपात सेवा को नहीं भेजा जाता।',
    primaryAction: 'यात्रा की योजना बनाएं',
    language: 'भाषा',
    demoProfile: 'डेमो प्रोफ़ाइल',
    identityNotVerified: 'इस प्रोटोटाइप में सत्यापित नहीं',
    noOperatorAccount: 'कोई ऑपरेटर खाता जुड़ा नहीं है',
    browserOnly: 'केवल इसी ब्राउज़र में सहेजा गया',
    protectedNative: 'हमेशा मूल स्क्रीन पर पुष्टि होती है',
    walletHeading: 'वॉलेट और रिफंड लेजर',
    localRecords: 'केवल स्थानीय सिमुलेटेड रिकॉर्ड',
    walletBoundary: 'कोई बैंक, वॉलेट प्रदाता या रिफंड ट्रांसफर जुड़ा नहीं है। लेजर में दिखी कोई भी राशि तय डेमो रिकॉर्ड है।',
    cancellationBoundary: 'रद्दीकरण और रिफंड की सीमा',
    cancellationBoundaryBody: 'प्रोटोटाइप तय रद्दीकरण या रिफंड स्थिति दिखा सकता है, पर आधिकारिक नियम नहीं बता सकता, दावा भेज नहीं सकता और पैसे नहीं हिला सकता। समीक्षा और पुष्टि मूल रद्दीकरण, रिफंड या TDR स्क्रीन पर रहती है।',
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

  const {
    session,
    draft,
    savedPassengers,
    foodCart,
    serviceRequests,
    demoJourneyActive,
  } = useSessionStore(
    useShallow((s) => ({
      session: s.session,
      draft: s.draft,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      demoJourneyActive: s.demoJourneyActive,
    })),
  );

  const frontend = useMemo(
    () =>
      getDemoFrontendState({
        session,
        draft,
        savedPassengers,
        foodCart,
        serviceRequests,
        assistant: null,
      }),
    [session, draft, savedPassengers, foodCart, serviceRequests],
  );
  // Same gate as `journey/page.tsx`. `getDemoFrontendState` derives a journey
  // from the scenario alone, so without this the account screen shows a ticket
  // and trip counts to someone /home is simultaneously telling "No journey yet".
  const ready = demoJourneyActive && frontend.kind === 'ready';

  const phase = ready ? frontend.activeJourney.snapshot.phase : null;
  const upcomingCount = phase && phase !== 'COMPLETED' && phase !== 'CANCELLED' ? 1 : 0;
  const completedCount = phase === 'COMPLETED' ? 1 : 0;
  const openRefundCount = ready && frontend.refund && isRefundOpen(frontend.refund.state) ? 1 : 0;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold leading-10 tracking-tight text-navy">{copy.heading}</h1>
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
        {/* Left column: profile context, local ledger and saved people. */}
        <div className="flex flex-col gap-6 lg:col-span-6">
          <section aria-label="Wallet and refund ledger" className="rounded-xl border border-divider bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate">{copy.walletHeading}</h3>
                <p className="mt-1 text-sm font-semibold text-navy">{copy.localRecords}</p>
              </div>
              <Link href="/account/wallet" className={buttonClasses('secondary', 'compact')}>
                View Ledger
              </Link>
            </div>
            <p className="mt-2 text-xs text-slate">
              {copy.walletBoundary}
            </p>
          </section>

          <section aria-label={copy.profile} className="rounded-xl border border-divider bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Image
                  src="/images/persona/kirti_bhardwaj.png"
                  alt="Kirti Bhardwaj"
                  width={64}
                  height={64}
                  sizes="(min-width: 1024px) 64px, 56px"
                  className="h-14 w-14 shrink-0 rounded-full object-cover lg:h-16 lg:w-16"
                  priority
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-navy">{DEMO_USER.name}</h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-bold text-navy">
                      {copy.demoProfile}
                    </span>
                  </div>
                  <p className="text-xs text-slate">{DEMO_USER.maskedMobile} · {DEMO_USER.maskedEmail}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-divider pt-4 text-xs">
              <div className="rounded-lg bg-canvas p-3">
                <p className="text-xs font-medium text-slate">Identity</p>
                <p className="mt-0.5 font-bold text-navy">{copy.identityNotVerified}</p>
              </div>
              <div className="rounded-lg bg-canvas p-3">
                <p className="text-xs font-medium text-slate">Account link</p>
                <p className="mt-0.5 font-bold text-navy">{copy.noOperatorAccount}</p>
              </div>
              <div className="rounded-lg bg-canvas p-3">
                <p className="text-xs font-medium text-slate">Saved data</p>
                <p className="mt-0.5 font-bold text-navy">{copy.browserOnly}</p>
              </div>
              <div className="rounded-lg bg-canvas p-3">
                <p className="text-xs font-medium text-slate">Protected actions</p>
                <p className="mt-0.5 font-bold text-navy">{copy.protectedNative}</p>
              </div>
            </div>
          </section>

          {/* Ticket context stays with the passenger profile in the left rail. */}
          <section aria-label={copy.ticket} className="rounded-xl border border-divider bg-white p-6">
            <h2 className="text-lg font-semibold text-navy">{copy.ticket}</h2>
            <div className="mt-3">
              <TicketSection frontend={frontend} hasJourney={ready} noTicketTitle={copy.ticketNoneTitle} unknownTitle={copy.ticketUnknownTitle} />
            </div>
          </section>

          <section aria-label="Cancellation and refund boundary" className="rounded-xl border border-divider bg-canvas p-6">
            <h3 className="text-base font-bold text-navy">{copy.cancellationBoundary}</h3>
            <p className="mt-1 text-xs leading-5 text-slate">
              {copy.cancellationBoundaryBody}
            </p>
          </section>

          {/* Saved Passengers Section */}
          <section aria-label={copy.passengers} className="rounded-xl border border-divider bg-white p-6">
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

        {/* Right column: trips, refund examples, refund timeline and grievances. */}
        <div className="flex flex-col gap-6 lg:col-span-6">
          {/* Trips Summary */}
          <section aria-label={copy.trips} className="rounded-xl border border-divider bg-white p-6">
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
                className="inline-flex min-h-11 items-center text-xs font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                View full history →
              </Link>
            </div>
          </section>

          <section className="rounded-xl border border-divider bg-white p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate">Simulated refund state examples</h3>
            <div className="mt-3 grid gap-2 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-canvas p-3">
                <div>
                  <span className="font-mono font-bold text-navy">REFUND_APP_01</span>
                  <p className="text-xs text-slate">A deterministic record; not an operator approval</p>
                </div>
                <span className="rounded-full bg-cnf/15 px-2 py-0.5 text-[10px] font-bold text-cnf">Settled</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-canvas p-3">
                <div>
                  <span className="font-mono font-bold text-navy">BANK_PROC_02</span>
                  <p className="text-xs text-slate">No bank or payment rail is connected</p>
                </div>
                <span className="rounded-full bg-action/15 px-2 py-0.5 text-[10px] font-bold text-action">Processing</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-canvas p-3">
                <div>
                  <span className="font-mono font-bold text-navy">TDR_TR_03</span>
                  <p className="text-xs text-slate">A local TDR record has not been submitted externally</p>
                </div>
                <span className="rounded-full bg-orange/15 px-2 py-0.5 text-[10px] font-bold text-orange">Under Review</span>
              </div>
            </div>
          </section>

          {/* Refund Section */}
          <section aria-label={copy.refund} className="rounded-xl border border-divider bg-white p-6">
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
          <section aria-label={copy.grievances} className="rounded-xl border border-divider bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-navy">{copy.grievances}</h2>
              <Link
                href="/account/grievances"
                className="inline-flex min-h-11 items-center text-xs font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                Open support records →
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
