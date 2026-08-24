import type { ReactElement } from 'react';

import { Freshness, RailProgress, StatusExplained } from '@/components/rail';
import { Pill } from '@/components/ui';
import { availabilityMeaning } from '@/lib/rail-display';
import type { DemoJourneyViewModel } from '@/lib/demo-view-models';
import type { IsoInstant } from '@/domain/shared/primitives';

export interface JourneySummaryCardProps {
  readonly journey: DemoJourneyViewModel;
  readonly now: IsoInstant;
  readonly href?: string;
}

const phaseLabel: Record<DemoJourneyViewModel['snapshot']['phase'], string> = {
  UPCOMING: 'Upcoming journey',
  PREPARING: 'Preparing to travel',
  AT_STATION: 'At the station',
  ONBOARD: 'Onboard',
  ARRIVING: 'Arriving soon',
  COMPLETED: 'Journey completed',
  CANCELLED: 'Journey cancelled',
};

export function JourneySummaryCard({ journey, now, href }: JourneySummaryCardProps): ReactElement {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="tabular text-xs font-semibold text-slate">{journey.trainNumber}</p>
          <h2 className="mt-1 text-xl font-semibold tracking-[-0.02em] text-navy">{journey.trainName}</h2>
        </div>
        <Pill tone="info" label={phaseLabel[journey.snapshot.phase]} />
      </div>

      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <p className="text-sm font-medium text-ink">{journey.from}</p>
        <span aria-hidden="true" className="h-px w-10 bg-divider" />
        <p className="text-right text-sm font-medium text-ink">{journey.to}</p>
      </div>

      <p className="mt-4 text-sm leading-5 text-slate">
        {journey.snapshot.delayMin.value > 0
          ? `${journey.snapshot.delayMin.value} minutes late. `
          : 'Running to the simulated schedule. '}
        <span className="font-medium text-ink">{journey.platform.title}</span>. {journey.platform.meaning}
      </p>
      <Freshness observed={journey.platform} now={now} className="mt-2" />

      <RailProgress steps={journey.railSteps} orientation="horizontal" className="mt-5" />
      <StatusExplained
        band={journey.availability.value}
        meaning={availabilityMeaning(journey.availability.value)}
        confidence={journey.availability.confidence && journey.availability.basis
          ? { level: journey.availability.confidence, basis: journey.availability.basis }
          : undefined}
        actionLabel={href ? 'View ticket details' : undefined}
        actionHref={href}
        className="mt-5"
      />
    </>
  );

  return <section className="rounded-xl border border-divider bg-white p-5">{content}</section>;
}
