'use client';

import { EmptyState } from '@/components/ui';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

import { ServiceRequestGrid } from '../journey/[id]/services/ServiceRequestGrid';

export default function ServicesPage() {
  const state = useSessionStore();
  const frontend = getDemoFrontendState({
    session: state.session,
    draft: state.draft,
    savedPassengers: state.savedPassengers,
    foodCart: state.foodCart,
    serviceRequests: state.serviceRequests,
    assistant: state.assistant,
  });

  if (!state.demoJourneyActive || frontend.kind !== 'ready') {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Services</h1>
        <EmptyState
          title="No active journey"
          body="Onboard services are available once you have a journey. Search and book a train to see them here."
          action={{ label: 'Plan a journey', href: '/plan' }}
        />
      </div>
    );
  }

  return <ServiceRequestGrid journeyId={frontend.activeJourney.id} />;
}
