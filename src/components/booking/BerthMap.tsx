import { BerthIcon } from '@/components/icons';
import type { BerthPreference } from '@/domain/identity/types';

export interface BerthMapProps {
  readonly selectedBerth?: BerthPreference;
  readonly onSelectBerth: (berth: BerthPreference) => void;
  readonly isSleeperOrAc?: boolean;
}

const BERTH_OPTIONS: readonly { readonly id: BerthPreference; readonly label: string; readonly desc: string }[] = [
  { id: 'lower', label: 'Lower Berth (LB)', desc: 'Best for seniors and easy platform access' },
  { id: 'middle', label: 'Middle Berth (MB)', desc: 'Foldable daytime bunk' },
  { id: 'upper', label: 'Upper Berth (UB)', desc: 'Uninterrupted sleeping space' },
  { id: 'side-lower', label: 'Side Lower (SLB)', desc: 'Window side, convertible single bed' },
  { id: 'side-upper', label: 'Side Upper (SUB)', desc: 'Quiet window top berth' },
  { id: 'none', label: 'No Preference', desc: 'Auto-allocate nearest available berth' },
];

export function BerthMap({
  selectedBerth = 'none',
  onSelectBerth,
}: BerthMapProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <BerthIcon className="h-5 w-5 text-navy" />
        <h3 className="text-sm font-semibold text-navy">Berth position preference</h3>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {BERTH_OPTIONS.map((opt) => {
          const isSelected = selectedBerth === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectBerth(opt.id)}
              className={`flex min-h-11 flex-col items-start rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                isSelected
                  ? 'border-navy bg-navy/5 ring-1 ring-navy'
                  : 'border-divider bg-white hover:border-slate/40'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-sm font-semibold text-navy">{opt.label}</span>
                {isSelected ? <span className="text-xs font-bold text-action">Selected</span> : null}
              </div>
              <p className="mt-0.5 text-xs text-slate">{opt.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
