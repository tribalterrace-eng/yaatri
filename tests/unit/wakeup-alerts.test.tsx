import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { WakeUpAlertCard } from '@/components/journey/WakeUpAlertCard';
import { demoId, iso } from '@/domain/shared/primitives';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature A2 — Wake-up Alerts', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      demoJourneyActive: true,
      wakeUpAlerts: [],
    });
  });

  it('renders wake-up alert setup with lead-time buttons and honest disclaimer', () => {
    render(
      <WakeUpAlertCard
        journeyId="demo_journey_12951"
        destinationStation="NDLS"
        arrivalOffsetMin={180}
        currentClockMin={0}
        now={iso('2026-08-24T18:00:00+05:30')}
      />,
    );

    expect(screen.getByRole('heading', { name: /destination wake-up alert/i })).toBeInTheDocument();
    expect(screen.getByText(/30 min before/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /set wake-up alert/i })).toBeInTheDocument();
    expect(screen.getByText(/Alerts trigger while the app is active in your browser/i)).toBeInTheDocument();
  });

  it('sets an alert and persists it in session store', () => {
    render(
      <WakeUpAlertCard
        journeyId="demo_journey_12951"
        destinationStation="NDLS"
        arrivalOffsetMin={180}
        currentClockMin={0}
        now={iso('2026-08-24T18:00:00+05:30')}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '45 min before' }));
    fireEvent.click(screen.getByRole('button', { name: /set wake-up alert/i }));

    const alerts = useSessionStore.getState().wakeUpAlerts;
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({
      journeyId: 'demo_journey_12951',
      beforeStationCode: 'NDLS',
      leadMin: 45,
      state: 'SET',
    });
  });

  it('triggers fired ringing state when clock reaches arrival lead-time threshold', () => {
    // Arrival at 180 min, current clock at 160 min (20 min remaining <= 30 min alert)
    useSessionStore.setState({
      wakeUpAlerts: [
        {
          id: demoId('wakeup', '1'),
          journeyId: demoId('journey', '12951'),
          beforeStationCode: 'NDLS',
          leadMin: 30,
          state: 'SET',
          createdAt: iso('2026-08-24T18:00:00+05:30'),
        },
      ],
    });

    render(
      <WakeUpAlertCard
        journeyId="demo_journey_12951"
        destinationStation="NDLS"
        arrivalOffsetMin={180}
        currentClockMin={160}
        now={iso('2026-08-24T20:40:00+05:30')}
      />,
    );

    expect(screen.getByText(/Ringing now/i)).toBeInTheDocument();
    expect(screen.getByText(/Wake up! You are arriving at NDLS in ~20 min/i)).toBeInTheDocument();

    // Can dismiss the alarm
    fireEvent.click(screen.getByRole('button', { name: /dismiss alarm/i }));
    const alerts = useSessionStore.getState().wakeUpAlerts;
    expect(alerts[0].state).toBe('DISMISSED');
  });
});
