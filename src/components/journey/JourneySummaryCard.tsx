import type { ReactElement } from 'react';

import { Freshness, RailProgress, StatusExplained } from '@/components/rail';
import { Pill } from '@/components/ui';
import { availabilityMeaning } from '@/lib/rail-display';
import type { DemoJourneyViewModel, DemoTicketState } from '@/lib/demo-view-models';
import { observed, type IsoInstant } from '@/domain/shared/primitives';

/**
 * Facts from a resolved Journey Case (see `resolveJourneyCase` /
 * `journeyCaseView` in `src/domain/assistant/journey-case-selector.ts`),
 * projected down to exactly what this card needs to present the case as
 * authority instead of the frontend's own single-leg fixture. A field is
 * `null` when the case genuinely does not know it — the card renders an
 * explicit "Unknown" for that field, never a value borrowed from `journey`
 * or `ticket`.
 */
export interface JourneySummaryCardCaseOverride {
  readonly routeLabel: string;
  readonly trainNumber: string | null;
  readonly trainName: string | null;
  readonly pnr: string | null;
  readonly coach: string | null;
  readonly berth: number | null;
  readonly updatedAt: IsoInstant;
}

export interface JourneySummaryCardProps {
  readonly journey: DemoJourneyViewModel;
  readonly now: IsoInstant;
  readonly href?: string;
  readonly ticket?: DemoTicketState;
  /**
   * When a Journey Case has resolved for the active scenario, pass its
   * facts here so this card shows the case's train identity, route, PNR
   * and coach/berth instead of `journey`'s/`ticket`'s. Optional and
   * additive: every existing caller that omits this prop renders exactly
   * as it did before this prop existed.
   */
  readonly caseOverride?: JourneySummaryCardCaseOverride;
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

function renderTicketStatus(
  ticket: DemoTicketState,
  journey: DemoJourneyViewModel,
  href?: string
): ReactElement {
  if (ticket.kind === 'unknown' || ticket.kind === 'none') {
    return (
      <div className="mt-5 flex flex-col gap-1">
        <p className="text-[15px] text-[#3F4750]">{ticket.meaning}</p>
        {href ? (
          <a href={href} className="inline-flex items-center min-h-11 px-2 text-sm font-medium text-action">
            View ticket details
          </a>
        ) : null}
      </div>
    );
  }

  const passengers = ticket.value.passengers;
  const wlPax = passengers.find((p) => p.status.kind === 'WL');
  const racPax = passengers.find((p) => p.status.kind === 'RAC');

  let codeText = 'CNF';
  let meaningText = 'Confirmed. You have a berth.';
  let codeColor = 'text-cnf';
  let marker = <span data-marker="CNF" aria-hidden="true" className="block h-3 w-3 rounded-full bg-cnf" />;
  let confidence: { level: 'likely' | 'uncertain' | 'unlikely'; basis: string } | undefined = undefined;

  if (wlPax && wlPax.status.kind === 'WL') {
    codeText = `WL ${wlPax.status.position}`;
    meaningText = 'Not confirmed yet. Check the charting update before travel.';
    codeColor = 'text-[#B45309]';
    marker = (
      <span
        data-marker="WL"
        aria-hidden="true"
        className="box-border block h-3 w-3 rounded-full border-2 border-wl bg-white"
      />
    );
    if (journey.availability.confidence && journey.availability.basis) {
      confidence = {
        level: journey.availability.confidence,
        basis: journey.availability.basis,
      };
    }
  } else if (racPax && racPax.status.kind === 'RAC') {
    codeText = `RAC ${racPax.status.position}`;
    meaningText = 'You can board. Your final berth may change.';
    codeColor = 'text-rac';
    marker = (
      <span
        data-marker="RAC"
        aria-hidden="true"
        className="box-border block h-3 w-3 rounded-full border-[1.5px] border-rac"
        style={{ background: 'linear-gradient(90deg, var(--rac) 50%, #FFFFFF 50%)' }}
      />
    );
  } else {
    // All active passengers CNF
    const firstCnf = passengers.find((p) => p.status.kind === 'CNF');
    if (passengers.length === 1 && firstCnf && firstCnf.status.kind === 'CNF') {
      codeText = `CNF · ${firstCnf.status.coach}-${firstCnf.status.berth}`;
    } else {
      codeText = 'CNF';
    }
    meaningText = 'Confirmed. You have a berth.';
    codeColor = 'text-cnf';
    marker = <span data-marker="CNF" aria-hidden="true" className="block h-3 w-3 rounded-full bg-cnf" />;
  }

  return (
    <div className="mt-5 flex items-start gap-3.5">
      <span className="mt-1.5 flex-shrink-0">{marker}</span>
      <div className="flex flex-col gap-1">
        <div className={`text-base font-semibold ${codeColor}`}>{codeText}</div>
        <div className="text-[15px] text-[#3F4750]">{meaningText}</div>
        {confidence ? (
          <>
            <div className="text-sm text-slate">{confidence.basis}</div>
            <div className="text-xs text-slate">Not a guarantee. Simulated.</div>
          </>
        ) : null}
        {href ? (
          <a href={href} className="inline-flex items-center min-h-11 px-2 text-sm font-medium text-action">
            View ticket details
          </a>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The case's own PNR and coach/berth, in place of `renderTicketStatus`'s
 * scenario-derived ticket. A missing case fact renders literally "Unknown"
 * — never a placeholder, and never `ticket`'s or `journey`'s value.
 */
function renderCaseStatus(caseOverride: JourneySummaryCardCaseOverride, href?: string): ReactElement {
  const seatLabel =
    caseOverride.coach !== null && caseOverride.berth !== null
      ? `Coach ${caseOverride.coach} · Berth ${caseOverride.berth}`
      : 'Unknown';

  return (
    <div className="mt-5 flex flex-col gap-1">
      <div className="text-base font-semibold text-navy">PNR {caseOverride.pnr ?? 'Unknown'}</div>
      <div className="text-[15px] text-[#3F4750]">{seatLabel}</div>
      <p className="text-xs text-slate">Simulated Journey Case · a demo-only reference, not a lookup key.</p>
      {href ? (
        <a href={href} className="inline-flex items-center min-h-11 px-2 text-sm font-medium text-action">
          View ticket details
        </a>
      ) : null}
    </div>
  );
}

export function JourneySummaryCard({ journey, now, href, ticket, caseOverride }: JourneySummaryCardProps): ReactElement {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="tabular text-xs font-semibold text-slate">
            {caseOverride ? caseOverride.trainNumber ?? 'Unknown' : journey.trainNumber}
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-[-0.02em] text-navy">
            {caseOverride ? caseOverride.trainName ?? 'Unknown' : journey.trainName}
          </h2>
        </div>
        <Pill tone="info" label={phaseLabel[journey.snapshot.phase]} />
      </div>

      {caseOverride ? (
        // The case's own route — spans every leg (e.g. "Mumbai → Delhi →
        // Dehradun"), so it never fits the two-station from/to grid below,
        // which is only ever accurate for a single-leg scenario journey.
        <p className="mt-5 text-sm font-medium text-ink">{caseOverride.routeLabel}</p>
      ) : (
        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <p className="text-sm font-medium text-ink">{journey.from}</p>
          <span aria-hidden="true" className="h-px w-10 bg-divider" />
          <p className="text-right text-sm font-medium text-ink">{journey.to}</p>
        </div>
      )}

      <p className="mt-4 text-sm leading-5 text-slate">
        {journey.snapshot.delayMin.value > 0
          ? `${journey.snapshot.delayMin.value} minutes late. `
          : 'Running to the simulated schedule. '}
        <span className="font-medium text-ink">{journey.platform.title}</span>. {journey.platform.meaning}
      </p>
      <Freshness
        observed={caseOverride ? observed(null, caseOverride.updatedAt) : journey.platform}
        now={now}
        className="mt-2"
      />

      <RailProgress steps={journey.railSteps} orientation="horizontal" className="mt-5" />

      {caseOverride ? (
        renderCaseStatus(caseOverride, href)
      ) : ticket ? (
        renderTicketStatus(ticket, journey, href)
      ) : (
        <StatusExplained
          band={journey.availability.value}
          meaning={availabilityMeaning(journey.availability.value)}
          confidence={
            journey.availability.confidence && journey.availability.basis
              ? { level: journey.availability.confidence, basis: journey.availability.basis }
              : undefined
          }
          actionLabel={href ? 'View ticket details' : undefined}
          actionHref={href}
          className="mt-5"
        />
      )}
    </>
  );

  return <section className="min-w-0 rounded-xl border border-divider bg-white p-5">{content}</section>;
}
