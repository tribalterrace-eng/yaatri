'use client';

import { useState } from 'react';

import { StationIcon, TicketIcon, TrainIcon } from '@/components/icons';
import { Button, Pill } from '@/components/ui';
import { formatINR, type Paise } from '@/domain/shared/primitives';

export interface PastJourney {
  readonly id: string;
  readonly pnr: string;
  readonly trainNumber: string;
  readonly trainName: string;
  readonly from: string;
  readonly to: string;
  readonly journeyDate: string;
  readonly trainClass: string;
  readonly passengersCount: number;
  readonly distanceKm: number;
  readonly farePaidP: Paise;
}

export interface PastJourneyCardProps {
  readonly journey: PastJourney;
}

export function PastJourneyCard({ journey }: PastJourneyCardProps) {
  const [downloaded, setDownloaded] = useState(false);

  function handleDownload() {
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  }

  return (
    <div className="rounded-xl border border-divider bg-white p-5" aria-label={`Journey ${journey.from} to ${journey.to}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--bg-info)] text-navy">
            <StationIcon className="h-6 w-6" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-navy">
                {journey.from} → {journey.to}
              </span>
              <span className="text-xs text-slate">({journey.distanceKm} km)</span>
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-slate">
              <TrainIcon className="h-4 w-4" aria-hidden="true" />
              {journey.trainNumber} · {journey.trainName}
            </p>
          </div>
        </div>

        <Pill tone="cnf" label="Completed" />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-divider pt-3 text-xs text-slate">
        <div>
          <span>Travel date: </span>
          <strong className="font-semibold text-ink">{journey.journeyDate}</strong>
        </div>
        <div>
          <span>Class: </span>
          <strong className="font-semibold text-ink">{journey.trainClass}</strong>
        </div>
        <div>
          <span>PNR: </span>
          <strong className="font-mono font-semibold text-ink">{journey.pnr}</strong>
        </div>
        <div>
          <span>Fare: </span>
          <strong className="font-semibold text-navy">{formatINR(journey.farePaidP)}</strong>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-divider pt-3">
        <span className="text-xs text-slate">
          {journey.passengersCount} passenger{journey.passengersCount > 1 ? 's' : ''}
        </span>
        <Button variant="secondary" onClick={handleDownload}>
          <TicketIcon className="mr-1.5 h-4 w-4" aria-hidden="true" />
          {downloaded ? 'Downloaded ✓' : 'Download summary'}
        </Button>
      </div>
    </div>
  );
}
