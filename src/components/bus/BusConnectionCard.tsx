import { StationIcon } from '@/components/icons';
import { Pill } from '@/components/ui';
import type { BusConnection, BusType } from '@/domain/bus/types';
import { formatDuration, formatINR, formatTimeIST } from '@/domain/shared/primitives';

export interface BusConnectionCardProps {
  readonly bus: BusConnection;
  readonly onSelect?: (bus: BusConnection) => void;
}

const BUS_TYPE_LABELS: Record<BusType, string> = {
  seater: 'Express Seater',
  sleeper: 'Non-AC Sleeper',
  ac_seater: 'AC Semi-Sleeper',
  ac_sleeper: 'AC Sleeper',
  volvo: 'Multi-Axle Volvo AC',
};

export function BusConnectionCard({ bus, onSelect }: BusConnectionCardProps) {
  return (
    <div
      className="flex flex-col justify-between rounded-xl border border-divider bg-white p-5 transition-colors hover:border-slate/40"
      aria-label={`${bus.operatorName} to ${bus.destinationCity}`}
    >
      <div>
        <div className="flex items-center justify-between">
          <Pill tone="info" label={BUS_TYPE_LABELS[bus.busType]} />
          <span className="text-xs font-semibold text-cnf">
            {bus.availableSeats} seats left
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-navy">{bus.operatorName}</h3>
        <p className="text-xs text-slate">To <strong>{bus.destinationCity}</strong></p>

        {/* Departure -> Arrival Strip */}
        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-lg bg-canvas p-3 text-xs">
          <div>
            <span className="font-mono text-sm font-bold text-navy">
              {formatTimeIST(bus.departsAt)}
            </span>
            <p className="text-[11px] text-slate">{bus.pickupPoint}</p>
          </div>

          <div className="text-center text-[11px] text-slate">
            <span>{formatDuration(bus.durationMin)}</span>
            <div className="h-px w-12 bg-divider" />
          </div>

          <div className="text-right">
            <span className="font-mono text-sm font-bold text-navy">
              {formatTimeIST(bus.arrivesAt)}
            </span>
            <p className="text-[11px] text-slate">{bus.dropPoint}</p>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate">
          <StationIcon className="h-4 w-4 text-navy" />
          <span>Connects directly outside <strong>{bus.pickupStationCode}</strong></span>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between border-t border-divider pt-3">
        <div>
          <span className="text-xs text-slate">Fare per seat</span>
          <p className="text-lg font-bold text-navy">{formatINR(bus.fareP)}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <button
            type="button"
            onClick={() => onSelect?.(bus)}
            className="rounded-lg bg-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            Select seat
          </button>
          <span className="text-[10px] text-slate">Simulated inventory</span>
        </div>
      </div>
    </div>
  );
}
