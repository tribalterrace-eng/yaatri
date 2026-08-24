'use client';

import { BerthMap } from '@/components/booking/BerthMap';
import { CoachSelector } from '@/components/booking/CoachSelector';
import type { BerthPreference } from '@/domain/identity/types';
import type { TrainClass } from '@/domain/rail/types';

export interface CoachBerthSectionProps {
  readonly trainClass: TrainClass;
  readonly coachPreference?: string;
  readonly berthPreference?: BerthPreference;
  readonly onChangeCoach: (coach: string) => void;
  readonly onChangeBerth: (berth: BerthPreference) => void;
}

export function CoachBerthSection({
  trainClass,
  coachPreference,
  berthPreference = 'none',
  onChangeCoach,
  onChangeBerth,
}: CoachBerthSectionProps) {
  return (
    <section aria-labelledby="coach-berth-heading" className="rounded-xl border border-divider bg-white p-5">
      <h2 id="coach-berth-heading" className="text-lg font-semibold text-navy">
        Coach & Berth Preferences
      </h2>
      <p className="mt-1 text-sm text-slate">
        Select your preferred coach section and sleeping berth configuration.
      </p>

      <div className="mt-5 space-y-6">
        <CoachSelector
          trainClass={trainClass}
          selectedCoach={coachPreference}
          onSelectCoach={onChangeCoach}
        />

        <BerthMap
          selectedBerth={berthPreference}
          onSelectBerth={onChangeBerth}
        />
      </div>

      <div className="mt-5 rounded-lg bg-canvas p-3.5 text-xs leading-5 text-slate">
        <strong className="font-semibold text-navy">Allocation notice: </strong>
        Indian Railways allocates specific coach and berth numbers during chart preparation (~4 hours before train departure). Preferences are submitted directly with your reservation request.
      </div>
    </section>
  );
}
