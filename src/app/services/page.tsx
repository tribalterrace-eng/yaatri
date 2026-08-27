'use client';

import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { EmptyState } from '@/components/ui';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useT } from '@/lib/use-t';
import { useSessionStore } from '@/store/session';

import { ServiceRequestGrid } from '../journey/[id]/services/ServiceRequestGrid';

export default function ServicesPage() {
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

  if (!demoJourneyActive || frontend.kind !== 'ready') {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">{t('services.heading')}</h1>
        <EmptyState
          title={t('services.noJourney')}
          body={t('services.noJourneyBody')}
          action={{ label: t('services.planJourney'), href: '/plan' }}
        />
      </div>
    );
  }

  return <ServiceRequestGrid journeyId={frontend.activeJourney.id} />;
}
