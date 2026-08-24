'use client';

import type { ReactNode } from 'react';

import Link from 'next/link';

import { InTransitFoodCard, JourneyLiveHeader, JourneySummaryCard, StationTimeline, TicketCard, WakeUpAlertCard } from '@/components/journey';
import { FoodIcon, SupportIcon } from '@/components/icons';
import { Freshness } from '@/components/rail';
import { EmptyState, ErrorState } from '@/components/ui';
import { isRefundOpen } from '@/domain/resolve/machine';
import { formatTimeIST } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

export interface JourneySpaceProps {
  readonly journeyId: string;
}

/**
 * The canonical demo journey date whenever no booking draft supplies one —
 * the same literal `src/lib/demo-view-models.ts`'s frozen `bookingContext`
 * falls back to for this exact case, not a new invented value.
 */
const DEFAULT_JOURNEY_DATE = '2026-08-24';

function Shell({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">{children}</div>;
}

export function JourneySpace({ journeyId }: JourneySpaceProps) {
  const state = useSessionStore();
  const frontend = getDemoFrontendState({
    session: state.session,
    draft: state.draft,
    savedPassengers: state.savedPassengers,
    foodCart: state.foodCart,
    serviceRequests: state.serviceRequests,
    assistant: state.assistant,
  });

  // Invariant 5 (BUILD/NEXT_SESSION_PICKUP.md §4): `getDemoFrontendState`
  // derives a journey from the scenario alone and never consults
  // `demoJourneyActive`, so without this check a journey viewed earlier keeps
  // rendering full live status, PNR and route here even after the user has
  // returned to "Continue as demo" (which sets `demoJourneyActive: false`) and
  // has no journey. Same gate as `journey/page.tsx`, `/account` and `/services`.
  if (!state.demoJourneyActive) {
    return (
      <Shell>
        <EmptyState
          title="No active journey"
          body="Your journey space is available once you have a journey. Search and book a train to see it here."
          action={{ label: 'Plan a journey', href: '/plan' }}
        />
      </Shell>
    );
  }

  if (frontend.kind === 'unavailable') {
    return (
      <Shell>
        <ErrorState
          title="This journey isn't available"
          body={frontend.error.message}
          preserved={frontend.error.preserved ?? []}
          altAction={{ label: 'Go to trips', href: '/journey' }}
        />
      </Shell>
    );
  }

  if (frontend.activeJourney.id !== journeyId) {
    return (
      <Shell>
        <ErrorState
          title="This journey isn't available"
          body="It may have been reset in this demo. Nothing you saved was lost."
          preserved={['saved passengers', 'saved trips']}
          altAction={{ label: 'Go to trips', href: '/journey' }}
        />
      </Shell>
    );
  }

  const { activeJourney, ticket, now, refund } = frontend;
  const nextStop = activeJourney.snapshot.nextStop.value;
  const delayMin = activeJourney.snapshot.delayMin.value;

  return (
    <Shell>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Journey Space</h1>
          <p className="text-sm text-slate">Live in-transit tracking, tickets, and onboard dining</p>
        </div>
      </div>

      <JourneyLiveHeader journey={activeJourney} />

      {activeJourney.offline ? (
        <p role="status" className="rounded-lg bg-[var(--bg-info)] px-3 py-2 text-sm leading-5 text-info-text">
          Offline · Live position, delay and platform may not reflect the latest update. Your ticket below is safe.
        </p>
      ) : null}

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column (7 cols): Route Progression, Platform, & Timeline */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          <JourneySummaryCard journey={activeJourney} now={now} ticket={ticket} />

          <section className="rounded-xl border border-divider bg-white p-5 shadow-xs" aria-labelledby="route-heading">
            <h2 id="route-heading" className="text-lg font-semibold text-navy">Route</h2>
            <p className="mt-2 text-sm leading-5 text-slate">
              {delayMin > 0 ? `Running ${delayMin} minutes late. ` : 'Running on the simulated schedule. '}
              {nextStop ? `Next station: ${nextStop.stationName}, expected ${formatTimeIST(nextStop.expected)}.` : 'No further stop is tracked for this journey.'}
            </p>
            <StationTimeline
              trainNumber={activeJourney.trainNumber}
              from={activeJourney.from}
              to={activeJourney.to}
              journeyDate={state.draft?.selection.date ?? DEFAULT_JOURNEY_DATE}
              delayMin={delayMin}
              nextStationCode={nextStop?.stationCode ?? null}
              className="mt-4"
            />
            <Freshness observed={activeJourney.snapshot.nextStop} now={now} className="mt-4" />
          </section>

          <section className="rounded-xl border border-divider bg-white p-5 shadow-xs" aria-labelledby="platform-heading">
            <h2 id="platform-heading" className="text-lg font-semibold text-navy">Platform</h2>
            <p className="mt-2 text-sm font-medium text-ink">{activeJourney.platform.title}</p>
            <p className="mt-1 text-sm leading-5 text-slate">{activeJourney.platform.meaning}</p>
            <Freshness observed={activeJourney.platform} now={now} className="mt-3" />
          </section>

          <div className="flex items-center justify-between rounded-xl border border-divider bg-white p-4 text-xs text-slate shadow-xs">
            <span>Journey disrupted or chart prepared before cancellation?</span>
            <Link
              href={`/journey/${activeJourney.id}/tdr`}
              className="font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              File TDR claim →
            </Link>
          </div>

          <p className="text-sm leading-5 text-slate">
            Need help with this journey? Use <strong className="font-medium text-navy">Ask</strong> in the corner for prepared questions.
          </p>
        </div>

        {/* Right Column (5 cols): Ticket, In-Transit Food, Alarms, & Services */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {ticket.kind === 'available' ? (
            <TicketCard ticket={ticket.value} now={now} cachedAt={ticket.cachedAt} offline={activeJourney.offline} />
          ) : (
            <section className="rounded-xl border border-divider bg-white p-4 shadow-xs">
              <h2 className="text-lg font-semibold text-navy">Ticket</h2>
              <p className="mt-2 text-sm leading-5 text-slate">{ticket.meaning}</p>
            </section>
          )}

          {/* In-Transit Dining Tray with Station Cutoff & Dishes */}
          <InTransitFoodCard journey={activeJourney} ticket={ticket} />

          <WakeUpAlertCard
            journeyId={activeJourney.id}
            destinationStation={activeJourney.to}
            arrivalOffsetMin={180}
            currentClockMin={state.session.clockMin}
            now={now}
          />

          <section className="grid grid-cols-2 gap-3" aria-label="Onboard help">
            <Link
              href={`/journey/${activeJourney.id}/food`}
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#C9D8F5] bg-white px-4 py-3 text-sm font-medium text-action hover:bg-[rgba(47,107,255,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <FoodIcon className="h-5 w-5" aria-hidden="true" /> Order food
            </Link>
            <Link
              href={`/journey/${activeJourney.id}/services`}
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#C9D8F5] bg-white px-4 py-3 text-sm font-medium text-action hover:bg-[rgba(47,107,255,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <SupportIcon className="h-5 w-5" aria-hidden="true" /> Onboard services
            </Link>
          </section>

          {refund && isRefundOpen(refund.state) ? (
            <Link
              href={`/journey/${activeJourney.id}/refund`}
              className="rounded-xl border border-divider bg-white p-4 text-sm text-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <span className="font-semibold text-navy">Refund update</span>
              <br />
              Your refund is still being processed. View the timeline.
            </Link>
          ) : null}
        </div>
      </div>
    </Shell>
  );
}
