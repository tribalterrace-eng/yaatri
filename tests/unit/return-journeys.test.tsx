import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import PlanPage from '@/app/plan/page';
import { ReturnDatePicker } from '@/components/plan/ReturnDatePicker';
import { TripTypeTabs } from '@/components/plan/TripTypeTabs';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe('Feature B3 — Return Journeys', () => {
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

  it('switches between trip types and updates active tab', () => {
    const handleTypeChange = vi.fn();
    render(<TripTypeTabs activeType="one-way" onChange={handleTypeChange} />);

    expect(screen.getByRole('tab', { name: 'One Way' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Return' })).toHaveAttribute('aria-selected', 'false');

    fireEvent.click(screen.getByRole('tab', { name: 'Return' }));
    expect(handleTypeChange).toHaveBeenCalledWith('return');
  });

  it('renders return date picker with valid dates', () => {
    const handleDateSelect = vi.fn();
    render(
      <ReturnDatePicker
        departureDate="2026-08-24"
        returnDate="2026-08-27"
        onSelectReturnDate={handleDateSelect}
      />,
    );

    expect(screen.getByText('Return date')).toBeInTheDocument();
    expect(screen.getByText(/Departing: 2026-08-24/)).toBeInTheDocument();
  });

  it('switches to return mode on plan page and displays return date picker', () => {
    render(<PlanPage />);

    // Initially one-way: no return date picker, and the trip-type tabs are
    // tucked behind "More journey types" so they don't compete with the
    // primary one-way flow (Part 2).
    expect(screen.queryByText('Return date')).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Return' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /more journey types/i }));

    // Click Return tab
    fireEvent.click(screen.getByRole('tab', { name: 'Return' }));
    expect(screen.getByText('Return date')).toBeInTheDocument();
  });
});
