'use client';

import { useState } from 'react';

import { BellAlertIcon, WakeUpAlarmIcon } from '@/components/icons';
import { Button, Pill } from '@/components/ui';
import type { WakeUpAlert } from '@/domain/booking/types';
import { demoId, type IsoInstant } from '@/domain/shared/primitives';
import { useShallow } from 'zustand/react/shallow';
import { useSessionStore } from '@/store/session';

export interface WakeUpAlertCardProps {
  readonly journeyId: string;
  readonly destinationStation: string;
  readonly arrivalOffsetMin: number;
  readonly currentClockMin: number;
  readonly now: IsoInstant;
}

export function WakeUpAlertCard({
  journeyId,
  destinationStation,
  arrivalOffsetMin,
  currentClockMin,
  now,
}: WakeUpAlertCardProps) {
  const { alerts, upsertWakeUpAlert } = useSessionStore(
    useShallow((state) => ({
      alerts: state.wakeUpAlerts,
      upsertWakeUpAlert: state.upsertWakeUpAlert,
    })),
  );
  const [selectedLeadMin, setSelectedLeadMin] = useState<number>(30);

  const activeAlert = alerts.find(
    (a) => a.journeyId === journeyId && a.beforeStationCode === destinationStation && a.state !== 'DISMISSED',
  );

  const remainingMin = Math.max(0, arrivalOffsetMin - currentClockMin);
  const isFired = activeAlert && (remainingMin <= activeAlert.leadMin || activeAlert.state === 'FIRED');

  function handleSetAlert() {
    const validJourneyId = journeyId.startsWith('demo_journey_')
      ? (journeyId as `demo_journey_${string}`)
      : demoId('journey', journeyId);
    const alert: WakeUpAlert = {
      id: demoId('wakeup', `${journeyId}-${destinationStation}`),
      journeyId: validJourneyId,
      beforeStationCode: destinationStation,
      leadMin: selectedLeadMin,
      state: 'SET',
      createdAt: now,
    };
    upsertWakeUpAlert(alert);
  }

  function handleDismiss() {
    if (!activeAlert) return;
    upsertWakeUpAlert({
      ...activeAlert,
      state: 'DISMISSED',
    });
  }

  return (
    <section className="rounded-xl border border-divider bg-white p-5" aria-labelledby="wakeup-heading">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${isFired ? 'ring-2 ring-orange/50 bg-white' : 'bg-[var(--bg-info)]'} text-navy`}>
            {isFired ? <BellAlertIcon className="h-6 w-6 text-orange" /> : <WakeUpAlarmIcon className="h-6 w-6" />}
          </span>
          <div>
            <h2 id="wakeup-heading" className="text-base font-semibold text-navy">
              Destination wake-up alert
            </h2>
            <p className="mt-0.5 text-sm text-slate">
              {activeAlert
                ? `Alarm set for ${activeAlert.leadMin} min before ${destinationStation}`
                : `Get an alert before arriving at ${destinationStation}`}
            </p>
          </div>
        </div>
        {activeAlert ? (
          <Pill
            tone={isFired ? 'cancelled' : 'info'}
            label={isFired ? 'Ringing now' : 'Active'}
          />
        ) : null}
      </div>

      {isFired ? (
        <div className="mt-4 rounded-lg bg-[rgba(242,106,46,0.12)] p-3.5 border border-orange/30 text-ink">
          <p className="font-semibold text-navy">
            Wake up! You are arriving at {destinationStation} in ~{remainingMin} min.
          </p>
          <p className="mt-1 text-xs text-slate">
            Keep your luggage ready and check your berth area.
          </p>
          <div className="mt-3">
            <Button variant="secondary" onClick={handleDismiss}>
              Dismiss alarm
            </Button>
          </div>
        </div>
      ) : activeAlert ? (
        <div className="mt-4 flex items-center justify-between gap-3 pt-1">
          <span className="text-xs text-slate">
            Expected in ~{remainingMin} min ({remainingMin - activeAlert.leadMin} min until alert)
          </span>
          <Button variant="secondary" onClick={handleDismiss}>
            Turn off
          </Button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate">Lead time:</span>
            {[15, 30, 45].map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => setSelectedLeadMin(min)}
                className={`min-h-11 rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  selectedLeadMin === min
                    ? 'bg-navy text-white'
                    : 'bg-canvas text-slate hover:bg-slate/10 hover:text-ink'
                }`}
              >
                {min} min before
              </button>
            ))}
          </div>

          <Button variant="secondary" onClick={handleSetAlert}>
            Set wake-up alert
          </Button>
        </div>
      )}

      <p className="mt-4 text-xs leading-4 text-slate">
        Alerts trigger while the app is active in your browser. Push notifications require device permission.
      </p>
    </section>
  );
}
