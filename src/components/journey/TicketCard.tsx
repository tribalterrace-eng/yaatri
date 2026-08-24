import type { ReactElement } from 'react';

import { Freshness } from '@/components/rail';
import { Pill } from '@/components/ui';
import type { Ticket, TicketPassenger } from '@/domain/booking/types';
import { formatDateIST, formatTimeIST, observed, type IsoInstant } from '@/domain/shared/primitives';

export interface TicketCardProps {
  readonly ticket: Ticket;
  readonly now: IsoInstant;
  readonly cachedAt: IsoInstant;
  readonly offline?: boolean;
  readonly actionHref?: string;
}

function passengerStatusCopy(passenger: TicketPassenger): { tone: 'cnf' | 'rac' | 'wl' | 'cancelled'; label: string; meaning: string } {
  switch (passenger.status.kind) {
    case 'CNF':
      return { tone: 'cnf', label: `CNF · ${passenger.status.coach}-${passenger.status.berth}`, meaning: 'Confirmed. You have a berth.' };
    case 'RAC':
      return { tone: 'rac', label: `RAC ${passenger.status.position}`, meaning: `You can board. Your final berth may change. Coach ${passenger.status.coach} · Berth ${passenger.status.berth}.` };
    case 'WL':
      return { tone: 'wl', label: `WL ${passenger.status.position}`, meaning: 'Not confirmed yet. Check the charting update before travel.' };
    case 'CANCELLED':
      return { tone: 'cancelled', label: 'Cancelled', meaning: 'This passenger is cancelled. Remaining passengers keep their ticket status.' };
  }
}

export function TicketCard({ ticket, now, cachedAt, offline = false, actionHref }: TicketCardProps): ReactElement {
  return (
    <section className="rounded-xl border border-divider bg-white p-5" aria-label={`Ticket ${ticket.pnr}`}>
      {offline ? (
        <p className="rounded-lg bg-[var(--bg-info)] px-3 py-2 text-sm leading-5 text-info-text" role="status">
          Offline · Showing your ticket. Live status will update when you reconnect.
        </p>
      ) : null}

      <div className={offline ? 'mt-4 flex items-start justify-between gap-3' : 'flex items-start justify-between gap-3'}>
        <div>
          <p className="text-xs font-medium text-slate">PNR</p>
          <p className="tabular mt-1 text-lg font-semibold text-navy">{ticket.pnr}</p>
        </div>
        <Pill tone="info" label={`${ticket.trainClass} class`} />
      </div>

      <h2 className="mt-5 text-xl font-semibold tracking-[-0.02em] text-navy">
        {ticket.trainNumber} · {ticket.trainName}
      </h2>
      <p className="mt-2 text-sm text-slate">{ticket.from} to {ticket.to} · Board at {ticket.boardingPoint}</p>
      <p className="tabular mt-2 text-sm font-medium text-ink">
        {formatDateIST(ticket.departure)} · {formatTimeIST(ticket.departure)} → {formatTimeIST(ticket.arrival)}
      </p>

      <ul className="mt-5 divide-y divide-divider border-y border-divider" aria-label="Passengers">
        {ticket.passengers.map((passenger) => {
          const badge = passengerStatusCopy(passenger);
          return (
            <li key={passenger.profile.id} className="flex items-start justify-between gap-3 py-3">
              <span><span className="block text-sm font-medium text-ink">{passenger.profile.name}</span><span className="mt-1 block text-sm leading-5 text-slate">{badge.meaning}</span></span>
              <Pill tone={badge.tone} label={badge.label} />
            </li>
          );
        })}
      </ul>

      <Freshness observed={observed(ticket.pnr, cachedAt)} now={now} className="mt-4" />
      {actionHref ? <a href={actionHref} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">View journey details</a> : null}
    </section>
  );
}
