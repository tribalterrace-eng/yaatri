'use client';

import { useMemo } from 'react';

import { calculateDateEligibility } from '@/domain/rail/arp';
import type { SearchSelection, TripType } from '@/domain/rail/types';

export interface ConsequencePreviewProps {
  readonly selection: SearchSelection;
  readonly tripType: TripType;
  readonly returnDate: string;
  readonly selectedTrain?: { readonly number: string; readonly name: string } | null;
  /** Injected in tests so IST boundary behaviour is deterministic. */
  readonly now?: Date;
  readonly className?: string;
}

const QUOTA_LABEL: Record<string, string> = {
  GN: 'General',
  TQ: 'Tatkal',
  LD: 'Ladies',
  SS: 'Senior citizen',
  FT: 'Foreign Tourist',
};

function longDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months[m - 1]} ${y}`;
}

/**
 * Stage 4 — Consequence preview (Part 2). Shown once the route and date are
 * valid, right before the Search action, so what is about to happen is
 * spelled out rather than discovered on the results page.
 */
export function ConsequencePreview({ selection, tripType, returnDate, selectedTrain, now, className }: ConsequencePreviewProps) {
  const eligibility = useMemo(
    () =>
      calculateDateEligibility({
        originStation: selection.from,
        quota: selection.quota,
        trainNumber: selectedTrain?.number,
        now,
      }),
    [selection.from, selection.quota, selectedTrain?.number, now],
  );

  const returnEligibility = useMemo(
    () =>
      tripType === 'return'
        ? calculateDateEligibility({ originStation: selection.to, quota: selection.quota, now })
        : null,
    [tripType, selection.to, selection.quota, now],
  );

  const quotaLabel = QUOTA_LABEL[selection.quota] ?? selection.quota;
  const legs = selection.legs ?? [];

  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border border-divider bg-canvas p-4 text-sm ${className ?? ''}`}
      aria-label="Search summary"
    >
      <h3 className="text-sm font-bold text-navy">Before you search</h3>

      {tripType === 'multi-city' && legs.length > 0 ? (
        <ul className="flex flex-col gap-1">
          {legs.map((leg, index) => (
            <li key={index} className="text-navy">
              <span className="font-semibold">
                {leg.from || '—'} → {leg.to || '—'}
              </span>{' '}
              <span className="text-slate">· {leg.date ? longDate(leg.date) : '—'}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-navy">
          <span className="font-semibold">
            {selection.from} → {selection.to}
          </span>{' '}
          <span className="text-slate">· {longDate(selection.date)}</span>
          {tripType === 'return' ? (
            <>
              {' '}
              <span className="text-slate">· returning {longDate(returnDate)}</span>
            </>
          ) : null}
        </p>
      )}

      {tripType !== 'multi-city' ? (
        <p className="text-xs text-slate">
          Bookable through <span className="font-semibold text-navy tabular-nums">{longDate(eligibility.maxJourneyDate)}</span>
          {selectedTrain && eligibility.ruleCode !== 'STANDARD_60_DAYS' ? (
            <> · refined for {selectedTrain.number} {selectedTrain.name}</>
          ) : null}
        </p>
      ) : null}

      {returnEligibility ? (
        <p className="text-xs text-slate">
          Return leg bookable through{' '}
          <span className="font-semibold text-navy tabular-nums">{longDate(returnEligibility.maxJourneyDate)}</span>
        </p>
      ) : null}

      <dl className="grid grid-cols-3 gap-2 text-xs">
        <div>
          <dt className="text-slate">Class</dt>
          <dd className="font-semibold text-navy">{selection.trainClass}</dd>
        </div>
        <div>
          <dt className="text-slate">Quota</dt>
          <dd className="font-semibold text-navy">{quotaLabel}</dd>
        </div>
        <div>
          <dt className="text-slate">Passengers</dt>
          <dd className="font-semibold text-navy">{selection.passengers}</dd>
        </div>
      </dl>

      <p className="text-[11px] leading-4 text-slate">
        Applicable rule: <span className="font-semibold text-navy">{eligibility.ruleCode}</span>. {eligibility.originDateBasis}
      </p>
      <p className="text-[11px] leading-4 text-slate">
        Simulated booking rule · updated <span className="tabular-nums">{eligibility.sourceUpdatedAt.slice(0, 10)}</span>
      </p>
      <p className="text-[11px] leading-4 text-slate">
        Availability, berth allocation and fares are not confirmed until you search — this is only the booking-window
        check for the date you picked.
      </p>
      <p className="text-[11px] font-semibold leading-4 text-navy">
        Yaatri is an independent prototype, not affiliated with, endorsed by, or connected to Indian Railways or
        IRCTC. All data on this page is simulated.
      </p>
    </div>
  );
}
