import type { ReactElement } from 'react';

import { formatTimeIST, stalenessMinutes } from '@/domain/shared/primitives';
import type { IsoInstant, Observed } from '@/domain/shared/primitives';

import { cx } from './cx';

/**
 * Freshness — `Updated 14:32 · Simulated` everywhere a time-sensitive value
 * is shown (BUILD/02_SPEC.md §7). The word "Simulated" is never optional:
 * nothing in this build comes from a real system, and the UI says so every
 * single time, including once a value goes stale.
 */

export interface FreshnessProps {
  readonly observed: Observed<unknown>;
  readonly now: IsoInstant;
  /** Minutes after which the value is treated as stale. Default 5. */
  readonly staleAfterMin?: number;
  readonly className?: string;
}

function ClockIcon({ className }: { className?: string }): ReactElement {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

export function Freshness({ observed, now, staleAfterMin = 5, className }: FreshnessProps): ReactElement {
  const ageMin = stalenessMinutes(observed, now);
  const isStale = ageMin > staleAfterMin;

  const label = isStale
    ? `Updated ${ageMin} min ago · may have changed · Simulated`
    : `Updated ${formatTimeIST(observed.updatedAt)} · Simulated`;

  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 text-xs tabular-nums',
        isStale ? 'text-warning' : 'text-slate',
        className,
      )}
    >
      <ClockIcon />
      <span>{label}</span>
    </span>
  );
}
