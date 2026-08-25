'use client';

import { useState, type ReactElement } from 'react';
import { Info, QrCode } from 'lucide-react';




import { Freshness } from '@/components/rail';
import { Pill } from '@/components/ui';
import type { Ticket, TicketPassenger } from '@/domain/booking/types';
import { formatDateIST, formatTimeIST, observed, type IsoInstant } from '@/domain/shared/primitives';

import { DownloadableTicketPass } from './DownloadableTicketPass';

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
  const [showFullPassModal, setShowFullPassModal] = useState(false);

  return (
    <>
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
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <span className="flex items-center gap-1 rounded-full bg-cnf/15 px-2.5 py-1 text-xs font-bold text-cnf">
              ✓ Confirmed
            </span>
            <span className="rounded-md bg-canvas px-2 py-0.5 text-xs font-semibold text-slate">
              Tatkal
            </span>
            <Pill tone="info" label={`${ticket.trainClass} class`} />
          </div>
        </div>

        <h2 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-navy">
          {ticket.trainNumber} · {ticket.trainName}
        </h2>
        <p className="mt-1 text-sm text-slate">{ticket.from} to {ticket.to} · Board at {ticket.boardingPoint}</p>
        <p className="tabular mt-1 text-sm font-medium text-ink">
          {formatDateIST(ticket.departure)} · {formatTimeIST(ticket.departure)} → {formatTimeIST(ticket.arrival)}
        </p>

        {/* One compact fact row: facts are grouped, but never presented as
            cards inside the ticket card. */}
        {ticket.passengers[0]?.status.kind === 'CNF' ? (
          <div className="mt-4 grid grid-cols-3 divide-x divide-divider border-y border-divider text-center">
            <div className="py-2">
              <p className="text-xs font-medium text-slate">Coach</p>
              <p className="tabular text-base font-bold text-navy">{ticket.passengers[0].status.coach}</p>
            </div>
            <div className="py-2">
              <p className="text-xs font-medium text-slate">Berth</p>
              <p className="tabular text-base font-bold text-navy">{ticket.passengers[0].status.berth}</p>
            </div>
            <div className="py-2">
              <p className="text-xs font-medium text-slate">Status</p>
              <p className="text-xs font-bold text-cnf">CONFIRMED</p>
            </div>
          </div>
        ) : null}

        <ul className="mt-4 divide-y divide-divider border-y border-divider" aria-label="Passengers">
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

        {/* Action button to open full printable boarding pass */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFullPassModal(true)}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-action bg-warm-context px-3 py-2 text-xs font-bold text-navy transition hover:bg-action-saffron/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <QrCode className="h-4 w-4 text-action" /> View E-Ticket Slip (PDF)
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs text-slate">
          <Info aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>Carry a valid original photo ID card during journey.</span>
        </div>

        <Freshness observed={observed(ticket.pnr, cachedAt)} now={now} className="mt-3" />
        {actionHref ? (
          <a
            href={actionHref}
            className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            View journey details
          </a>
        ) : null}
      </section>

      {/* Full Boarding Pass Modal */}
      {showFullPassModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Official Electronic Reservation Slip"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-canvas p-4 sm:p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-navy">Electronic Reservation Slip</h3>
              <button
                type="button"
                onClick={() => setShowFullPassModal(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate shadow-sm hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                ✕
              </button>
            </div>
            <DownloadableTicketPass ticket={ticket} offline={offline} />
          </div>
        </div>
      ) : null}
    </>
  );
}
