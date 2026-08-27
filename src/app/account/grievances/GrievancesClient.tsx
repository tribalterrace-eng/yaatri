'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useShallow } from 'zustand/react/shallow';

import { GrievanceCard } from '@/components/account/GrievanceCard';
import { Button, EmptyState } from '@/components/ui';
import type { GrievanceRecord } from '@/domain/grievance/types';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';
import { useT } from '@/lib/use-t';

import { GrievanceForm } from './GrievanceForm';

export function GrievancesClient() {
  const t = useT();
  const {
    session,
    draft,
    savedPassengers,
    foodCart,
    serviceRequests,
    assistant,
    demoJourneyActive,
    grievances,
    addGrievance,
  } = useSessionStore(
    useShallow((s) => ({
      session: s.session,
      draft: s.draft,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      assistant: s.assistant,
      demoJourneyActive: s.demoJourneyActive,
      grievances: s.grievances,
      addGrievance: s.addGrievance,
    })),
  );
  const [showForm, setShowForm] = useState(false);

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

  const activeJourney = useMemo(
    () => (frontend.kind === 'ready' && demoJourneyActive ? frontend.activeJourney : null),
    [frontend, demoJourneyActive],
  );
  const activeTicket = useMemo(
    () => (frontend.kind === 'ready' && frontend.ticket.kind === 'available' ? frontend.ticket.value : null),
    [frontend],
  );

  function handleCreateGrievance(record: GrievanceRecord) {
    addGrievance(record);
    setShowForm(false);
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold leading-10 tracking-tight text-navy">
            {t('grievance.heading')}
          </h1>
          <p className="mt-1 text-sm text-slate">
            {t('grievance.descriptionPage')}
          </p>
        </div>
        <Link
          href="/account"
          className="inline-flex min-h-11 items-center rounded-lg border border-divider bg-white px-4 text-xs font-semibold text-navy hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          {t('grievance.backToAccount')}
        </Link>
      </div>

      {!showForm ? (
        <div className="flex items-center justify-between rounded-xl border border-divider bg-white p-6">
          <div>
            <h2 className="text-sm font-semibold text-navy">{t('grievance.needRecord')}</h2>
            <p className="text-xs text-slate">
              {t('grievance.localRecordNote')}
            </p>
          </div>
          <Button variant="primary" onClick={() => setShowForm(true)}>
            {t('grievance.file')}
          </Button>
        </div>
      ) : (
        <section className="rounded-xl border border-divider bg-white p-6" aria-labelledby="form-heading">
          <h2 id="form-heading" className="text-lg font-semibold text-navy">
            {t('grievance.newHeading')}
          </h2>
          <p className="mb-4 mt-0.5 text-xs text-slate">
            {activeJourney
              ? `Attached to your active journey on ${activeJourney.trainNumber} · ${activeJourney.trainName}`
              : t('grievance.enterDetails')}
          </p>
          <GrievanceForm
            activeTrainNumber={activeJourney?.trainNumber}
            activePnr={activeTicket?.pnr}
            now={frontend.now}
            onSubmit={handleCreateGrievance}
            onCancel={() => setShowForm(false)}
          />
        </section>
      )}

      {grievances.length > 0 ? (
        <section className="flex flex-col gap-4" aria-labelledby="history-heading">
          <h2 id="history-heading" className="text-lg font-semibold text-navy">
            {t('grievance.yourRecords')} ({grievances.length})
          </h2>
          {grievances.map((g) => (
            <GrievanceCard key={g.id} grievance={g} />
          ))}
        </section>
      ) : (
        <EmptyState
          title={t('grievance.none')}
          body={t('grievance.noneBody')}
        />
      )}

      <p className="text-xs leading-4 text-slate">
        {t('grievance.footerNote')}
      </p>
    </div>
  );
}
