import type { TripType } from '@/domain/rail/types';

export interface TripTypeTabsProps {
  readonly activeType: TripType;
  readonly onChange: (type: TripType) => void;
}

const TABS: readonly { readonly id: TripType; readonly label: string }[] = [
  { id: 'one-way', label: 'One Way' },
  { id: 'return', label: 'Return' },
  { id: 'multi-city', label: 'Multi City' },
];

export function TripTypeTabs({ activeType = 'one-way', onChange }: TripTypeTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Trip type selector"
      className="flex w-full rounded-xl border border-divider bg-canvas p-1"
    >
      {TABS.map((tab) => {
        const isSelected = activeType === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(tab.id)}
            className={`flex-1 min-h-10 rounded-lg py-2 text-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
              isSelected
                ? 'bg-white text-navy shadow-sm'
                : 'text-slate hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
