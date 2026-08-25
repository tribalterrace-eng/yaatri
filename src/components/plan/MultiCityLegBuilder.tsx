import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DateStrip } from '@/components/rail/DateStrip';
import type { Quota, SearchLeg } from '@/domain/rail/types';
import { addDays } from '@/lib/rail-display';

import { LegSummaryCard } from './LegSummaryCard';
import { validateDepartureDate } from './searchValidation';

export interface MultiCityLegBuilderProps {
  readonly legs: readonly SearchLeg[];
  readonly baseDate: string;
  readonly onChangeLegs: (legs: readonly SearchLeg[]) => void;
  /** Quota carried over from the main search — each leg's ARP window resolves against it. */
  readonly quota?: Quota | string;
  /** Injected in tests so IST boundary behaviour is deterministic. */
  readonly now?: Date;
}

/** A leg's date must obey its own ARP window AND stay on/after the previous leg's date. */
function legDateReason(legs: readonly SearchLeg[], index: number, date: string, quota: Quota | string, now?: Date): string | null {
  const base = validateDepartureDate({ date, originStation: legs[index].from, quota, now });
  if (!base.allowed) return base.reason;
  if (index > 0 && date < legs[index - 1].date) {
    return `Must be on or after leg ${index}'s date (${legs[index - 1].date})`;
  }
  return null;
}

export function MultiCityLegBuilder({
  legs,
  baseDate,
  onChangeLegs,
  quota = 'GN',
  now,
}: MultiCityLegBuilderProps) {
  function handleAddLeg() {
    if (legs.length >= 3) return;
    const lastLeg = legs[legs.length - 1];
    const newLeg: SearchLeg = {
      from: lastLeg ? lastLeg.to : 'NDLS',
      to: '',
      date: lastLeg ? addDays(lastLeg.date, 2) : baseDate,
    };
    onChangeLegs([...legs, newLeg]);
  }

  function handleRemoveLeg(index: number) {
    if (legs.length <= 1) return;
    onChangeLegs(legs.filter((_, idx) => idx !== index));
  }

  function handleUpdateLeg(index: number, field: keyof SearchLeg, value: string) {
    const updated = legs.map((leg, idx) => {
      if (idx === index) {
        return { ...leg, [field]: value };
      }
      // If we change destination of leg 0, optionally chain origin of leg 1
      if (idx === index + 1 && field === 'to') {
        return { ...leg, from: value };
      }
      return leg;
    });
    onChangeLegs(updated);
  }

  return (
    <div className="flex flex-col gap-4 border-t border-divider pt-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-navy">Journey Legs ({legs.length}/3)</h3>
        {legs.length < 3 ? (
          <Button variant="secondary" size="compact" onClick={handleAddLeg}>
            + Add connecting leg
          </Button>
        ) : null}
      </div>

      <div className="space-y-3">
        {legs.map((leg, index) => {
          const legDates = [-2, -1, 0, 1, 2].map((offset) => addDays(leg.date, offset));
          const error = legDateReason(legs, index, leg.date, quota, now);
          const dateLabelId = `multi-city-leg-${index}-date`;

          return (
            <div key={index} className="space-y-2">
              <LegSummaryCard
                leg={leg}
                index={index}
                canRemove={legs.length > 1}
                onRemove={() => handleRemoveLeg(index)}
                error={error}
              />

              <div className="grid grid-cols-2 gap-2 pl-2">
                <Input
                  label={`Leg ${index + 1} From`}
                  value={leg.from}
                  onChange={(e) => handleUpdateLeg(index, 'from', e.target.value.toUpperCase())}
                  required
                />
                <Input
                  label={`Leg ${index + 1} To`}
                  value={leg.to}
                  onChange={(e) => handleUpdateLeg(index, 'to', e.target.value.toUpperCase())}
                  required
                />
              </div>

              <div className="flex flex-col gap-1 pl-2">
                <span id={dateLabelId} className="text-xs font-medium text-ink">
                  Leg {index + 1} date
                </span>
                <div role="group" aria-labelledby={dateLabelId}>
                  <DateStrip
                    dates={legDates}
                    selected={leg.date}
                    onSelect={(date) => handleUpdateLeg(index, 'date', date)}
                    tone="light"
                    getDisabledReason={(date) => legDateReason(legs, index, date, quota, now)}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
