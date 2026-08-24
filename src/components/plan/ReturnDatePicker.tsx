import { DateStrip } from '@/components/rail/DateStrip';
import { addDays } from '@/lib/rail-display';

export interface ReturnDatePickerProps {
  readonly departureDate: string;
  readonly returnDate: string;
  readonly onSelectReturnDate: (date: string) => void;
  readonly error?: string;
}

export function ReturnDatePicker({
  departureDate,
  returnDate,
  onSelectReturnDate,
  error,
}: ReturnDatePickerProps) {
  const dates = [-1, 0, 1, 2, 3].map((offset) => addDays(returnDate || departureDate, offset));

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
        />
      </div>

      {error ? <p className="text-xs font-semibold text-emergency">{error}</p> : null}
    </div>
  );
}
