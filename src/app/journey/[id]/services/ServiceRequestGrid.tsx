'use client';

import { useState, type ComponentType, type ReactNode, type SVGProps } from 'react';

import {
  CleaningIcon,
  ElderlyAssistanceIcon,
  FoodIcon,
  LinenIcon,
  MedicalIcon,
  PorterIcon,
  SafetyIcon,
  SecurityIcon,
  TemperatureIcon,
  ToiletIcon,
  WaterIcon,
  WheelchairIcon,
} from '@/components/icons';
import { ServiceRequestCard } from '@/components/journey';
import { BottomSheet, Button, EmptyState, ErrorState } from '@/components/ui';
import { isServiceOpen, isUrgent, type ServiceKind } from '@/domain/services/machine';
import type { ServiceRequest } from '@/domain/services/types';
import { demoId } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

export interface ServiceRequestGridProps {
  readonly journeyId: string;
}

const ICON: Record<ServiceKind, ComponentType<SVGProps<SVGSVGElement>>> = {
  food: FoodIcon,
  cleaning: CleaningIcon,
  toilet: ToiletIcon,
  water: WaterIcon,
  linen: LinenIcon,
  blanket: LinenIcon,
  pillow: LinenIcon,
  temperature: TemperatureIcon,
  porter: PorterIcon,
  wheelchair: WheelchairIcon,
  'elderly-assistance': ElderlyAssistanceIcon,
  medical: MedicalIcon,
  security: SecurityIcon,
  'women-safety': SafetyIcon,
};

const ETA_MIN: Record<ServiceKind, number | null> = {
  food: null,
  cleaning: 10,
  toilet: 10,
  water: 6,
  linen: 9,
  blanket: 8,
  pillow: 8,
  temperature: 7,
  porter: 12,
  wheelchair: 8,
  'elderly-assistance': 8,
  medical: null,
  security: null,
  'women-safety': null,
};

const MEANING: Record<ServiceKind, string> = {
  food: 'Order a meal for delivery at an upcoming stop.',
  cleaning: 'Staff will clean your berth area.',
  toilet: 'Cleaning staff will attend to the coach toilet.',
  water: 'A bottle of drinking water will be brought to your berth.',
  linen: 'Fresh linen will be brought to your berth.',
  blanket: 'A fresh blanket will be brought to your berth.',
  pillow: 'A fresh pillow will be brought to your berth.',
  temperature: 'Staff will check and adjust the coach temperature.',
  porter: 'A porter will help carry your luggage at the next stop.',
  wheelchair: 'Staff will bring a wheelchair to assist you.',
  'elderly-assistance': 'Staff will assist an elderly passenger at your berth.',
  medical: 'Onboard medical help will be sent to your berth immediately.',
  security: 'Onboard security will be sent to your berth immediately.',
  'women-safety': "Women's safety assistance will be dispatched to your coach immediately.",
};

function Shell({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">{children}</div>;
}

export function ServiceRequestGrid({ journeyId }: ServiceRequestGridProps) {
  const state = useSessionStore();
  const upsertServiceRequest = useSessionStore((store) => store.upsertServiceRequest);
  const [openKind, setOpenKind] = useState<ServiceKind | null>(null);
  const [activeCategory, setActiveCategory] = useState<'all' | 'hygiene' | 'comfort' | 'assistance' | 'safety'>('all');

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
  // rendering onboard services here even after the user has returned to
  // "Continue as demo" (which sets `demoJourneyActive: false`) and has no
  // journey. Same gate as `journey/page.tsx`, `/account` and `/services` —
  // `/services` already gates before rendering this grid, so this check is a
  // no-op there and only bites the direct `/journey/[id]/services` route.
  if (!state.demoJourneyActive) {
    return (
      <Shell>
        <EmptyState
          title="No active journey"
          body="Onboard services are available once you have a journey. Search and book a train to see them here."
          action={{ label: 'Plan a journey', href: '/plan' }}
        />
      </Shell>
    );
  }

  if (frontend.kind === 'unavailable') {
    return (
      <Shell>
        <ErrorState title="Onboard services are unavailable" body={frontend.error.message} preserved={frontend.error.preserved ?? []} altAction={{ label: 'Go to trips', href: '/journey' }} />
      </Shell>
    );
  }

  if (frontend.activeJourney.id !== journeyId) {
    return (
      <Shell>
        <ErrorState title="This journey isn't available" body="It may have been reset in this demo." preserved={['saved trips']} altAction={{ label: 'Go to trips', href: '/journey' }} />
      </Shell>
    );
  }

  const { activeJourney, ticket, now, serviceCatalog, serviceRequests } = frontend;
  const backHref = `/journey/${activeJourney.id}`;
  const seat = ticket.kind === 'available' ? ticket.value.passengers[0]?.status : null;
  const berthInfo = seat && (seat.kind === 'CNF' || seat.kind === 'RAC') ? { coach: seat.coach, berth: seat.berth } : null;
  const pnr = ticket.kind === 'available' ? ticket.value.pnr : '';

  const CATEGORY_MAP: Record<string, readonly ServiceKind[]> = {
    hygiene: ['cleaning', 'toilet', 'water'],
    comfort: ['linen', 'blanket', 'pillow', 'temperature'],
    assistance: ['porter', 'wheelchair', 'elderly-assistance'],
    safety: ['medical', 'security', 'women-safety'],
  };

  const catalog = serviceCatalog.filter((item) => {
    if (item.kind === 'food') return false;
    if (activeCategory === 'all') return true;
    return CATEGORY_MAP[activeCategory]?.includes(item.kind) ?? true;
  });
  const activeCatalogItem = serviceCatalog.find((item) => item.kind === openKind) ?? null;

  function existingOpenRequest(kind: ServiceKind): ServiceRequest | null {
    return serviceRequests.find((request) => request.kind === kind && isServiceOpen(request.state)) ?? null;
  }

  function submit(kind: ServiceKind) {
    if (!berthInfo) return;
    const request: ServiceRequest = {
      id: demoId('service', `${activeJourney.id}-${kind}`),
      idempotencyKey: `demo_service_${activeJourney.id}_${kind}`,
      kind,
      state: 'REQUESTED',
      journeyId: activeJourney.id,
      pnr,
      coach: berthInfo.coach,
      berth: berthInfo.berth,
      requestedAt: now,
      etaMin: ETA_MIN[kind],
    };
    upsertServiceRequest(request);
    setOpenKind(null);
  }

  const activeRequests = serviceRequests.filter((request) => isServiceOpen(request.state));

  return (
    <Shell>
      <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Onboard services</h1>
      <p className="text-sm leading-5 text-slate">
        Your train, coach and berth are attached automatically — you never need to tell us where you are.
      </p>

      {!berthInfo ? (
        <EmptyState title="Services need your seat" body="Requests open once your berth is confirmed." action={{ label: 'Back to journey', href: backHref }} />
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Service categories">
            {(['all', 'hygiene', 'comfort', 'assistance', 'safety'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
                className={`min-h-9 rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  activeCategory === cat
                    ? 'bg-navy text-white'
                    : 'bg-canvas text-slate hover:bg-slate/10 hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {catalog.map((item) => {
              const Icon = ICON[item.kind];
              const urgent = isUrgent(item.kind);
              const open = existingOpenRequest(item.kind);
              return (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => setOpenKind(item.kind)}
                  className={`flex min-h-16 flex-col items-center justify-between rounded-xl border p-4 text-center transition-all hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                    urgent
                      ? 'border-emergency/30 bg-[#FFF5F5] hover:border-emergency/60'
                      : 'border-divider bg-white hover:border-slate/40'
                  }`}
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    urgent ? 'bg-[#FEE2E2] text-emergency' : 'bg-canvas text-navy'
                  }`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="mt-2 text-sm font-semibold text-navy">{item.title}</span>
                  {urgent ? (
                    <span className="mt-1 rounded-full bg-emergency/10 px-2 py-0.5 text-[11px] font-semibold text-emergency">
                      Urgent
                    </span>
                  ) : null}
                  {open ? (
                    <span className="mt-1 rounded-full bg-action/10 px-2 py-0.5 text-[11px] font-semibold text-action">
                      Requested
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </>
      )}

      {activeRequests.length > 0 ? (
        <section className="flex flex-col gap-3" aria-labelledby="active-requests-heading">
          <h2 id="active-requests-heading" className="text-lg font-semibold text-navy">Your requests</h2>
          {activeRequests.map((request) => (
            <ServiceRequestCard key={request.id} request={request} now={now} />
          ))}
        </section>
      ) : null}

      {openKind ? (
        <BottomSheet open onClose={() => setOpenKind(null)} title={activeCatalogItem?.title ?? 'Service'}>
          {(() => {
            const existing = existingOpenRequest(openKind);
            if (existing) return <ServiceRequestCard request={existing} now={now} />;
            return (
              <div className="flex flex-col gap-4 pb-2">
                <p className="text-sm leading-5 text-slate">{MEANING[openKind]}</p>
                {isUrgent(openKind) ? <p className="text-sm font-semibold text-emergency">Urgent — sent to staff immediately.</p> : null}
                <div className="rounded-lg bg-canvas p-3 text-sm text-ink">
                  <p>{activeJourney.trainNumber} · {activeJourney.trainName}</p>
                  {berthInfo ? (
                    <p className="mt-1">
                      Coach {berthInfo.coach} · Berth {berthInfo.berth}
                    </p>
                  ) : null}
                </div>
                <Button variant="primary" fullWidth onClick={() => submit(openKind)}>
                  Request now
                </Button>
              </div>
            );
          })()}
        </BottomSheet>
      ) : null}
    </Shell>
  );
}
