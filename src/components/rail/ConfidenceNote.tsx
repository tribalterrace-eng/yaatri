import type { ReactElement } from 'react';

import type { Confidence } from '@/domain/shared/primitives';

import { cx } from './cx';

/**
 * ConfidenceNote — the small composable block behind "Honest waitlist
 * confidence" (BUILD/02_SPEC.md §3, Signature 4). Three levels only, never a
 * percentage, and the basis is mandatory — a confidence with no stated
 * reason is not shippable (see `observed()` in primitives.ts, which throws
 * on exactly this). Used standalone and embedded inside `StatusExplained`.
 */

export interface ConfidenceNoteProps {
  readonly level: Confidence;
  /** Why we believe it — shown verbatim. Required: there is no honest default. */
  readonly basis: string;
  readonly className?: string;
}

function levelText(level: Confidence): string {
  switch (level) {
    case 'likely':
      return 'Likely to confirm';
    case 'uncertain':
      return 'Uncertain';
    case 'unlikely':
      return 'Unlikely';
  }
}

function levelColorClass(level: Confidence): string {
  switch (level) {
    case 'likely':
      return 'text-[#15803D]';
    case 'uncertain':
      return 'text-[#B45309]';
    case 'unlikely':
      return 'text-gnwl';
  }
}

export function ConfidenceNote({ level, basis, className }: ConfidenceNoteProps): ReactElement {
  return (
    <div className={cx('flex flex-col gap-0.5', className)}>
      <div className={cx('text-sm font-semibold', levelColorClass(level))}>{levelText(level)}</div>
      <div className="text-sm text-[#3F4750]">{basis}</div>
      <div className="text-xs text-slate">Not a guarantee. Simulated.</div>
    </div>
  );
}
