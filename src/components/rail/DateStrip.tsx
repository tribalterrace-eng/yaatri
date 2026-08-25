'use client';

import type { ReactElement } from 'react';

import { DISPLAY_TIMEZONE } from '@/domain/shared/primitives';

import { cx } from './cx';

/**
 * DateStrip — swipeable dates (BUILD/03_DESIGN.md §5). Matches the header
 * date row in design/Mobile-Compare.dc.html at 360px and the bordered
 * variant in design/Desktop-Compare.dc.html's search-summary bar.
 *
 * Stateless: it only calls `onSelect`. The caller owns `selected` and
 * decides what a click does — this component never resets a search.
 */

export type DateStripTone = 'navy' | 'light';

export interface DateStripProps {
  /** "YYYY-MM-DD" in IST, in the order they should render. */
  readonly dates: readonly string[];
  /** "YYYY-MM-DD" — must be one of `dates` for a cell to read as selected. */
  readonly selected: string;
  readonly onSelect: (date: string) => void;
  /**
   * `navy` — cells sit on the navy header (Mobile-Compare.dc.html): unselected
   * cells are white/10 on navy. `light` — cells sit on a light surface
   * (Desktop-Compare.dc.html): unselected cells are bordered white.
   * No default — like `ButtonVariant`, getting this wrong is a contrast bug,
   * not a style preference, so the caller must choose.
   */
  readonly tone: DateStripTone;
  readonly className?: string;
  /**
   * Optional per-date disablement — e.g. ARP eligibility (Part 1). Returning
   * a non-empty reason disables that cell and folds the reason into its
   * accessible name instead of a colour or a tooltip; returning null/
   * undefined leaves the date selectable. Omitted entirely, every date in
   * `dates` stays selectable — existing callers are unaffected.
   */
  readonly getDisabledReason?: (date: string) => string | null | undefined;
}

const weekdayFormatter = new Intl.DateTimeFormat('en-IN', { timeZone: DISPLAY_TIMEZONE, weekday: 'short' });
const dayFormatter = new Intl.DateTimeFormat('en-IN', { timeZone: DISPLAY_TIMEZONE, day: 'numeric' });
const fullFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: DISPLAY_TIMEZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

// Midday anchor: IST carries no DST, but noon keeps us safely clear of any
// UTC-conversion edge at the calendar boundary.
const asNoon = (date: string): Date => new Date(`${date}T12:00:00+05:30`);

export function DateStrip({ dates, selected, onSelect, tone, className, getDisabledReason }: DateStripProps): ReactElement {
  return (
    <div
      className={cx(
        'flex gap-2 overflow-x-auto overscroll-x-contain scroll-smooth',
        '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
        'snap-x snap-mandatory',
        className,
      )}
    >
      {dates.map((date) => {
        const isSelected = date === selected;
        const reason = getDisabledReason?.(date) ?? null;
        const isDisabled = Boolean(reason);
        const at = asNoon(date);
        const baseLabel = fullFormatter.format(at);
        const label = isDisabled
          ? isSelected
            ? `${baseLabel}, selected, but no longer bookable: ${reason}`
            : `${baseLabel}, unavailable: ${reason}`
          : baseLabel;

        return (
          <button
            key={date}
            type="button"
            disabled={isDisabled}
            aria-pressed={isSelected}
            aria-label={label}
            onClick={() => onSelect(date)}
            className={cx(
              'flex min-h-11 min-w-[54px] flex-shrink-0 snap-start flex-col items-center gap-px rounded-lg py-2',
              'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2',
              'focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2',
              isDisabled
                ? isSelected
                  ? 'cursor-not-allowed border border-error bg-emergency-surface line-through'
                  : cx('cursor-not-allowed opacity-50 line-through', tone === 'navy' ? 'bg-white/10' : 'border border-divider bg-white')
                : isSelected
                  ? 'bg-orange'
                  : tone === 'navy'
                    ? 'bg-white/10'
                    : 'border border-divider bg-white',
            )}
          >
            <span
              className={cx(
                'text-[11px]',
                isDisabled && isSelected
                  ? 'text-emergency'
                  : isSelected
                    ? 'text-[#FFE3D4]'
                    : tone === 'navy'
                      ? 'text-[#9DB2C9]'
                      : 'text-slate',
              )}
            >
              {weekdayFormatter.format(at)}
            </span>
            <span
              className={cx(
                'tabular-nums text-[15px] font-semibold',
                isDisabled && isSelected
                  ? 'text-emergency'
                  : isSelected
                    ? 'text-white'
                    : tone === 'navy'
                      ? 'text-[#DCE6F2]'
                      : 'text-ink',
              )}
            >
              {dayFormatter.format(at)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
