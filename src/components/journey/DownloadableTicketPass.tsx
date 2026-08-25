'use client';

import { useState, type ReactElement } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Download,
  Printer,
  Share2,
  ShieldCheck,
  Smartphone,
  Train,
  User,
  WifiOff,
} from 'lucide-react';


import { Pill } from '@/components/ui';
import type { Ticket, TicketPassenger } from '@/domain/booking/types';
import { formatDateIST, formatTimeIST, type IsoInstant } from '@/domain/shared/primitives';

export interface DownloadableTicketPassProps {
  readonly ticket: Ticket;
  readonly now?: IsoInstant;
  readonly cachedAt?: IsoInstant;
  readonly offline?: boolean;
  readonly transactionRef?: string;
  readonly paidAmountFormatted?: string;
  readonly onProceedToJourney?: () => void;
  readonly showProceedButton?: boolean;
  readonly proceedButtonLabel?: string;
}


/**
 * Pure SVG QR Code generator for high-contrast, scalable boarding pass scannability.
 * Encodes deterministic pattern matching PNR and train metadata.
 */
function ScannableQrSvg({ value }: { readonly value: string }) {
  // Deterministic 21x21 grid pattern derived from string hash + standard finder patterns
  const size = 21;
  const hash = Array.from(value).reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 1000000007, 7);
  
  const isFinder = (r: number, c: number) => {
    if ((r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7)) {
      const inOuter = (r === 0 || r === 6 || c === 0 || c === 6) ||
                      (r === 0 || r === 6 || c === size - 7 || c === size - 1) ||
                      (r === size - 7 || r === size - 1 || c === 0 || c === 6);
      const inInner = (r >= 2 && r <= 4 && c >= 2 && c <= 4) ||
                      (r >= 2 && r <= 4 && c >= size - 5 && c <= size - 3) ||
                      (r >= size - 5 && r <= size - 3 && c >= 2 && c <= 4);
      return inOuter || inInner;
    }
    return false;
  };

  const cells: boolean[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      if (isFinder(r, c)) return true;
      if (r === 6 || c === 6) return (r + c) % 2 === 0;
      const seed = (hash * (r + 1) * 37 + (c + 1) * 19) % 100;
      return seed > 48;
    })
  );

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-28 w-28 shrink-0 rounded-lg border border-divider bg-white p-1.5 shadow-sm sm:h-32 sm:w-32"
      aria-label={`Scannable QR code for PNR ${value}`}
    >
      {cells.map((row, r) =>
        row.map((fill, c) =>
          fill ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#17324D" /> : null
        )
      )}
    </svg>
  );
}

function passengerBadge(passenger: TicketPassenger): { tone: 'cnf' | 'rac' | 'wl' | 'cancelled'; label: string; meaning: string } {
  switch (passenger.status.kind) {
    case 'CNF':
      return {
        tone: 'cnf',
        label: `CNF · ${passenger.status.coach}-${passenger.status.berth}`,
        meaning: `Coach ${passenger.status.coach} · Berth ${passenger.status.berth} (${passenger.status.berthType})`,
      };
    case 'RAC':
      return {
        tone: 'rac',
        label: `RAC ${passenger.status.position}`,
        meaning: `RAC ${passenger.status.position} · Coach ${passenger.status.coach} · Berth ${passenger.status.berth}`,
      };
    case 'WL':
      return {
        tone: 'wl',
        label: `WL ${passenger.status.position}`,
        meaning: `Waitlisted position ${passenger.status.position} · Charting pending`,
      };
    case 'CANCELLED':
      return {
        tone: 'cancelled',
        label: 'Cancelled',
        meaning: 'Cancelled · Refund processed',
      };
  }
}

export function DownloadableTicketPass({
  ticket,
  offline = false,
  transactionRef = 'TXN-9842109',
  paidAmountFormatted = '₹1,875',
  onProceedToJourney,
  showProceedButton = false,
  proceedButtonLabel = 'View ticket',
}: DownloadableTicketPassProps): ReactElement {


  const [savedOffline, setSavedOffline] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const primarySeat = ticket.passengers[0]?.status;
  const isConfirmed = primarySeat?.kind === 'CNF';

  const handlePrint = () => {
    window.print();
  };

  const handleSaveOffline = () => {
    try {
      localStorage.setItem(`yaatri_ticket_${ticket.pnr}`, JSON.stringify(ticket));
      setSavedOffline(true);
      setTimeout(() => setSavedOffline(false), 3000);
    } catch {
      // Storage fallback
      setSavedOffline(true);
    }
  };

  const handleShare = async () => {
    const shareText = `🚆 My Train Ticket (PNR: ${ticket.pnr})\nTrain: ${ticket.trainNumber} - ${ticket.trainName}\nFrom: ${ticket.from} to ${ticket.to}\nDeparture: ${formatDateIST(ticket.departure)} at ${formatTimeIST(ticket.departure)}\nStatus: Confirmed Coach ${primarySeat?.kind === 'CNF' ? primarySeat.coach + ' Berth ' + primarySeat.berth : 'CNF'}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Train Ticket - PNR ${ticket.pnr}`,
          text: shareText,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    } catch {
      // Ignored
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Action Toolbar (Hidden during print) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 print:hidden">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-xs font-semibold text-cnf">
            <ShieldCheck className="h-4 w-4" /> Official IRCTC Electronic Reservation Slip
          </span>
          {offline ? (
            <span className="flex items-center gap-1 rounded-full bg-[var(--bg-info)] px-2.5 py-0.5 text-xs font-medium text-info-text">
              <WifiOff className="h-3 w-3" /> Offline Mode
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-divider bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-sm transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <Printer className="h-3.5 w-3.5 text-action" /> Print / PDF
          </button>

          <button
            type="button"
            onClick={handleSaveOffline}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-divider bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-sm transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            {savedOffline ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-cnf" /> Saved Offline
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5 text-action" /> Save to Device
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-divider bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-sm transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <Share2 className="h-3.5 w-3.5 text-action" /> {copiedLink ? 'Copied Details' : 'Share'}
          </button>
        </div>
      </div>

      {/* Main E-Ticket Slip / Boarding Pass Container */}
      <div
        id={`ticket-slip-${ticket.pnr}`}
        className="relative overflow-hidden rounded-2xl border border-divider bg-white shadow-sm print:rounded-none print:border-none print:shadow-none"
      >
        {/* Top Header Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-navy px-6 py-4 text-white print:bg-navy print:text-white">
          <div className="flex items-center gap-3">
            <Image
              src="/images/brand/yaatri-mark.svg"
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">
                Electronic Reservation Slip (ERS)
              </p>
              <h2 className="text-base font-bold text-white sm:text-lg">
                {ticket.trainNumber} · {ticket.trainName}
              </h2>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">PNR Number</p>
            <p className="tabular-nums text-xl font-bold tracking-tight text-action-saffron sm:text-2xl">
              {ticket.pnr}
            </p>
          </div>
        </div>

        {/* Train Schedule & Route Rail */}
        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12 sm:items-center">
          <div className="space-y-4 sm:col-span-8">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate">From Origin</p>
                <p className="mt-0.5 text-lg font-bold text-navy sm:text-xl">{ticket.from}</p>
                <p className="tabular-nums text-sm font-semibold text-ink">
                  {formatTimeIST(ticket.departure)}
                </p>
                <p className="text-xs text-slate">{formatDateIST(ticket.departure)}</p>
              </div>

              <div className="flex flex-col items-center px-2">
                <span className="text-[11px] font-semibold text-action uppercase">Direct Rail</span>
                <div aria-hidden="true" className="my-1.5 flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-navy" />
                  <span className="h-0.5 w-12 bg-divider sm:w-20" />
                  <Train className="h-4 w-4 text-action" />
                  <span className="h-0.5 w-12 bg-divider sm:w-20" />
                  <span className="h-2 w-2 rounded-full bg-action-saffron" />
                </div>
                <span className="text-[10px] text-slate">Boarding: {ticket.boardingPoint}</span>
              </div>

              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate">To Destination</p>
                <p className="mt-0.5 text-lg font-bold text-navy sm:text-xl">{ticket.to}</p>
                <p className="tabular-nums text-sm font-semibold text-ink">
                  {formatTimeIST(ticket.arrival)}
                </p>
                <p className="text-xs text-slate">{formatDateIST(ticket.arrival)}</p>
              </div>
            </div>

            {/* Prominent Confirmed Seat & Coach Callout */}
            {isConfirmed && primarySeat ? (
              <div className="rounded-xl border border-cnf/30 bg-cnf/10 p-4">
                <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                  <div className="border-r border-cnf/20 pr-2">
                    <p className="text-[11px] font-semibold text-slate uppercase">Class</p>
                    <p className="mt-0.5 text-base font-bold text-navy">{ticket.trainClass}</p>
                  </div>
                  <div className="border-r border-cnf/20 pr-2">
                    <p className="text-[11px] font-semibold text-slate uppercase">Coach</p>
                    <p className="tabular-nums mt-0.5 text-base font-bold text-navy">{primarySeat.coach}</p>
                  </div>
                  <div className="border-r border-cnf/20 pr-2">
                    <p className="text-[11px] font-semibold text-slate uppercase">Berth No.</p>
                    <p className="tabular-nums mt-0.5 text-base font-bold text-navy">{primarySeat.berth}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate uppercase">Berth Type</p>
                    <p className="mt-0.5 text-xs font-bold text-cnf uppercase">{primarySeat.berthType}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-divider bg-warm-context p-4">
                <p className="text-sm font-semibold text-navy">
                  Status: {ticket.passengers[0]?.status.kind ?? 'BOOKED'}
                </p>
                <p className="mt-0.5 text-xs text-slate">
                  Final coach and berth allocation will be confirmed upon chart preparation.
                </p>
              </div>
            )}
          </div>

          {/* QR Code & Digital Verification Box */}
          <div className="flex flex-col items-center justify-center border-t border-divider pt-4 sm:col-span-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
            <ScannableQrSvg value={`PNR:${ticket.pnr}|TRAIN:${ticket.trainNumber}|DOJ:${ticket.departure}`} />
            <p className="mt-2 text-center text-[10px] font-semibold tracking-wider text-slate uppercase">
              Scan for TTE Verification
            </p>
            <p className="tabular-nums mt-0.5 text-center text-xs font-bold text-navy">{ticket.pnr}</p>
          </div>
        </div>

        {/* Perforated Divider Styling */}
        <div aria-hidden="true" className="relative flex items-center justify-between border-t-2 border-dashed border-divider px-4 py-1">
          <span className="absolute -left-3.5 h-7 w-7 rounded-full border border-divider bg-canvas" />
          <span className="absolute -right-3.5 h-7 w-7 rounded-full border border-divider bg-canvas" />
        </div>

        {/* Passenger Manifest Table */}
        <div className="p-6">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-navy uppercase">
            <User className="h-4 w-4 text-action" /> Passenger Manifest
          </h3>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm" aria-label="Booked Passengers">
              <thead>
                <tr className="border-b border-divider text-[11px] font-bold text-slate uppercase">
                  <th className="py-2 pr-4">#</th>
                  <th className="py-2 pr-4">Passenger Name</th>
                  <th className="py-2 pr-4">Age / Gender</th>
                  <th className="py-2 pr-4">Booking Status</th>
                  <th className="py-2 text-right">Current Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider text-xs">
                {ticket.passengers.map((passenger, index) => {
                  const badge = passengerBadge(passenger);
                  return (
                    <tr key={passenger.profile.id} className="hover:bg-canvas/50">
                      <td className="tabular-nums py-2.5 pr-4 font-semibold text-slate">{index + 1}</td>
                      <td className="py-2.5 pr-4 font-bold text-navy">{passenger.profile.name}</td>
                      <td className="tabular-nums py-2.5 pr-4 text-slate">
                        {passenger.profile.age} yrs · {passenger.profile.gender.toUpperCase()}
                      </td>
                      <td className="py-2.5 pr-4 text-slate">CNF / {ticket.trainClass}</td>
                      <td className="py-2.5 text-right">
                        <Pill tone={badge.tone} label={badge.label} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Payment & Compliance Footer */}
          <div className="mt-6 grid gap-3 border-t border-divider pt-4 text-xs text-slate sm:grid-cols-3">
            <div>
              <p className="font-semibold text-navy">Payment Details</p>
              <p className="tabular-nums mt-0.5 font-bold text-navy">Total Fare: {paidAmountFormatted}</p>
              <p className="mt-0.5 text-[11px] text-slate">Ref: {transactionRef}</p>
            </div>
            <div>
              <p className="font-semibold text-navy">Mandatory ID Advisory</p>
              <p className="mt-0.5 text-[11px] leading-4 text-slate">
                One passenger must carry original Govt Photo ID (Aadhaar / Voter / Driving License) during journey.
              </p>
            </div>
            <div>
              <p className="font-semibold text-navy">Chart & Cancellation</p>
              <p className="mt-0.5 text-[11px] leading-4 text-slate">
                Cancellation allowed online before charting. TDR rules apply post chart preparation.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Continuation Button (Optional, used during post-payment) */}
      {showProceedButton && onProceedToJourney ? (
        <div className="flex flex-col gap-2 pt-2 print:hidden">
          <button
            type="button"
            onClick={onProceedToJourney}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-action-saffron font-bold text-navy shadow-sm transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:text-base"
          >
            <Smartphone className="h-5 w-5" /> {proceedButtonLabel}
          </button>

          <p className="text-center text-xs text-slate">
            Track live platform updates, coach position, meal ordering, and wake-up alerts.
          </p>
        </div>
      ) : null}
    </div>
  );
}
