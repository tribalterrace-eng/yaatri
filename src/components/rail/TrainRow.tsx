'use client';

import type { ReactElement } from 'react';
import Link from 'next/link';

import { DAYS } from '@/domain/rail/types';
import type {
  Quota,
  RunDay,
  TrainClass,
  TrainSearchResult,
} from '@/domain/rail/types';
import {
  dayOffsetIST,
  formatDuration,
  formatINR,
  formatTimeIST,
} from '@/domain/shared/primitives';
import type { IsoInstant } from '@/domain/shared/primitives';
import type { MessageKey } from '@/lib/i18n';
import { useT } from '@/lib/use-t';

import { cx } from './cx';
import { Freshness } from './Freshness';
import { StatusExplained } from './StatusExplained';

export interface TrainRowProps {
  readonly result: TrainSearchResult;
  readonly quota: Quota;
  readonly meaning: string;
  readonly actionLabel?: string;
  readonly href?: string;
  readonly now: IsoInstant;
  readonly trainClass?: TrainClass;
  readonly selected?: boolean;
  readonly className?: string;
}

const WEEKDAY_LABEL: Record<RunDay, string> = {
  mon: 'M',
  tue: 'T',
  wed: 'W',
  thu: 'T',
  fri: 'F',
  sat: 'S',
  sun: 'S',
};

function formatRunsOnDays(runsOn: readonly RunDay[]): ReactElement {
  if (runsOn.length >= DAYS.length) {
    return <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">Runs Daily</span>;
  }
  return (
    <div className="flex items-center gap-1">
      {DAYS.map((day) => {
        const active = runsOn.includes(day);
        return (
          <span
            key={day}
            className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold transition-colors ${
              active ? 'bg-navy text-white' : 'bg-canvas text-slate/50 border border-divider/60'
            }`}
          >
            {WEEKDAY_LABEL[day]}
          </span>
        );
      })}
    </div>
  );
}

const QUOTA_LABEL_KEY: Record<Quota, MessageKey> = {
  GN: 'plan.quotaGN',
  TQ: 'plan.quotaTQ',
  LD: 'plan.quotaLD',
  SS: 'plan.quotaSS',
  FT: 'plan.quotaFT',
};

const CARD_CLASS =
  'group relative flex flex-col gap-4 rounded-2xl border border-divider bg-white p-4 text-left shadow-xs transition-all duration-200 ' +
  'hover:border-navy/30 hover:shadow-card md:flex-row md:items-center md:justify-between md:gap-6 md:p-5 ' +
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
      {/* Column 1: Train Identifier & Route Meta */}
      <div className="flex flex-col justify-between gap-2 md:w-[220px] md:flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="tabular-nums rounded-lg bg-navy px-2 py-0.5 font-mono text-xs font-bold text-white tracking-wider">
            {train.number}
          </span>
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
            96% On-Time
          </span>
          {quota === 'TQ' ? (
            <span className="flex items-center gap-1 rounded-md bg-warm-context px-2 py-0.5 border border-orange/30">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange" />
              <span className="text-[11px] font-semibold text-orange">{t('plan.quotaTQ')}</span>
            </span>
          ) : null}
        </div>
        <div>
          <h3 className="text-base font-bold text-navy group-hover:text-action transition-colors truncate">
            {train.name}
          </h3>
          <div className="mt-1.5 flex items-center gap-2">
            {formatRunsOnDays(train.runsOn)}
          </div>
        </div>
      </div>

      {/* Column 2: Departure ➔ Duration & Waypoints ➔ Arrival */}
      <div className="flex items-center justify-between gap-3 rounded-xl bg-canvas/60 p-3 border border-divider/60 md:w-[280px] md:flex-shrink-0 md:bg-transparent md:border-0 md:p-0">
        {/* Departure */}
        <div className="flex flex-col text-left">
          <span className="tabular-nums text-xl font-bold tracking-tight text-navy">
            {formatTimeIST(departure)}
          </span>
          <span className="tabular-nums text-xs font-bold tracking-wide text-slate uppercase">
            {originCode}
          </span>
        </div>

        {/* Timeline Indicator */}
        <div className="flex flex-1 flex-col items-center gap-1 px-2">
          <span className="tabular-nums text-[11px] font-medium text-slate">
            {formatDuration(durationMin)}
          </span>
          <div className="relative flex w-full items-center">
            <div className="h-2 w-2 rounded-full border-2 border-navy bg-white" />
            <div className="h-0.5 flex-1 bg-divider group-hover:bg-action/40 transition-colors" />
            <span className="text-[10px] text-slate px-1">→</span>
            <div className="h-0.5 flex-1 bg-divider group-hover:bg-action/40 transition-colors" />
            <div className="h-2 w-2 rounded-full bg-navy" />
          </div>
          <span className="text-[9px] font-semibold text-slate/70 tracking-wide uppercase">
            Direct
          </span>
        </div>

        {/* Arrival */}
        <div className="flex flex-col text-right">
          <div className="flex items-baseline justify-end gap-1">
            <span className="tabular-nums text-xl font-bold tracking-tight text-navy">
              {formatTimeIST(arrival)}
            </span>
            {dayOffset > 0 ? (
              <span className="rounded bg-orange/10 px-1 py-0.2 text-[10px] font-bold text-orange">
                {`+${dayOffset}`}
              </span>
            ) : null}
          </div>
          <span className="tabular-nums text-xs font-bold tracking-wide text-slate uppercase">
            {destCode}
          </span>
        </div>
      </div>

      {/* Column 3: Status & Freshness */}
      <div className="flex flex-1 flex-col justify-center gap-1.5 md:px-2">
        <StatusExplained band={availability.value} meaning={meaning} actionLabel={actionLabel} confidence={confidence} />
        <Freshness observed={availability} now={now} className="text-[11px]" />
      </div>

      {/* Column 4: Fare & Select CTA */}
      <div className="flex items-center justify-between border-t border-divider pt-3 md:flex-col md:items-end md:justify-center md:border-0 md:pt-0">
        <div className="flex flex-col md:items-end">
          <div className="tabular-nums text-xl font-extrabold tracking-tight text-navy">
            {formatINR(farePerPassenger)}
          </div>
          {trainClass ? (
            <div className="flex items-center gap-1 text-xs text-slate">
              <span className="tabular-nums font-bold text-navy bg-canvas px-1.5 py-0.5 rounded border border-divider">
                {trainClass}
              </span>
              <span className="text-[11px]">· {t(QUOTA_LABEL_KEY[quota])}</span>
            </div>
          ) : null}
        </div>

        {href ? (
          <span className="inline-flex items-center justify-center rounded-xl bg-action px-4 py-2 text-xs font-bold text-white shadow-xs group-hover:bg-action-hover md:mt-2 transition-all">
            {actionLabel ?? 'Select Train'}
          </span>
        ) : null}
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} data-selected={selected || undefined} className={cx(CARD_CLASS, selected && 'border-action bg-warm-context ring-2 ring-action/20', className)}>
        {content}
      </Link>
    );
  }

  return <div className={cx(CARD_CLASS, selected && 'border-action bg-warm-context ring-2 ring-action/20', className)}>{content}</div>;
}
