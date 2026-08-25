import type { TripType } from '@/domain/rail/types';
import { useT } from '@/lib/use-t';

export interface TripTypeTabsProps {
  readonly activeType: TripType;
  readonly onChange: (type: TripType) => void;
}

export function TripTypeTabs({ activeType = 'one-way', onChange }: TripTypeTabsProps) {
  const t = useT();
  const tabs: readonly { readonly id: TripType; readonly label: string }[] = [
    { id: 'one-way', label: t('plan.tripOneWay') },
    { id: 'return', label: t('plan.tripReturn') },
    { id: 'multi-city', label: t('plan.tripMultiCity') },
  ];
  return (
    <div
      role="tablist"
      aria-label={t('plan.tripTypeSelector')}
      className="flex w-full rounded-xl border border-divider bg-canvas p-1"
    >
      {tabs.map((tab) => {
        const isSelected = activeType === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(tab.id)}
            className={`flex-1 min-h-11 rounded-lg py-2 text-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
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
