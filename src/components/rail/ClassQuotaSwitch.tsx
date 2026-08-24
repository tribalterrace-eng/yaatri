'use client';

import type { ReactElement } from 'react';

import { QUOTAS, type Quota, type TrainClass } from '@/domain/rail/types';

import { cx } from './cx';
import { Chip } from '../ui/Chip';

/**
 * ClassQuotaSwitch — never resets the search (BUILD/03_DESIGN.md §5).
 *
 * Purely a controlled view over two chip groups: it holds no state of its
 * own and only ever calls the callback matching the chip that was clicked.
 * The never-reset-the-search rule (AGENTS.md: "Preserve entered data") is
 * the caller's job — this component cannot violate it because it never
 * touches the quota when a class is picked, or vice versa.
 */

export interface ClassQuotaSwitchProps {
  readonly classes: readonly TrainClass[];
  readonly selectedClass: TrainClass;
  readonly onClassChange: (trainClass: TrainClass) => void;
  readonly selectedQuota: Quota;
  readonly onQuotaChange: (quota: Quota) => void;
  readonly className?: string;
}

function quotaLabel(quota: Quota): string {
  switch (quota) {
    case 'GN':
      return 'General';
    case 'TQ':
      return 'Tatkal';
    case 'LD':
      return 'Ladies';
    case 'SS':
      return 'Senior citizen';
  }
}

export function ClassQuotaSwitch({
  classes,
  selectedClass,
  onClassChange,
  selectedQuota,
  onQuotaChange,
  className,
}: ClassQuotaSwitchProps): ReactElement {
  return (
    <div className={cx('flex flex-col gap-4', className)}>
      <div className="flex flex-col gap-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate">Class</div>
        <div role="group" aria-label="Class" className="grid grid-cols-3 gap-2">
          {classes.map((trainClass) => (
            <Chip
              key={trainClass}
              selected={trainClass === selectedClass}
              onClick={() => onClassChange(trainClass)}
              className="w-full"
            >
              {trainClass}
            </Chip>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate">Quota</div>
        <div role="group" aria-label="Quota" className="flex flex-wrap gap-2">
          {QUOTAS.map((quota) => (
            <Chip
              key={quota}
              tone={quota === 'TQ' ? 'accent' : 'default'}
              selected={quota === selectedQuota}
              onClick={() => onQuotaChange(quota)}
            >
              {quotaLabel(quota)}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}
