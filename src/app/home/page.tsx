'use client';

import type { ReactElement } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { PnrIcon, SafetyIcon, SupportIcon, TrainIcon } from '@/components/icons';
import { Freshness } from '@/components/rail/Freshness';
import { Button } from '@/components/ui/Button';
import { useT } from '@/lib/use-t';
import { type MessageKey } from '@/lib/i18n';
import { clockInstant } from '@/domain/rail/service';
import { iso, observed } from '@/domain/shared/primitives';
import { phaseAt } from '@/mocks/scenarios/derive';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { getDemoFrontendState, type DemoTicketState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

function phaseCopy(phase: string, delayMin: number, t: (key: MessageKey) => string) {
  if (phase === 'COMPLETED') return { title: t('home.journeyCompletedTitle'), detail: t('home.journeyCompletedDetail') };
  if (delayMin > 0) return { title: t('home.trainLateTitle'), detail: `${delayMin} minutes late. Platform will be confirmed closer to arrival.` };
  if (phase === 'ONBOARD') return { title: t('home.onboardTitle'), detail: t('home.onboardDetail') };
  if (phase === 'AT_STATION') return { title: t('home.atStationTitle'), detail: t('home.atStationDetail') };
  if (phase === 'ARRIVING') return { title: t('home.arrivingTitle'), detail: t('home.arrivingDetail') };
  return { title: t('home.upcomingTitle'), detail: t('home.upcomingDetail') };
}

function renderHomeTicketStatus(
  ticket: DemoTicketState,
  t: (key: MessageKey) => string
): ReactElement {
  if (ticket.kind === 'unknown' || ticket.kind === 'none') {
    return <p className="text-xs text-white/80">{ticket.meaning}</p>;
  }

  const passengers = ticket.value.passengers;
  const wlPax = passengers.find((p) => p.status.kind === 'WL');
  const racPax = passengers.find((p) => p.status.kind === 'RAC');

  let codeText = 'CNF';
  let meaningText = t('status.available');
  let marker = <span data-marker="CNF" aria-hidden="true" className="block h-2.5 w-2.5 rounded-full bg-cnf" />;

  if (wlPax && wlPax.status.kind === 'WL') {
    codeText = `WL ${wlPax.status.position}`;
    meaningText = t('status.wl');
    marker = (
      <span
        data-marker="WL"
        aria-hidden="true"
        className="box-border block h-2.5 w-2.5 rounded-full border-2 border-wl bg-white"
      />
    );
  } else if (racPax && racPax.status.kind === 'RAC') {
    codeText = `RAC ${racPax.status.position}`;
    meaningText = t('status.rac');
    marker = (
      <span
        data-marker="RAC"
        aria-hidden="true"
        className="box-border block h-2.5 w-2.5 rounded-full border-[1.5px] border-rac"
        style={{ background: 'linear-gradient(90deg, var(--rac) 50%, #FFFFFF 50%)' }}
      />
    );
  } else {
    const firstCnf = passengers.find((p) => p.status.kind === 'CNF');
    if (passengers.length === 1 && firstCnf && firstCnf.status.kind === 'CNF') {
      codeText = `CNF · ${firstCnf.status.coach}-${firstCnf.status.berth}`;
    } else {
      codeText = 'CNF';
    }
    meaningText = t('status.available');
    marker = <span data-marker="CNF" aria-hidden="true" className="block h-2.5 w-2.5 rounded-full bg-cnf" />;
  }

  return (
    <div className="flex items-start gap-2.5 text-white">
      <span className="mt-1 flex-shrink-0">{marker}</span>
      <div>
        <p className="text-sm font-semibold text-white">{codeText}</p>
        <p className="text-xs text-white/80">{meaningText}</p>
      </div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const t = useT();
  const store = useSessionStore();
  const session = store.session;
  const demoJourneyActive = store.demoJourneyActive;
  const recentSearches = store.recentSearches;
  const scenario = SCENARIOS[session.scenarioId];
  const phase = phaseAt(scenario, session.clockMin);
  const copy = phaseCopy(phase, scenario.journey.delayMin, t);
  const now = clockInstant(session);
  const updatedAt = iso('2026-08-24T14:30:00+05:30');
  const hasOpenRefund = phase === 'COMPLETED' && (session.scenarioId === 'partial_cancel_refund' || session.scenarioId === 'payment_unknown_refund_pending');

  const frontend = getDemoFrontendState({
    session: store.session,
    draft: store.draft,
    savedPassengers: store.savedPassengers,
    foodCart: store.foodCart,
    serviceRequests: store.serviceRequests,
    assistant: store.assistant,
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      {/* Screen 1: Brand Header with Logo Lockup */}
      <div className="flex items-center justify-between gap-3 border-b border-divider pb-4">
        <div className="flex items-center gap-3">
          <img
            src="/images/brand/app_icon.png"
            alt="Bhartiya Rail AI"
            className="h-10 w-10 rounded-xl shadow-xs"
          />
          <div>
            <h2 className="text-base font-bold text-navy">Bhartiya Rail AI</h2>
            <p className="text-[11px] text-slate">Your Journey. Our Priority.</p>
          </div>
        </div>
        <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-navy">
          100% Simulated
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('home.greeting')}</h1>
        <p className="text-sm text-slate">{t('home.subheading')}</p>
      </div>

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Main Left Column (8 cols) */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          {/* Screen 1: Vande Bharat Express Welcome Banner */}
          <div className="relative overflow-hidden rounded-xl bg-[#0F2B48] p-5 text-white shadow-sm sm:p-6">
            <div className="relative z-10 max-w-[62%] sm:max-w-[65%]">
              <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Namaste! 🙏
              </span>
              <h2 className="mt-2 text-lg font-bold leading-tight sm:text-2xl">
                Welcome to your Journey Space
              </h2>
              <p className="mt-1 text-xs text-white/80 sm:text-sm">
                Plan, Book, Travel, Eat, Get Help — All in one place.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  className="border-none bg-orange text-white hover:bg-orange/90"
                  onClick={() => router.push('/plan')}
                >
                  Continue as Demo
                </Button>
                <Button
                  variant="secondary"
                  className="bg-white/10 text-white hover:bg-white/20"
                  onClick={() => router.push('/pnr')}
                >
                  Check PNR
                </Button>
              </div>
            </div>
            <img
              src="/images/vande_bharat_express.png"
              alt="Vande Bharat Express"
              className="absolute -bottom-4 -right-6 h-40 w-auto object-contain opacity-90 sm:h-52 sm:opacity-100"
            />
          </div>

          {demoJourneyActive && frontend.kind === 'ready' ? (
            <section className="rounded-xl bg-navy p-5 text-white sm:p-6 shadow-sm" aria-labelledby="journey-summary">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="tabular-nums text-[11px] tracking-[0.04em] text-white/70">
                    {frontend.ticket.kind === 'available'
                      ? `${frontend.activeJourney.trainNumber} · PNR ${frontend.ticket.value.pnr}`
                      : frontend.activeJourney.trainNumber}
                  </p>
                  <h2 id="journey-summary" className="mt-2 text-xl font-semibold sm:text-2xl">{frontend.activeJourney.trainName}</h2>
                  <p className="mt-1 text-sm leading-5 text-white/85">{copy.detail}</p>
                </div>
                {renderHomeTicketStatus(frontend.ticket, t)}
              </div>
              <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-end gap-3 rounded-lg bg-white/5 p-4">
                <div>
                  <p className="tabular-nums text-2xl font-bold sm:text-3xl">16:50</p>
                  <p className="text-xs text-white/70">{frontend.activeJourney.from}</p>
                </div>
                <div aria-hidden="true" className="mb-3 h-px w-12 bg-white/40" />
                <div className="text-right">
                  <p className="tabular-nums text-2xl font-bold sm:text-3xl">06:50</p>
                  <p className="text-xs text-white/70">{frontend.activeJourney.to}</p>
                </div>
              </div>
              <p className="mt-5 text-sm font-medium text-white/85">{copy.title} · {Math.max(0, 180 - session.clockMin)} min in demo</p>
              <Freshness observed={observed('journey summary', updatedAt)} now={now} className="mt-2 text-white/85" />
              <Button variant="primary" fullWidth className="mt-5 bg-white text-navy hover:bg-canvas" onClick={() => router.push('/journey')}>
                {t('action.openJourney')}
              </Button>
            </section>
          ) : (
            <section className="rounded-xl border border-divider bg-white p-5 sm:p-6 shadow-xs" aria-labelledby="no-journey-summary">
              <h2 id="no-journey-summary" className="text-xl font-semibold text-navy">{t('home.noJourneyHeading')}</h2>
              <p className="mt-2 text-sm leading-5 text-slate">{t('home.noJourneyDescription')}</p>
              <Button variant="primary" fullWidth className="mt-5" onClick={() => router.push('/plan')}>{t('home.planJourney')}</Button>
            </section>
          )}

          {hasOpenRefund ? (
            <Link href="/journey" className="rounded-xl border border-divider bg-white p-4 text-sm text-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">
              <span className="font-semibold text-navy">{t('home.refundUpdate')}</span><br />₹1,240 is being processed by your bank. Expected by 29 Aug · Simulated.
            </Link>
          ) : null}

          {/* Quick Tools 4-Grid */}
          <section aria-labelledby="quick-tools-heading" className="flex flex-col gap-3">
            <h2 id="quick-tools-heading" className="text-xl font-semibold text-navy">
              {t('home.quickToolsHeading')}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Link
                href="/pnr"
                className="flex min-h-24 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-action/40 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <PnrIcon className="h-6 w-6 text-action" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-navy">{t('home.pnrStatus')}</p>
                  <p className="text-xs text-slate">{t('home.liveChartBerth')}</p>
                </div>
              </Link>

              <Link
                href="/plan"
                className="flex min-h-24 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-action/40 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <TrainIcon className="h-6 w-6 text-action" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-navy">{t('home.bookTrains')}</p>
                  <p className="text-xs text-slate">{t('home.returnMultiCity')}</p>
                </div>
              </Link>

              <Link
                href="/services"
                className="flex min-h-24 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-action/40 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <SupportIcon className="h-6 w-6 text-action" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-navy">{t('home.onboardHelp')}</p>
                  <p className="text-xs text-slate">{t('home.foodCleaning')}</p>
                </div>
              </Link>

              <Link
                href="/account/grievances"
                className="flex min-h-24 flex-col justify-between rounded-xl border border-divider bg-white p-3.5 transition-colors hover:border-action/40 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <SafetyIcon className="h-6 w-6 text-orange" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-navy">{t('home.railMadad')}</p>
                  <p className="text-xs text-slate">{t('home.grievancesSafety')}</p>
                </div>
              </Link>
            </div>
          </section>

          {/* Plan Another Journey Section */}
          <section className="flex flex-col gap-3 rounded-xl border border-divider bg-white p-5" aria-labelledby="plan-heading">
            <div>
              <h2 id="plan-heading" className="text-xl font-semibold text-navy">{t('home.planAnotherJourney')}</h2>
              <p className="mt-1 text-sm text-slate">{t('home.planDescription')}</p>
            </div>
            <Button variant="secondary" fullWidth onClick={() => router.push('/plan')}>{t('action.search')}</Button>
          </section>

          {recentSearches.length > 0 ? (
            <section className="flex flex-col gap-3" aria-labelledby="recent-heading">
              <h2 id="recent-heading" className="text-xl font-semibold text-navy">{t('home.recentSearches')}</h2>
              <div className="grid gap-2">
                {recentSearches.map((search) => (
                  <Link
                    key={`${search.from}-${search.to}-${search.date}-${search.trainClass}`}
                    href="/plan"
                    className="rounded-xl border border-divider bg-white p-4 text-sm text-slate transition-colors hover:border-action/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    <span className="font-semibold text-navy">{search.from} → {search.to}</span> · {search.date} · Class {search.trainClass} · {search.quota}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <Link href="/trust" className="rounded-xl border border-divider bg-canvas p-4 text-sm text-navy transition-colors hover:border-slate/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">
            {t('home.trustNote')}
          </Link>
        </div>

        {/* Right Sidebar Column (4 cols) — Desktop Productivity Widgets */}
        <aside className="flex flex-col gap-5 lg:col-span-4" aria-label="Quick Rail Services">
          {/* Sidebar 1: Quick PNR Checker Widget */}
          <div className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-action/10 text-action">
                <PnrIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-navy">Quick PNR Enquiry</h3>
                <p className="text-[11px] text-slate">Live chart & coach status</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                maxLength={10}
                placeholder="Enter 10-digit PNR"
                defaultValue="0439304899"
                aria-label="10-digit PNR number"
                className="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-xs font-medium text-navy placeholder:text-slate/60 focus:border-action focus:outline-none"
              />
              <button
                type="button"
                onClick={() => router.push('/pnr')}
                className="shrink-0 rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy/90"
              >
                Track
              </button>
            </div>
          </div>

          {/* Sidebar 2: Tatkal Readiness Alert */}
          <div className="rounded-xl border border-orange/20 bg-[#FFF7F2] p-4.5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-orange/15 px-2.5 py-0.5 text-[10px] font-bold text-orange">
                ⚡ Tatkal Counter
              </span>
              <span className="text-[10px] font-semibold text-slate">Daily</span>
            </div>
            <h4 className="mt-2 text-sm font-bold text-navy">AC opens 10:00 AM · Non-AC 11:00 AM</h4>
            <p className="mt-1 text-xs text-slate">
              Autofill passenger profiles & instant UPI pay for sub-30s checkout.
            </p>
            <Link
              href="/tatkal"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-orange hover:underline"
            >
              Prepare Tatkal profile →
            </Link>
          </div>

          {/* Sidebar 3: Scenic Rail Journey Spotlight */}
          <div className="group overflow-hidden rounded-xl border border-divider bg-white shadow-xs">
            <div className="relative h-32 w-full overflow-hidden bg-navy">
              <img
                src="/images/scenic/chenab_bridge_himalayas.jpg"
                alt="Chenab Bridge"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                🏔️ Scenic Rail
              </span>
              <div className="absolute bottom-2.5 left-3 right-3 text-white">
                <p className="text-xs font-bold leading-tight">Chenab Bridge Vande Bharat</p>
                <p className="text-[10px] text-white/80">Kashmir Rail Link · World&apos;s Highest Arch</p>
              </div>
            </div>
            <div className="p-3.5">
              <p className="text-xs text-slate">Experience the engineering marvel of the Himalayan rail link.</p>
              <Link
                href="/discover/tourism"
                className="mt-2.5 block text-center rounded-lg border border-divider bg-canvas py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
              >
                Explore Tourism Packages
              </Link>
            </div>
          </div>

          {/* Sidebar 4: Station Retiring Rooms & Lounges */}
          <div className="rounded-xl border border-divider bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate">Station Stays</h4>
              <span className="rounded-full bg-cnf/15 px-2 py-0.5 text-[10px] font-bold text-cnf">Available</span>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-navy">Executive Lounges & Pod Dorms</p>
            <p className="mt-1 text-[11px] text-slate">Rest between connections at 120+ junction stations.</p>
            <Link
              href="/stay"
              className="mt-2.5 block text-center rounded-lg border border-[#C9D8F5] bg-white py-1.5 text-xs font-semibold text-action transition-colors hover:bg-[rgba(47,107,255,0.06)]"
            >
              Book Station Stay
            </Link>
          </div>

          {/* Sidebar 5: Rail Madad Direct 139 */}
          <div className="rounded-xl border border-divider bg-canvas p-4 text-xs text-slate">
            <p className="font-semibold text-navy">Need Emergency Railway Help?</p>
            <p className="mt-1">Dial <strong className="text-navy">139</strong> for 24x7 security, medical, or berth grievances.</p>
            <Link
              href="/account/grievances"
              className="mt-2 inline-block font-semibold text-action hover:underline"
            >
              File Rail Madad ticket online →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
