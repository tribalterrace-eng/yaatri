'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useShallow } from 'zustand/react/shallow';

import { JourneySummaryCard } from '@/components/journey';
import type { JourneySummaryCardCaseOverride } from '@/components/journey/JourneySummaryCard';
import { EmptyState } from '@/components/ui';
import { journeyCaseView, resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import { isRefundOpen } from '@/domain/resolve/machine';
import type { JourneyPhase } from '@/domain/journey/machine';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useT } from '@/lib/use-t';
import { useSessionStore } from '@/store/session';

type Bucket = 'upcoming' | 'active' | 'completed';

function bucketFor(phase: JourneyPhase): Bucket {
  if (phase === 'UPCOMING' || phase === 'PREPARING') return 'upcoming';
  if (phase === 'COMPLETED' || phase === 'CANCELLED') return 'completed';
  return 'active';
}

export default function JourneyPage() {
  const t = useT();
  const {
    session,
    draft,
    savedPassengers,
    foodCart,
    serviceRequests,
    assistant,
    demoJourneyActive,
  } = useSessionStore(
    useShallow((s) => ({
      session: s.session,
      draft: s.draft,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      assistant: s.assistant,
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
        assistant,
      }),
    [session, draft, savedPassengers, foodCart, serviceRequests, assistant],
  );

  const hasJourney = demoJourneyActive && frontend.kind === 'ready';
  const sections: ReadonlyArray<{ key: Bucket; heading: string; empty: string }> = [
    { key: 'upcoming', heading: t('journeyList.upcoming'), empty: t('journeyList.upcomingEmpty') },
    { key: 'active', heading: t('journeyList.active'), empty: t('journeyList.activeEmpty') },
    { key: 'completed', heading: t('journeyList.completed'), empty: t('journeyList.completedEmpty') },
  ];

  // Resolved through the one sanctioned selector (see
  // src/domain/assistant/journey-case-selector.ts) so this list only ever
  // shows the canonical Journey Case for the one scenario it actually
  // belongs to — never overlaid onto an unrelated seeded journey, and never
  // disagreeing with Home, Journey Space or Services on train, route, PNR,
  // coach or berth. When no case resolves (NONE or UNAVAILABLE),
  // `caseOverride` stays undefined and the card renders exactly as it did
  // before this selector was wired in here.
  const caseResolution = useMemo(
    () => resolveJourneyCase({ scenarioId: session.scenarioId, journeyActive: hasJourney }),
    [session.scenarioId, hasJourney],
  );
  const journeyCase = caseResolution.kind === 'CASE' ? caseResolution.case : null;
  const caseView = useMemo(() => (journeyCase ? journeyCaseView(journeyCase) : null), [journeyCase]);
  const caseOverride: JourneySummaryCardCaseOverride | undefined = useMemo(
    () =>
      caseView && journeyCase
        ? {
            routeLabel: caseView.routeLabel,
            trainNumber: journeyCase.legs[0]?.trainNumber ?? null,
            trainName: journeyCase.legs[0]?.trainName ?? null,
            pnr: caseView.pnr,
            coach: caseView.coach,
            berth: caseView.berth,
            updatedAt: journeyCase.updatedAt,
          }
        : undefined,
    [caseView, journeyCase],
  );

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6">
      <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('journeyList.heading')}</h1>

      {!hasJourney || frontend.kind !== 'ready' ? (
        <EmptyState
          title={t('journeyList.none')}
          body={t('journeyList.noneBody')}
          action={{ label: t('journeyList.planJourney'), href: '/plan' }}
        />
      ) : (
        (() => {
          const { activeJourney, refund, now } = frontend;
          const bucket = bucketFor(activeJourney.snapshot.phase);
          return (
            <div className="grid min-w-0 gap-6 lg:grid-cols-12">
              {[...sections]
                .sort((a, b) => Number(b.key === bucket) - Number(a.key === bucket))
                .map((section) => (
                <section
                  key={section.key}
                  aria-labelledby={`${section.key}-heading`}
                  className={`flex min-w-0 flex-col gap-3 ${section.key === bucket ? 'lg:col-span-8 lg:row-span-2' : 'rounded-xl border border-divider bg-white p-4 lg:col-span-4'}`}
                >
              <h2 id={`${section.key}-heading`} className="text-lg font-semibold text-navy">
                {section.heading}
              </h2>
              {bucket === section.key ? (
                <>
                  <JourneySummaryCard
                    journey={activeJourney}
                    now={now}
                    ticket={frontend.ticket}
                    href={`/journey/${activeJourney.id}`}
                    caseOverride={caseOverride}
                  />
                  {section.key === 'completed' && refund && isRefundOpen(refund.state) ? (
                    <Link
                      href={`/journey/${activeJourney.id}/refund`}
                      className="rounded-xl border border-divider bg-white p-4 text-sm text-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      <span className="font-semibold text-navy">{t('journeyList.refundUpdate')}</span>
                      <br />
                      {t('journeyList.refundBody')}
                    </Link>
                  ) : null}
                </>
              ) : (
                <p className="text-sm text-slate">{section.empty}</p>
              )}
                </section>
              ))}
            </div>
          );
        })()
      )}
    </div>
  );
}
