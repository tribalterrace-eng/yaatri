import { TrainIcon } from '@/components/icons';
import type { SearchLeg } from '@/domain/rail/types';

export interface LegSummaryCardProps {
  readonly leg: SearchLeg;
  readonly index: number;
  readonly onRemove?: () => void;
  readonly canRemove?: boolean;
  /** ARP/ordering problem with this leg's date — Part 1 §7. Text, never colour alone. */
  readonly error?: string | null;
}

export function LegSummaryCard({ leg, index, onRemove, canRemove = false, error }: LegSummaryCardProps) {
  return (
    <div
      className={`flex flex-col gap-1.5 rounded-lg border p-3 text-sm ${
        error ? 'border-error bg-emergency-surface' : 'border-divider bg-canvas'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
            {index + 1}
          </span>
          <div>
            <div className="flex items-center gap-1.5 font-semibold text-navy">
              <TrainIcon className="h-4 w-4 text-slate" aria-hidden="true" />
              <span>{leg.from || 'Origin'}</span>
              <span className="text-slate">→</span>
              <span>{leg.to || 'Destination'}</span>
            </div>
            <span className="text-xs text-slate">{leg.date}</span>
          </div>
        </div>

        {canRemove && onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="text-xs font-semibold text-emergency hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            Remove
          </button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-xs font-semibold text-emergency">
          {error}
        </p>
      ) : null}
    </div>
  );
}
