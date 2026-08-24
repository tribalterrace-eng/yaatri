'use client';

import type { ReactNode } from 'react';

import Link from 'next/link';

import { JourneySummaryCard, TicketCard } from '@/components/journey';
import { FoodIcon, SupportIcon } from '@/components/icons';
import { Freshness, RailProgress, type RailStep } from '@/components/rail';
import { ErrorState } from '@/components/ui';
import { isRefundOpen } from '@/domain/resolve/machine';
import { formatTimeIST } from '@/domain/shared/primitives';
import type { StopCall } from '@/domain/journey/types';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

export interface JourneySpaceProps {
  readonly journeyId: string;
}

function routeSteps(route: readonly StopCall[]): RailStep[] {
  const nextIndex = route.findIndex((stop) => stop.isNext);
  return route.map((stop, index) => ({
    key: stop.stationCode,
    label: stop.stationName,
    sublabel: formatTimeIST(stop.expected),
    state: nextIndex < 0 ? 'todo' : index < nextIndex ? 'done' : index === nextIndex ? 'current' : 'todo',
  }));
}

function Shell({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">{children}</div>;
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
      <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Journey Space</h1>

      {activeJourney.offline ? (
        <p role="status" className="rounded-lg bg-[var(--bg-info)] px-3 py-2 text-sm leading-5 text-info-text">
          Offline · Live position, delay and platform may not reflect the latest update. Your ticket below is safe.
        </p>
      ) : null}

      <JourneySummaryCard journey={activeJourney} now={now} />

      {ticket.kind === 'available' ? (
        <TicketCard ticket={ticket.value} now={now} cachedAt={ticket.cachedAt} offline={activeJourney.offline} />
      ) : (
        <section className="rounded-xl border border-divider bg-white p-4">
          <h2 className="text-lg font-semibold text-navy">Ticket</h2>
          <p className="mt-2 text-sm leading-5 text-slate">{ticket.meaning}</p>
        </section>
      )}

      <section className="rounded-xl border border-divider bg-white p-4" aria-labelledby="route-heading">
        <h2 id="route-heading" className="text-lg font-semibold text-navy">Route</h2>
        <p className="mt-2 text-sm leading-5 text-slate">
          {delayMin > 0 ? `Running ${delayMin} minutes late. ` : 'Running on the simulated schedule. '}
          {nextStop ? `Next station: ${nextStop.stationName}, expected ${formatTimeIST(nextStop.expected)}.` : 'No further stop is tracked for this journey.'}
        </p>
        <RailProgress orientation="vertical" steps={routeSteps(activeJourney.snapshot.route)} className="mt-4" />
        <Freshness observed={activeJourney.snapshot.nextStop} now={now} className="mt-4" />
      </section>

      <section className="rounded-xl border border-divider bg-white p-4" aria-labelledby="platform-heading">
        <h2 id="platform-heading" className="text-lg font-semibold text-navy">Platform</h2>
        <p className="mt-2 text-sm font-medium text-ink">{activeJourney.platform.title}</p>
        <p className="mt-1 text-sm leading-5 text-slate">{activeJourney.platform.meaning}</p>
        <Freshness observed={activeJourney.platform} now={now} className="mt-3" />
      </section>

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

      <p className="text-sm leading-5 text-slate">
        Need help with this journey? Use <strong className="font-medium text-navy">Ask</strong> in the corner for prepared questions.
      </p>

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
    </Shell>
  );
}
