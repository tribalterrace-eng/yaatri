import type { ReactElement } from 'react';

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
import { Freshness, RailProgress } from '@/components/rail';
import { Pill } from '@/components/ui';
import type { FoodOrder } from '@/domain/food/types';
import type { ServiceKind, ServiceState } from '@/domain/services/machine';
import type { ServiceRequest } from '@/domain/services/types';
import { observed, type IsoInstant } from '@/domain/shared/primitives';

export interface ServiceRequestCardProps {
  readonly request: ServiceRequest | FoodOrder;
  readonly now: IsoInstant;
  readonly title?: string;
  readonly actionHref?: string;
}

function isFoodOrder(request: ServiceRequest | FoodOrder): request is FoodOrder {
  return 'deliveryStation' in request;
}

function iconFor(kind: ServiceKind | 'food'): ReactElement {
  const className = 'h-5 w-5 text-navy';
  switch (kind) {
    case 'food': return <FoodIcon className={className} />;
    case 'cleaning': return <CleaningIcon className={className} />;
    case 'toilet': return <ToiletIcon className={className} />;
    case 'water': return <WaterIcon className={className} />;
    case 'linen': return <LinenIcon className={className} />;
    case 'blanket': return <LinenIcon className={className} />;
    case 'pillow': return <LinenIcon className={className} />;
    case 'porter': return <PorterIcon className={className} />;
    case 'wheelchair': return <WheelchairIcon className={className} />;
    case 'elderly-assistance': return <ElderlyAssistanceIcon className={className} />;
    case 'medical': return <MedicalIcon className={className} />;
    case 'security': return <SecurityIcon className={className} />;
    case 'women-safety': return <SafetyIcon className={className} />;
    case 'temperature': return <TemperatureIcon className={className} />;
  }
}

function labelFor(kind: ServiceKind | 'food'): string {
  if (kind === 'food') return 'Food order';
  if (kind === 'elderly-assistance') return 'Elderly assistance';
  if (kind === 'women-safety') return "Women's safety assistance";
  return `${kind.charAt(0).toUpperCase()}${kind.slice(1)} request`;
}

function stepsFor(state: ServiceState) {
  const currentIndex = state === 'COMPLETED' ? 3 : state === 'IN_PROGRESS' ? 2 : state === 'ASSIGNED' ? 1 : 0;
  return [
    { key: 'requested', label: 'Requested', state: currentIndex > 0 ? 'done' as const : 'current' as const },
    { key: 'assigned', label: 'Assigned', state: currentIndex > 1 ? 'done' as const : currentIndex === 1 ? 'current' as const : 'todo' as const },
    { key: 'way', label: 'On the way', state: currentIndex > 2 ? 'done' as const : currentIndex === 2 ? 'current' as const : 'todo' as const },
    { key: 'done', label: 'Done', state: currentIndex === 3 ? 'current' as const : 'todo' as const },
  ];
}

function meaningFor(state: ServiceState): string {
  if (state === 'REQUESTED') return 'Your request is recorded. We are finding the right staff member.';
  if (state === 'ASSIGNED') return 'A staff member is assigned and will come to your coach.';
  if (state === 'IN_PROGRESS') return 'Help is on the way to your berth.';
  if (state === 'COMPLETED') return 'This request is complete.';
  return 'This request was cancelled. You can ask for help again from Services.';
}

export function ServiceRequestCard({ request, now, title, actionHref }: ServiceRequestCardProps): ReactElement {
  const food = isFoodOrder(request);
  const kind = food ? 'food' : request.kind;
  const location = food ? `Delivery at ${request.deliveryStation}` : `${request.coach} · Berth ${request.berth}`;
  const cancelled = request.state === 'CANCELLED';

  return (
    <section className="rounded-xl border border-divider bg-white p-5" aria-label={title ?? labelFor(kind)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--bg-info)]">{iconFor(kind)}</span>
          <div>
            <h2 className="text-base font-semibold text-navy">{title ?? labelFor(kind)}</h2>
            <p className="mt-0.5 text-sm text-slate">{location}</p>
          </div>
        </div>
        <Pill tone={cancelled ? 'cancelled' : 'info'} label={cancelled ? 'Cancelled' : request.state.replace('_', ' ')} />
      </div>

      <p className="mt-4 text-sm leading-5 text-slate">{meaningFor(request.state)}</p>
      {!cancelled ? <RailProgress steps={stepsFor(request.state)} orientation="horizontal" className="mt-5" /> : null}

      <Freshness observed={observed(request.state, food ? request.placedAt : request.requestedAt)} now={now} className="mt-5" />
      {actionHref ? <a href={actionHref} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">View service status</a> : null}
    </section>
  );
}
