'use client';

import Link from 'next/link';

import { JourneySummaryCard } from '@/components/journey';
import { EmptyState } from '@/components/ui';
import { isRefundOpen } from '@/domain/resolve/machine';
import type { JourneyPhase } from '@/domain/journey/machine';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

type Bucket = 'upcoming' | 'active' | 'completed';

function bucketFor(phase: JourneyPhase): Bucket {
  if (phase === 'UPCOMING' || phase === 'PREPARING') return 'upcoming';
  if (phase === 'COMPLETED' || phase === 'CANCELLED') return 'completed';
  return 'active';
}

const SECTIONS: ReadonlyArray<{ key: Bucket; heading: string; empty: string }> = [
  { key: 'upcoming', heading: 'Upcoming', empty: 'No upcoming trips.' },
  { key: 'active', heading: 'Active', empty: 'No trip in progress right now.' },
  { key: 'completed', heading: 'Completed', empty: 'No completed trips yet.' },
];

export default function JourneyPage() {
  const state = useSessionStore();
  const frontend = getDemoFrontendState({
    session: state.session,
    draft: state.draft,
    savedPassengers: state.savedPassengers,
    foodCart: state.foodCart,
    serviceRequests: state.serviceRequests,
    assistant: state.assistant,
  });

  const hasJourney = state.demoJourneyActive && frontend.kind === 'ready';

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Your trips</h1>

      {!hasJourney || frontend.kind !== 'ready' ? (
        <EmptyState
          title="No trips yet"
          body="Search and book a train to see it here."
          action={{ label: 'Plan a journey', href: '/plan' }}
        />
      ) : (
        (() => {
          const { activeJourney, refund, now } = frontend;
          const bucket = bucketFor(activeJourney.snapshot.phase);
          return SECTIONS.map((section) => (
            <section key={section.key} aria-labelledby={`${section.key}-heading`} className="flex flex-col gap-3">
              <h2 id={`${section.key}-heading`} className="text-lg font-semibold text-navy">
                {section.heading}
              </h2>
              {bucket === section.key ? (
                <>
                  <JourneySummaryCard journey={activeJourney} now={now} ticket={frontend.ticket} href={`/journey/${activeJourney.id}`} />
                  {section.key === 'completed' && refund && isRefundOpen(refund.state) ? (
                    <Link
                      href={`/journey/${activeJourney.id}/refund`}
                      className="rounded-xl border border-divider bg-white p-4 text-sm text-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      <span className="font-semibold text-navy">Refund update</span>
                      <br />
                      Your refund is still being processed. View the timeline.
                    </Link>
                  ) : null}
                </>
              ) : (
                <p className="text-sm text-slate">{section.empty}</p>
              )}
            </section>
          ));
        })()
      )}
    </div>
  );
}
