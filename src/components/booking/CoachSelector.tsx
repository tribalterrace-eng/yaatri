import Image from 'next/image';

import { CoachIcon } from '@/components/icons';
import type { TrainClass } from '@/domain/rail/types';

export interface CoachSelectorProps {
  readonly trainClass: TrainClass;
  readonly selectedCoach?: string;
  readonly onSelectCoach: (coach: string) => void;
}

const CLASS_SVG_MAP: Partial<Record<TrainClass, string>> = {
  SL: '/images/berths/sleeper.svg',
  '3A': '/images/berths/3a-ac-three-tier.svg',
  '2A': '/images/berths/2a-ac-two-tier.svg',
  '1A': '/images/berths/1a-first-ac.svg',
  CC: '/images/berths/chair-car-cc.svg',
  EC: '/images/berths/executive-chair-car-ec.svg',
};

const SUGGESTED_COACHES: Partial<Record<TrainClass, readonly string[]>> = {
  SL: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
  '3A': ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'],
  '2A': ['A1', 'A2', 'A3'],
  '1A': ['H1'],
  CC: ['C1', 'C2', 'C3', 'C4'],
  EC: ['E1', 'E2'],
};

export function CoachSelector({
  trainClass,
  selectedCoach,
  onSelectCoach,
}: CoachSelectorProps) {
  const svgPath = CLASS_SVG_MAP[trainClass] ?? '/images/berths/3a-ac-three-tier.svg';
  const availableCoaches = SUGGESTED_COACHES[trainClass] ?? ['B1', 'B2', 'B3'];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <CoachIcon className="h-5 w-5 text-navy" />
        <h3 className="text-sm font-semibold text-navy">Coach preference ({trainClass} Class)</h3>
      </div>

      <div className="flex flex-wrap gap-2">
        {availableCoaches.map((coach) => {
          const isSelected = selectedCoach === coach;
          return (
            <button
              key={coach}
              type="button"
              onClick={() => onSelectCoach(coach)}
              className={`min-h-11 min-w-12 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                isSelected
                  ? 'border-navy bg-navy text-white'
                  : 'border-divider bg-canvas text-slate hover:bg-slate/10 hover:text-ink'
              }`}
            >
              {coach}
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-lg border border-divider bg-white p-3">
        <p className="mb-2 text-xs font-medium text-slate">Coach layout blueprint:</p>
        <div className="relative flex h-36 w-full items-center justify-center bg-canvas/60">
          <Image
            src={svgPath}
            alt={`${trainClass} coach berth layout`}
            width={380}
            height={120}
            className="max-h-32 object-contain"
          />
        </div>
      </div>
    </div>
  );
}
