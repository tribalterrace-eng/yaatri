'use client';

import { useState } from 'react';
import Link from 'next/link';

import { GrievanceCard } from '@/components/account/GrievanceCard';
import { Button, EmptyState } from '@/components/ui';
import type { GrievanceRecord } from '@/domain/grievance/types';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

import { GrievanceForm } from './GrievanceForm';

export function GrievancesClient() {
  const store = useSessionStore();
  const [showForm, setShowForm] = useState(false);

  const frontend = getDemoFrontendState({
    session: store.session,
    draft: store.draft,
    savedPassengers: store.savedPassengers,
    foodCart: store.foodCart,
    serviceRequests: store.serviceRequests,
    assistant: store.assistant,
  });

  const activeJourney = frontend.kind === 'ready' && store.demoJourneyActive ? frontend.activeJourney : null;
  const activeTicket = frontend.kind === 'ready' && frontend.ticket.kind === 'available' ? frontend.ticket.value : null;

  function handleCreateGrievance(record: GrievanceRecord) {
    store.addGrievance(record);
    setShowForm(false);
  }

  const grievances = store.grievances;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
            Rail Madad Grievances
          </h1>
          <p className="mt-1 text-sm text-slate">
            File complaints, report onboard issues, and track official railway resolution.
          </p>
        </div>
        <Link
          href="/account"
          className="rounded-lg border border-divider bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-canvas"
        >
          Back to Account
        </Link>
      </div>

      {!showForm ? (
        <div className="flex items-center justify-between rounded-xl border border-divider bg-white p-4">
          <div>
            <h2 className="text-sm font-semibold text-navy">Need official assistance?</h2>
            <p className="text-xs text-slate">
              Complaints are registered with Indian Railways operations and tracked with a unique reference.
            </p>
          </div>
          <Button variant="primary" onClick={() => setShowForm(true)}>
            File grievance
          </Button>
        </div>
      ) : (
        <section className="rounded-xl border border-divider bg-white p-5" aria-labelledby="form-heading">
          <h2 id="form-heading" className="text-lg font-semibold text-navy">
            File a New Grievance
          </h2>
          <p className="mb-4 mt-0.5 text-xs text-slate">
            {activeJourney
              ? `Attached to your active journey on ${activeJourney.trainNumber} · ${activeJourney.trainName}`
              : 'Enter your train details below'}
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
            Your Grievances ({grievances.length})
          </h2>
          {grievances.map((g) => (
            <GrievanceCard key={g.id} grievance={g} />
          ))}
        </section>
      ) : (
        <EmptyState
          title="No grievances filed"
          body="Any complaints or assistance requests submitted to Rail Madad will appear here with live tracking."
        />
      )}

      <p className="text-xs leading-4 text-slate">
        Yaatri prototype simulates Rail Madad complaint tracking with realistic status workflows.
      </p>
    </div>
  );
}
