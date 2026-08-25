'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Info } from 'lucide-react';

import {
  addDaysToDate,
  calculateDateEligibility,
  getCurrentIstTime,
  validateJourneyDate,
  type DateEligibility,
} from '@/domain/rail/arp';

interface ArpCalendarModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly selectedDate: string;
  readonly onSelectDate: (date: string) => void;
  readonly originStation?: string;
  readonly quota?: string;
  readonly trainNumber?: string;
  /** Shown when a selected train has narrowed the window. */
  readonly trainName?: string;
  /** Injected in tests so IST boundary behaviour is deterministic. */
  readonly now?: Date;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), ' +
  'select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Parse a YYYY-MM-DD date string into calendar parts without a timezone shift. */
function parts(dateStr: string): { y: number; m: number; d: number } {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { y, m, d };
}

function ym(dateStr: string): string {
  return dateStr.slice(0, 7);
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Monday-first weekday index (0 = Mon … 6 = Sun) for the 1st of a month. */
function firstWeekdayIndex(y: number, m: number): number {
  const jsDay = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0 = Sun
  return (jsDay + 6) % 7;
}

function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const total = y * 12 + (m - 1) + delta;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${ny}-${String(nm).padStart(2, '0')}`;
}

function longDate(dateStr: string): string {
  const { y, m, d } = parts(dateStr);
  return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
}

/**
 * The calendar needs a full, readable month grid on desktop. It remains a
 * bottom sheet at mobile widths but becomes a centered dialog at `sm`, rather
 * than inheriting the generic right-side assistant-sheet placement.
 */
function CalendarDialog({ onClose, children }: { readonly onClose: () => void; readonly children: ReactNode }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const first = dialog?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    (first ?? dialog)?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const firstFocusable = focusable[0];
      const lastFocusable = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey ? active === firstFocusable || !dialogRef.current?.contains(active) : active === lastFocusable) {
        event.preventDefault();
        (event.shiftKey ? lastFocusable : firstFocusable).focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      previouslyFocused.current?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-[20px] border border-divider bg-white pb-[var(--shell-mobile-safe-inset)] sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:w-[min(720px,calc(100vw-48px))] sm:max-h-[calc(100vh-64px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[20px]"
      >
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
          <span className="h-1 w-9 rounded-full bg-divider" />
        </div>
        <div className="flex items-center justify-between gap-4 border-b border-divider px-5 py-3 sm:px-6 sm:py-4">
          <h2 id={titleId} className="text-[17px] font-bold text-navy sm:text-lg">Select journey date</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate hover:bg-canvas hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5">{children}</div>
      </div>
    </div>
  );
}

/**
 * The date a "next weekend" jump should land on: the coming Saturday. If today
 * is already Saturday or Sunday, jump to the following Saturday instead, so the
 * label never resolves to a date the passenger is already looking at.
 */
function nextWeekend(today: string): string {
  const { y, m, d } = parts(today);
  const jsDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sun, 6 = Sat
  const untilSaturday = (6 - jsDay + 7) % 7;
  return addDaysToDate(today, untilSaturday === 0 ? 7 : untilSaturday);
}

/**
 * The sheet's month state is owned by an inner component that is only mounted
 * while the calendar is open. Remounting on each open re-centres the view on
 * the selected date without an effect that writes state during render.
 */
export function ArpCalendarModal(props: ArpCalendarModalProps) {
  if (!props.open) return null;
  return <ArpCalendarBody {...props} />;
}

function ArpCalendarBody({
  onClose,
  selectedDate,
  onSelectDate,
  originStation,
  quota,
  trainNumber,
  trainName,
  now,
}: ArpCalendarModalProps) {
  const eligibility: DateEligibility = useMemo(
    () => calculateDateEligibility({ originStation, quota, trainNumber, now }),
    [originStation, quota, trainNumber, now]
  );

  const { dateStr: today } = useMemo(() => getCurrentIstTime(now), [now]);
  const [monthKey, setMonthKey] = useState<string>(() => ym(selectedDate || today));

  const openingDate = useMemo(
    () => addDaysToDate(today, eligibility.maxDays),
    [today, eligibility.maxDays]
  );

  const quickJumps = useMemo(
    () => [
      { label: 'Today', date: today },
      { label: 'Tomorrow', date: addDaysToDate(today, 1) },
      { label: 'Next weekend', date: nextWeekend(today) },
      { label: '30 days', date: addDaysToDate(today, 30) },
      { label: `Opening day (${eligibility.maxDays}d)`, date: openingDate },
    ],
    [today, openingDate, eligibility.maxDays]
  );

  const grid = useMemo(() => {
    const [y, m] = monthKey.split('-').map(Number);
    const lead = firstWeekdayIndex(y, m);
    const total = daysInMonth(y, m);
    const cells: (string | null)[] = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= total; d += 1) {
      cells.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [monthKey]);

  const [y, m] = monthKey.split('-').map(Number);
  // Navigation bounds: never past the current month, never past the window end.
  const canGoBack = monthKey > ym(today);
  const canGoForward = monthKey < ym(eligibility.maxJourneyDate);

  function choose(date: string) {
    onSelectDate(date);
    onClose();
  }

  // This body only mounts while the calendar is open, so the dialog is always open.
  return (
    <CalendarDialog onClose={onClose}>
      <div className="flex flex-col gap-4">
        {/* Window and origin-station caveat */}
        <div className="flex items-start gap-2 rounded-xl bg-warm-context p-3 text-xs text-navy">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              Bookable through{' '}
              <span className="tabular-nums">{longDate(eligibility.maxJourneyDate)}</span>
            </p>
            <p className="mt-1 text-slate">{eligibility.originDateBasis}</p>
            <p className="mt-1 text-slate">
              Booking for the opening day starts at {eligibility.opensAt}.
              {eligibility.isOpeningDayBookableNow
                ? ' It is open now.'
                : ` It has not opened yet today, so ${longDate(openingDate)} is not selectable.`}
            </p>
            {trainNumber && eligibility.ruleCode !== 'STANDARD_60_DAYS' ? (
              <p className="mt-1 font-semibold text-orange">
                Refined for {trainName ? `${trainNumber} ${trainName}` : trainNumber}
                {quota ? ` · quota ${quota}` : ''}: {eligibility.outOfWindowReason}.
              </p>
            ) : null}
            <p className="mt-1 text-slate">
              Simulated booking rule · rule {eligibility.ruleCode} · updated{' '}
              <span className="tabular-nums">{eligibility.sourceUpdatedAt.slice(0, 10)}</span>
            </p>
          </div>
        </div>

        {/* Quick jumps */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate" id="arp-quick-jumps">
            Quick jumps
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="arp-quick-jumps">
            {quickJumps.map((jump) => {
              const validation = validateJourneyDate(jump.date, eligibility, { now });
              const label = validation.allowed
                ? `${jump.label}, ${longDate(jump.date)}`
                : `${jump.label}, ${longDate(jump.date)} — unavailable: ${validation.reason}`;
              return (
                <button
                  key={jump.label}
                  type="button"
                  disabled={!validation.allowed}
                  aria-label={label}
                  onClick={() => choose(jump.date)}
                  className={`min-h-11 min-w-11 rounded-lg px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                    selectedDate === jump.date
                      ? 'bg-action text-white'
                      : validation.allowed
                        ? 'border border-divider bg-canvas text-navy hover:bg-white'
                        : 'cursor-not-allowed border border-divider bg-canvas text-slate opacity-50'
                  }`}
                >
                  {jump.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Month navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMonthKey(shiftMonth(monthKey, -1))}
            disabled={!canGoBack}
            aria-label="Previous month"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-divider text-navy disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <h3 className="text-sm font-bold text-navy" aria-live="polite">
            {MONTH_NAMES[m - 1]} <span className="tabular-nums">{y}</span>
          </h3>
          <button
            type="button"
            onClick={() => setMonthKey(shiftMonth(monthKey, 1))}
            disabled={!canGoForward}
            aria-label="Next month"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-divider text-navy disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>

        {/* Month grid */}
        <div role="grid" aria-label={`${MONTH_NAMES[m - 1]} ${y}`} className="-mx-1 flex flex-col gap-1">
          <div role="row" className="grid grid-cols-7 gap-0.5">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                role="columnheader"
                className="py-1 text-center text-[11px] font-bold uppercase tracking-wide text-slate"
              >
                {day}
              </span>
            ))}
          </div>

          {Array.from({ length: grid.length / 7 }, (_, week) => (
            <div role="row" key={week} className="grid grid-cols-7 gap-0.5">
              {grid.slice(week * 7, week * 7 + 7).map((date, index) => {
                if (!date) {
                  return <span role="gridcell" key={`pad-${week}-${index}`} aria-hidden="true" className="h-11" />;
                }

                const validation = validateJourneyDate(date, eligibility, { now });
                const isSelected = date === selectedDate;
                const isToday = date === today;
                const isOpeningDay = date === openingDate;
                const day = Number(date.slice(8));

                // The reason travels in the accessible name, not in a tooltip.
                const name = validation.allowed
                  ? `${longDate(date)}${isToday ? ', today' : ''}${isOpeningDay ? ', opening day' : ''}`
                  : `${longDate(date)}, unavailable: ${validation.reason}`;

                return (
                  <span role="gridcell" key={date} className="flex">
                    <button
                      type="button"
                      disabled={!validation.allowed}
                      aria-label={name}
                      aria-current={isToday ? 'date' : undefined}
                      aria-pressed={isSelected}
                      onClick={() => choose(date)}
                      className={`flex h-11 w-full flex-col items-center justify-center rounded-lg border text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                        isSelected
                          ? 'border-action bg-action font-bold text-white'
                          : validation.allowed
                            ? isOpeningDay
                              ? 'border-orange bg-white text-navy'
                              : 'border-divider bg-white text-navy hover:border-action/50'
                            : 'cursor-not-allowed border-divider/40 bg-canvas/60 text-slate/50 line-through'
                      }`}
                    >
                      <span className="tabular-nums text-xs font-semibold">{day}</span>
                      {isToday && !isSelected ? (
                        <span className="text-[8px] font-bold uppercase text-action">Today</span>
                      ) : isOpeningDay && validation.allowed ? (
                        <span className="text-[8px] font-bold uppercase text-orange">Opens</span>
                      ) : null}
                    </button>
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend — status never depends on colour alone. */}
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate">
          <li>
            <span className="font-semibold text-navy">Today</span> — marked on the date
          </li>
          <li>
            <span className="font-semibold text-orange">Opens</span> — opening day of the window
          </li>
          <li>
            <span className="line-through">Struck through</span> — not selectable; the reason is read out
            with the date
          </li>
        </ul>

        {/* A visible reason list, so a disabled reason is never tooltip-only. */}
        <div className="rounded-lg bg-canvas p-3 text-[11px] text-slate">
          <p className="font-semibold text-navy">Why some dates are unavailable</p>
          <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4">
            <li>Past dates cannot be booked.</li>
            <li>
              The opening day opens at {eligibility.opensAt} — before that it is not selectable.
            </li>
            <li>{eligibility.outOfWindowReason}.</li>
          </ul>
        </div>
      </div>
    </CalendarDialog>
  );
}
