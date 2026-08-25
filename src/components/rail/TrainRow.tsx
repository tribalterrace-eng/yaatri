import type { ReactElement } from 'react';
import Link from 'next/link';

import {
  DAYS,
  type Quota,
  type RunDay,
  type TrainClass,
  type TrainSearchResult,
} from '@/domain/rail/types';
import { dayOffsetIST, formatDuration, formatINR, formatTimeIST } from '@/domain/shared/primitives';
import type { IsoInstant } from '@/domain/shared/primitives';
import type { MessageKey } from '@/lib/i18n';
import { useT } from '@/lib/use-t';

import { cx } from './cx';
import { Freshness } from './Freshness';
import { StatusExplained } from './StatusExplained';

/**
 * TrainRow — the comparison row (BUILD/03_DESIGN.md §5): times, duration,
 * class, quota, availability + meaning, fare, freshness. The single most
 * looked-at component in the product — one implementation, reused by every
 * screen that lists trains.
 *
 * Layout follows design/Mobile-Compare.dc.html at 360px (mobile: stacked
 * card, whole card is the tap target) and switches to the horizontal row
 * from design/Desktop-Compare.dc.html at md+ (same DOM, breakpoint classes
 * only — no separate desktop component).
 */

export interface TrainRowProps {
  readonly result: TrainSearchResult;
  readonly quota: Quota;
  /** The plain-language sentence for `StatusExplained` — code + meaning + action (BUILD/02_SPEC.md §3). */
  readonly meaning: string;
  readonly actionLabel?: string;
  /**
   * When given, the whole card becomes one `next/link` tap target — no
   * separate "Select" button on mobile. Also gates the md+ "Select"
   * affordance (there is nothing to select without a destination).
   */
  readonly href?: string;
  readonly now: IsoInstant;
  /**
   * `TrainSearchResult` (src/domain/rail/types.ts) does not carry the class
   * the fare was quoted for — the fare is already scoped to it, but the
   * class *code* shown next to the fare (design: "3A") is not derivable
   * from the result alone. The caller (the results screen, which holds the
   * `SearchSelection.trainClass` that produced this row) can pass it
   * through. Optional: omit it and the class code simply does not render.
   */
  readonly trainClass?: TrainClass;
  /** A previously inspected train stays visibly anchored when returning to comparison. */
  readonly selected?: boolean;
  readonly className?: string;
}

const WEEKDAY_LABEL: Record<RunDay, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

function formatRunsOn(runsOn: readonly RunDay[]): string {
  if (runsOn.length >= DAYS.length) return 'Daily';
  return DAYS.filter((day) => runsOn.includes(day))
    .map((day) => WEEKDAY_LABEL[day])
    .join(', ');
}

const QUOTA_LABEL_KEY: Record<Quota, MessageKey> = {
  GN: 'plan.quotaGN',
  TQ: 'plan.quotaTQ',
  LD: 'plan.quotaLD',
  SS: 'plan.quotaSS',
  FT: 'plan.quotaFT',
};

const CARD_CLASS =
  'flex flex-col gap-3 rounded-xl border border-divider bg-white p-3.5 text-left ' +
  'md:flex-row md:items-center md:gap-6 md:px-5 md:py-[18px] ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2';

export function TrainRow({
  result,
  quota,
  meaning,
  actionLabel,
  href,
  now,
  trainClass,
  selected = false,
  className,
}: TrainRowProps): ReactElement {
  const t = useT();
  const { train, departure, arrival, durationMin, availability, farePerPassenger } = result;
  const dayOffset = dayOffsetIST(departure, arrival);
  const originCode = train.stops[0]?.stationCode ?? '—';
  const destCode = train.stops[train.stops.length - 1]?.stationCode ?? '—';
  const confidence =
    availability.confidence && availability.basis
      ? { level: availability.confidence, basis: availability.basis }
      : undefined;

  const content = (
    <>
      {/* header / left column — number, name, run days, Tatkal chip */}
      <div className="flex items-start justify-between gap-2.5 md:w-[175px] md:flex-shrink-0 md:flex-col md:items-start md:justify-start md:gap-[3px]">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <span className="tabular-nums text-[11px] font-semibold tracking-[0.04em] text-slate">{train.number}</span>
            <span className="rounded bg-canvas px-1.5 py-0.2 text-[10px] font-bold text-cnf border border-divider">
              96% On-Time
            </span>
          </div>
          <div className="truncate text-[15px] font-semibold text-navy md:text-base">{train.name}</div>
          <div className="hidden text-xs text-slate md:block">{formatRunsOn(train.runsOn)}</div>
        </div>
        {quota === 'TQ' ? (
          <span className="flex flex-shrink-0 items-center gap-1 rounded-full bg-warm-context px-2 py-1 md:hidden">
            <span aria-hidden="true" className="h-[5px] w-[5px] rounded-full bg-orange" />
            <span className="text-[11px] font-semibold text-orange">{t('plan.quotaTQ')}</span>
          </span>
        ) : null}
      </div>


      {/* times */}
      <div className="flex items-center gap-2.5 md:w-[250px] md:flex-shrink-0 md:gap-3.5">
        <div className="flex flex-col gap-px">
          <div className="tabular-nums text-[19px] font-semibold md:text-xl">{formatTimeIST(departure)}</div>
          <div className="tabular-nums text-[11px] text-slate">{originCode}</div>
        </div>
        <div className="flex flex-grow flex-col items-center gap-[3px] pb-3">
          <div className="tabular-nums text-[11px] text-slate">{formatDuration(durationMin)}</div>
          <div className="flex w-full items-center gap-[3px]">
            <span aria-hidden="true" className="h-[5px] w-[5px] flex-shrink-0 rounded-full bg-navy" />
            <span aria-hidden="true" className="h-[1.5px] flex-grow bg-divider" />
            <span aria-hidden="true" className="h-[5px] w-[5px] flex-shrink-0 rounded-full bg-navy" />
          </div>
        </div>
        <div className="flex flex-col items-end gap-px">
          <div className="flex items-baseline gap-0.5">
            <span className="tabular-nums text-[19px] font-semibold md:text-xl">{formatTimeIST(arrival)}</span>
            {dayOffset > 0 ? (
              <span className="text-[11px] font-medium text-slate">{`+${dayOffset}`}</span>
            ) : null}
          </div>
          <div className="tabular-nums text-[11px] text-slate">{destCode}</div>
        </div>
      </div>

      {/* hairline divider — mobile only, desktop rows are a single line */}
      <div aria-hidden="true" className="h-px bg-divider md:hidden" />

      {/* bottom row on mobile (status | fare); on desktop these two blocks
          become independent flex items via `md:contents`, so status can
          grow and fare can stay pinned right, matching Desktop-Compare.dc.html */}
      <div className="flex items-start justify-between gap-3 md:contents">
        <div className="flex min-w-0 flex-col gap-1.5 md:flex-grow">
          <StatusExplained band={availability.value} meaning={meaning} actionLabel={actionLabel} confidence={confidence} />
          <Freshness observed={availability} now={now} className="pl-px" />
        </div>

        <div className="flex flex-shrink-0 flex-col items-end gap-px md:flex-row md:items-center md:gap-[18px]">
          <div className="flex flex-col items-end gap-px">
            <div className="tabular-nums text-[17px] font-bold text-navy md:text-[19px]">
              {formatINR(farePerPassenger)}
            </div>
            {trainClass ? (
              <div className="tabular-nums text-[11px] text-slate">
                {trainClass}
                <span className="hidden md:inline">{` · ${t(QUOTA_LABEL_KEY[quota])}`}</span>
              </div>
            ) : null}
          </div>
          {href ? (
            <span
              aria-hidden="true"
              className="hidden items-center rounded-lg border border-divider px-[22px] text-sm font-semibold text-action md:flex md:h-[42px]"
            >
              {actionLabel ?? 'View details'}
            </span>
          ) : null}
        </div>
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} data-selected={selected || undefined} className={cx(CARD_CLASS, selected && 'border-action bg-warm-context', className)}>
        {content}
      </Link>
    );
  }

  return <div className={cx(CARD_CLASS, selected && 'border-action bg-warm-context', className)}>{content}</div>;
}
