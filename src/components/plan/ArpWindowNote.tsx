'use client';

import { useMemo } from 'react';

import { calculateDateEligibility } from '@/domain/rail/arp';

export interface ArpWindowNoteProps {
  readonly originStation?: string;
  readonly quota?: string;
  readonly trainNumber?: string;
  readonly trainName?: string;
  readonly now?: Date;
}

function longDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[m - 1]} ${y}`;
}

/**
 * The booking window, stated next to the date strip rather than hidden behind
 * the calendar. When a train has been selected, the window shown here is the
 * one re-run against that train and quota.
 */
export function ArpWindowNote({ originStation, quota, trainNumber, trainName, now }: ArpWindowNoteProps) {
  const eligibility = useMemo(
    () => calculateDateEligibility({ originStation, quota, trainNumber, now }),
    [originStation, quota, trainNumber, now]
  );

  const refined = eligibility.ruleCode !== 'STANDARD_60_DAYS';

  return (
    <p className="text-[11px] leading-4 text-slate">
      <span className="font-semibold text-navy">
        Bookable through <span className="tabular-nums">{longDate(eligibility.maxJourneyDate)}</span>
      </span>
      {refined && trainNumber ? (
        <>
          {' · '}
          <span className="font-semibold text-orange">
            Refined for {trainName ? `${trainNumber} ${trainName}` : trainNumber}
            {quota ? ` · quota ${quota}` : ''}
          </span>
        </>
      ) : null}
      {' · '}
      Counted from the train&apos;s originating station, not your boarding station. Simulated rule.
    </p>
  );
}
