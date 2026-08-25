'use client';

import { useState, type ReactElement } from 'react';
import {
  Accessibility,
  Armchair,
  Check,
  Clock,
  Compass,
  Droplets,
  Luggage,
  ShieldAlert,
  Utensils,
} from 'lucide-react';

export interface StationNavigatorProps {
  readonly stationCode: string;
  readonly stationName: string;
  readonly platform: string | number | null;
  readonly className?: string;
}

interface Amenity {
  readonly id: string;
  readonly name: string;
  readonly location: string;
  readonly icon: ReactElement;
  readonly status: 'Open' | 'Active' | 'Paid';
}

const STATION_AMENITIES: readonly Amenity[] = [
  {
    id: 'lounge',
    name: 'Executive Waiting Lounge',
    location: 'Main Concourse (Near Gate 2)',
    icon: <Armchair className="h-4 w-4 text-action" />,
    status: 'Open',
  },
  {
    id: 'cloak',
    name: 'Cloak Room & Luggage Locker',
    location: 'Main Concourse, Ajmeri Gate Side',
    icon: <Luggage className="h-4 w-4 text-action" />,
    status: 'Active',
  },
  {
    id: 'water',
    name: 'RO Water Vending Machine (WVM)',
    location: 'Concourse Level & Foot Over Bridge',
    icon: <Droplets className="h-4 w-4 text-blue-600" />,
    status: 'Open',
  },
  {
    id: 'food',
    name: 'IRCTC Food Plaza / Jan Aahaar',
    location: 'Foot Over Bridge 2 Concourse',
    icon: <Utensils className="h-4 w-4 text-action" />,
    status: 'Open',
  },
  {
    id: 'wheelchair',
    name: 'Battery Buggy & Wheelchair',
    location: 'Main Station Entrance (Free for Seniors)',
    icon: <Accessibility className="h-4 w-4 text-navy" />,
    status: 'Active',
  },
];

export function StationNavigator({
  stationCode,
  stationName,
  platform,
  className = '',
}: StationNavigatorProps): ReactElement {
  const [copiedHelpline, setCopiedHelpline] = useState(false);

  const handleCopyEmergency = () => {
    navigator.clipboard?.writeText('139');
    setCopiedHelpline(true);
    setTimeout(() => setCopiedHelpline(false), 2500);
  };

  const hasPlatform = platform !== null && platform !== undefined && String(platform).trim() !== '' && String(platform).toLowerCase() !== 'not confirmed';

  return (
    <section
      className={`rounded-2xl border border-divider bg-white p-5 shadow-sm ${className}`}
      aria-labelledby="station-nav-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-navy text-white">
              <Compass className="h-3.5 w-3.5" />
            </span>
            <h3 id="station-nav-heading" className="text-base font-bold text-navy">
              Station Navigator & Amenities
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate">
            {stationName} ({stationCode}) {hasPlatform ? `· Platform ${platform}` : '· Concourse Facilities'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyEmergency}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          {copiedHelpline ? <Check className="h-3.5 w-3.5 text-cnf" /> : <ShieldAlert className="h-3.5 w-3.5" />}
          <span>Rail Madad 139</span>
        </button>
      </div>

      {/* Amenities Grid */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {STATION_AMENITIES.map((amenity) => (
          <div
            key={amenity.id}
            className="flex items-start gap-3 rounded-xl border border-divider bg-canvas p-3 transition hover:border-slate/40"
          >
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white shadow-xs">
              {amenity.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <p className="truncate text-xs font-bold text-navy">{amenity.name}</p>
                <span className="rounded bg-white px-1.5 py-0.2 text-[9px] font-semibold text-slate uppercase border border-divider">
                  {amenity.status}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate">{amenity.location}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Help Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-warm-context p-3.5 text-xs">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-action" />
          <span className="text-slate">
            Need a porter at the station? Book an authorised fixed-rate coolie in Services.
          </span>
        </div>
        <span className="font-semibold text-navy">Govt Fixed Rate</span>
      </div>
    </section>
  );
}
