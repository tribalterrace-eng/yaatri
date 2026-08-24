import { PnrIcon, TrainIcon } from '@/components/icons';
import { Pill } from '@/components/ui';
import type { Ticket } from '@/domain/booking/types';
import { formatTimeIST, type IsoInstant } from '@/domain/shared/primitives';

export interface PnrStatusCardProps {
  readonly ticket: Ticket;
  readonly now: IsoInstant;
}

export function PnrStatusCard({ ticket }: PnrStatusCardProps) {
  const chartPrepared = ticket.chartStatus.known;

  return (
    <div className="rounded-xl border border-divider bg-white p-5" aria-label={`PNR ${ticket.pnr}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--bg-info)] text-navy">
            <PnrIcon className="h-6 w-6" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate">PNR</span>
              <span className="font-mono text-base font-bold text-navy">{ticket.pnr}</span>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-ink">
              <TrainIcon className="h-4 w-4 text-slate" aria-hidden="true" />
              {ticket.trainNumber} · {ticket.trainName}
            </p>
          </div>
        </div>

        <Pill
          tone={chartPrepared ? 'cnf' : 'info'}
          label={chartPrepared ? 'Chart Prepared' : 'Chart Not Prepared'}
        />
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-divider pt-4 text-sm">
        <div>
          <span className="text-xs text-slate">From</span>
          <p className="font-semibold text-navy">{ticket.from}</p>
          <span className="text-xs text-slate">{formatTimeIST(ticket.departure)}</span>
        </div>
        <div className="text-center text-xs text-slate">
          <span>●━━━━━━━━●</span>
          <p className="mt-0.5 font-medium text-ink">{ticket.trainClass} Class</p>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate">To</span>
          <p className="font-semibold text-navy">{ticket.to}</p>
          <span className="text-xs text-slate">{formatTimeIST(ticket.arrival)}</span>
        </div>
      </div>

      <div className="mt-5 rounded-lg bg-canvas p-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate">Passengers ({ticket.passengers.length})</h3>
        <div className="mt-2 space-y-2">
          {ticket.passengers.map((p, idx) => {
            const status = p.status;
            let statusLabel = 'Confirmed';
            let seatText = '';

            if (status.kind === 'CNF') {
              statusLabel = 'CNF';
              seatText = `Coach ${status.coach} · Berth ${status.berth} (${status.berthType})`;
            } else if (status.kind === 'RAC') {
              statusLabel = `RAC ${status.position}`;
              seatText = `Coach ${status.coach} · Berth ${status.berth}`;
            } else if (status.kind === 'WL') {
              statusLabel = `WL ${status.position}`;
              seatText = 'Berth assigned on chart preparation';
            } else if (status.kind === 'CANCELLED') {
              statusLabel = 'Cancelled';
              seatText = 'Ticket cancelled';
            }

            return (
              <div key={p.profile.id ?? idx} className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium text-ink">{p.profile.name}</span>
                  <span className="ml-2 text-xs text-slate">({p.profile.age}, {p.profile.gender})</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-navy">{statusLabel}</span>
                  <span className="ml-2 text-xs text-slate">{seatText}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
