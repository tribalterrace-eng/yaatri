'use client';

import { BerthIcon } from '@/components/icons';
import type { BerthPreference } from '@/domain/identity/types';
import { useT } from '@/lib/use-t';

export interface BerthMapProps {
  readonly selectedBerth?: BerthPreference;
  readonly onSelectBerth: (berth: BerthPreference) => void;
  readonly isSleeperOrAc?: boolean;
}

export function BerthMap({
  selectedBerth = 'none',
  onSelectBerth,
}: BerthMapProps) {
  const t = useT();

  const berthOptions: readonly { readonly id: BerthPreference; readonly label: string; readonly desc: string }[] = [
    { id: 'lower', label: t('booking.berthLower'), desc: t('booking.berthLowerDesc') },
    { id: 'middle', label: t('booking.berthMiddle'), desc: t('booking.berthMiddleDesc') },
    { id: 'upper', label: t('booking.berthUpper'), desc: t('booking.berthUpperDesc') },
    { id: 'side-lower', label: t('booking.berthSideLower'), desc: t('booking.berthSideLowerDesc') },
    { id: 'side-upper', label: t('booking.berthSideUpper'), desc: t('booking.berthSideUpperDesc') },
    { id: 'none', label: t('booking.noPreference'), desc: t('booking.berthNoneDesc') },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <BerthIcon className="h-5 w-5 text-navy" />
        <h3 className="text-sm font-semibold text-navy">{t('booking.berthSectionTitle')}</h3>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {berthOptions.map((opt) => {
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
                {isSelected ? <span className="text-xs font-bold text-action">{t('booking.selected')}</span> : null}
              </div>
              <p className="mt-0.5 text-xs text-slate">{opt.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
