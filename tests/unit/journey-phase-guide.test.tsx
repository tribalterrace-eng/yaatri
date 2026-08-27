import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { JourneyPhaseGuide } from '@/components/journey/JourneyPhaseGuide';
import { phaseAt } from '@/mocks/scenarios/derive';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('JourneyPhaseGuide', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: { ...freshSession('happy_path_confirmed'), clockMin: 30 },
      locale: 'en',
    });
  });

  it('uses passenger-facing labels and marks only the current phase', () => {
    render(<JourneyPhaseGuide />);

    expect(screen.getByRole('heading', { name: 'Journey phase' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Journey planned' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Before departure' })).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('button', { name: 'At station' })).not.toHaveAttribute('aria-current');
    expect(screen.queryByRole('button', { name: 'Cancelled' })).not.toBeInTheDocument();
  });

  it('only changes the inspected explanation when a phase is clicked', () => {
    const clockBeforeInspection = useSessionStore.getState().session.clockMin;
    render(<JourneyPhaseGuide />);

    fireEvent.click(screen.getByRole('button', { name: 'Onboard' }));

    expect(screen.getByText('You are on the train. Food and onboard requests are available only where eligible.')).toBeInTheDocument();
    expect(useSessionStore.getState().session.clockMin).toBe(clockBeforeInspection);
    expect(screen.getByRole('button', { name: 'Before departure' })).toHaveAttribute('aria-current', 'step');
  });

  it('uses a separate competition demo action to advance to the selected scenario boundary', () => {
    render(<JourneyPhaseGuide />);
    fireEvent.click(screen.getByRole('button', { name: 'Onboard' }));

    const advance = screen.getByRole('button', { name: 'Competition demo: move to Onboard' });
    expect(advance).toHaveClass('min-h-11');
    fireEvent.click(advance);

    expect(useSessionStore.getState().session.clockMin).toBe(90);
    expect(phaseAt(SCENARIOS.happy_path_confirmed, useSessionStore.getState().session.clockMin)).toBe('ONBOARD');
    expect(screen.getByRole('button', { name: 'Onboard' })).toHaveAttribute('aria-current', 'step');
  });

  it('does not imply a KYC requirement or cancellation as a travel phase', () => {
    render(<JourneyPhaseGuide />);

    expect(screen.queryByText(/KYC/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Journey cancelled')).not.toBeInTheDocument();
  });
});
