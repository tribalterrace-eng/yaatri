'use client';

import { useState, type ReactElement } from 'react';
import { Accessibility, Footprints, Info, MapPin, Navigation, Train } from 'lucide-react';

export interface CoachPositionVisualizerProps {
  readonly trainNumber: string;
  readonly trainName: string;
  readonly platform: string | number | null;
  readonly targetCoach?: string;
  readonly targetBerth?: number | string;
  readonly stationName?: string;
  readonly className?: string;
}

interface CoachData {
  readonly id: string;
  readonly label: string;
  readonly type: 'ENG' | 'GEN' | 'SL' | '3A' | '2A' | '1A' | 'PC' | 'SLR';
  readonly pillarRange: string;
}

const DEFAULT_COACHES: readonly CoachData[] = [
  { id: 'ENG', label: 'Engine', type: 'ENG', pillarRange: 'Pillars 1–2' },
  { id: 'SLR1', label: 'Guard/Luggage', type: 'SLR', pillarRange: 'Pillars 3–4' },
  { id: 'GEN1', label: 'General', type: 'GEN', pillarRange: 'Pillars 5–6' },
  { id: 'S1', label: 'S1', type: 'SL', pillarRange: 'Pillars 7–8' },
  { id: 'S2', label: 'S2', type: 'SL', pillarRange: 'Pillars 9–10' },
  { id: 'S3', label: 'S3', type: 'SL', pillarRange: 'Pillars 11–12' },
  { id: 'B1', label: 'B1 (3A)', type: '3A', pillarRange: 'Pillars 13–15' },
  { id: 'B2', label: 'B2 (3A)', type: '3A', pillarRange: 'Pillars 16–18' },
  { id: 'B3', label: 'B3 (3A)', type: '3A', pillarRange: 'Pillars 19–21' },
  { id: 'PC', label: 'Pantry Car', type: 'PC', pillarRange: 'Pillars 22–23' },
  { id: 'A1', label: 'A1 (2A)', type: '2A', pillarRange: 'Pillars 24–26' },
  { id: 'A2', label: 'A2 (2A)', type: '2A', pillarRange: 'Pillars 27–29' },
  { id: 'H1', label: 'H1 (1A)', type: '1A', pillarRange: 'Pillars 30–32' },
  { id: 'GEN2', label: 'General', type: 'GEN', pillarRange: 'Pillars 33–34' },
  { id: 'SLR2', label: 'Guard', type: 'SLR', pillarRange: 'Pillars 35–36' },
];

export function CoachPositionVisualizer({
  trainNumber,
  trainName,
  platform,
  targetCoach = 'B1',
  targetBerth,
  stationName = 'New Delhi (NDLS)',
  className = '',
}: CoachPositionVisualizerProps): ReactElement {
  const [selectedCoachId, setSelectedCoachId] = useState<string>(targetCoach);

  const selectedCoach = DEFAULT_COACHES.find((c) => c.id === selectedCoachId || c.label.startsWith(selectedCoachId)) ?? DEFAULT_COACHES[6];
  const isTarget = selectedCoach.id === targetCoach || selectedCoach.label.startsWith(targetCoach);
  const hasPlatform = platform !== null && platform !== undefined && String(platform).trim() !== '' && String(platform).toLowerCase() !== 'not confirmed';

  return (
    <section
      className={`rounded-2xl border border-divider bg-white p-5 shadow-sm ${className}`}
      aria-labelledby="coach-position-heading"
    >
      {/* Header Banner */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-divider pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-navy text-white">
              <Train className="h-3.5 w-3.5" />
            </span>
            <h3 id="coach-position-heading" className="text-base font-bold text-navy">
              Platform & Coach Position
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate">
            {trainNumber} {trainName} · {stationName} · {hasPlatform ? <>Platform <strong className="text-navy">{platform}</strong></> : 'Platform not confirmed yet'}
          </p>
        </div>

        <div className="rounded-lg bg-warm-context px-3 py-1 text-right">
          <p className="text-[11px] font-semibold text-slate uppercase">Your Assigned Coach</p>
          <p className="tabular-nums text-sm font-bold text-navy">
            Coach {targetCoach} {targetBerth ? `· Berth ${targetBerth}` : ''}
          </p>
        </div>
      </div>

      {/* Interactive Coach Formation Rail */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-slate">
          <span className="flex items-center gap-1 font-semibold text-navy">
            <Navigation className="h-3 w-3 rotate-45 text-action" /> Engine End (Front)
          </span>
          <span className="font-semibold text-slate">Guard End (Rear)</span>
        </div>

        {/* Scrollable Train Coaches Diagram */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Train coach formation diagram"
          className="mt-2 flex gap-1.5 overflow-x-auto pb-3 pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          {DEFAULT_COACHES.map((coach) => {
            const isUserCoach = coach.id === targetCoach || coach.label.startsWith(targetCoach);
            const isSelected = coach.id === selectedCoach.id;

            return (
              <button
                key={coach.id}
                type="button"
                onClick={() => setSelectedCoachId(coach.id)}
                className={`relative flex h-14 min-w-16 shrink-0 flex-col items-center justify-center rounded-lg border text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                  isUserCoach
                    ? 'border-action-saffron bg-warm-context text-navy ring-2 ring-action-saffron/40'
                    : isSelected
                      ? 'border-navy bg-canvas text-navy'
                      : 'border-divider bg-white text-slate hover:bg-canvas'
                }`}
              >
                {isUserCoach ? (
                  <span className="absolute -top-2.5 rounded-full bg-action-saffron px-1.5 py-0.2 text-[9px] font-extrabold text-navy uppercase shadow-xs">
                    You
                  </span>
                ) : null}
                <span className="text-xs font-bold">{coach.label.split(' ')[0]}</span>
                <span className="text-[10px] text-slate">{coach.type}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Coach Platform Guidance Card */}
      <div className="mt-3 rounded-xl border border-divider bg-canvas p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-action" />
              <h4 className="text-sm font-bold text-navy">
                Coach {selectedCoach.label} Position
              </h4>
            </div>
            <p className="mt-1 text-xs text-slate">
              Stops near <strong className="font-semibold text-navy">{selectedCoach.pillarRange}</strong> {hasPlatform ? `on Platform ${platform}` : 'at station platform'}.
            </p>
          </div>

          {isTarget ? (
            <span className="rounded-full bg-cnf/15 px-2.5 py-0.5 text-xs font-bold text-cnf">
              ✓ Your Coach
            </span>
          ) : null}
        </div>

        {/* Footbridge & Walking Direction */}
        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-divider pt-3 text-xs text-slate">
          <span className="flex items-center gap-1.5">
            <Footprints className="h-3.5 w-3.5 text-action" />
            <span>Walk from Footbridge / Escalator to {selectedCoach.pillarRange}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Accessibility className="h-3.5 w-3.5 text-navy" />
            <span>Battery Buggy point for seniors</span>
          </span>
        </div>
      </div>

      {/* Advisory Note */}
      <div className="mt-3 flex items-center gap-2 text-[11px] text-slate">
        <Info className="h-3.5 w-3.5 shrink-0 text-slate" />
        <span>Coach formation is based on standard 24-coach LHB rake configuration.</span>
      </div>
    </section>
  );
}
