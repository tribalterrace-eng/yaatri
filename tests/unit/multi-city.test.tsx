import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import PlanPage from '@/app/plan/page';
import { MultiCityLegBuilder } from '@/components/plan/MultiCityLegBuilder';
import type { SearchLeg } from '@/domain/rail/types';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe('Feature B4 — Multi-City Journeys', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      searchSelection: {
        from: 'BCT',
        to: 'NDLS',
        date: '2026-08-24',
        trainClass: '3A',
        quota: 'GN',
        passengers: 1,
        tripType: 'one-way',
      },
    });
  });

  it('allows adding and removing itinerary legs up to maximum 3 legs', () => {
    const initialLegs: readonly SearchLeg[] = [
      { from: 'BCT', to: 'ST', date: '2026-08-24' },
    ];
    const handleChange = vi.fn();

    const { rerender } = render(
      <MultiCityLegBuilder
        legs={initialLegs}
        baseDate="2026-08-24"
        onChangeLegs={handleChange}
      />,
    );

    expect(screen.getByText('Journey Legs (1/3)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /\+ add connecting leg/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /\+ add connecting leg/i }));
    expect(handleChange).toHaveBeenCalled();

    // Re-render with 2 legs
    const twoLegs: readonly SearchLeg[] = [
      ...initialLegs,
      { from: 'ST', to: 'ADI', date: '2026-08-26' },
    ];
    rerender(
      <MultiCityLegBuilder
        legs={twoLegs}
        baseDate="2026-08-24"
        onChangeLegs={handleChange}
      />,
    );

    expect(screen.getByText('Journey Legs (2/3)')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /remove/i }).length).toBe(2);
  });

  it('switches to multi-city builder on plan page', () => {
    render(<PlanPage />);

    // Return/Multi City live behind "More journey types" (Part 2).
    fireEvent.click(screen.getByRole('button', { name: /more journey types/i }));
    fireEvent.click(screen.getByRole('tab', { name: 'Multi City' }));
    expect(screen.getByText(/journey legs/i)).toBeInTheDocument();
  });
});
