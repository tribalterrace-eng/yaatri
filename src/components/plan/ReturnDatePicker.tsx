import { DateStrip } from '@/components/rail/DateStrip';
import type { Quota } from '@/domain/rail/types';
import { addDays } from '@/lib/rail-display';

import { validateReturnDate } from './searchValidation';

export interface ReturnDatePickerProps {
  readonly departureDate: string;
  readonly returnDate: string;
  readonly onSelectReturnDate: (date: string) => void;
  /** Overrides the internally computed reason — otherwise ARP + ordering are checked here. */
  readonly error?: string;
  /** The return leg originates at the outbound destination. */
  readonly originStation?: string;
  readonly quota?: Quota | string;
  /** Injected in tests so IST boundary behaviour is deterministic. */
  readonly now?: Date;
}

export function ReturnDatePicker({
  departureDate,
  returnDate,
  onSelectReturnDate,
  error,
  originStation = '',
  quota = 'GN',
  now,
}: ReturnDatePickerProps) {
  const dates = [-1, 0, 1, 2, 3].map((offset) => addDays(returnDate || departureDate, offset));

  const validation = validateReturnDate({ returnDate, departureDate, originStation, quota, now });
  const computedError = error ?? (validation.allowed ? undefined : (validation.reason ?? undefined));

  return (
    <div className="flex flex-col gap-1.5 border-t border-divider pt-4">
      <div className="flex items-center justify-between">
        <span id="return-date-label" className="text-[13px] font-medium text-ink">
          Return date
        </span>
        <span className="text-xs text-slate">Departing: {departureDate}</span>
      </div>

      <div role="group" aria-labelledby="return-date-label">
        <DateStrip
          dates={dates}
          selected={returnDate}
          onSelect={onSelectReturnDate}
          tone="light"
          getDisabledReason={(date) => {
            const result = validateReturnDate({ returnDate: date, departureDate, originStation, quota, now });
            return result.allowed ? null : result.reason;
          }}
        />
      </div>

      {computedError ? (
        <p role="alert" className="text-xs font-semibold text-emergency">
          {computedError}
        </p>
      ) : null}
    </div>
  );
}
