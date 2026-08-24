import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TravelHistoryList } from '@/app/account/history/TravelHistoryList';

describe('Feature B1 — Travel History', () => {
  it('renders summary statistics for completed journeys and mileage', () => {
    render(<TravelHistoryList />);

    expect(screen.getByRole('heading', { name: 'Travel History' })).toBeInTheDocument();
    expect(screen.getByText('Completed journeys')).toBeInTheDocument();
    expect(screen.getByText('Total distance')).toBeInTheDocument();
    expect(screen.getByText(/1,771 km/)).toBeInTheDocument();
  });

  it('renders past journeys list with download summary interaction', () => {
    render(<TravelHistoryList />);

    expect(screen.getByText('NDLS → BCT')).toBeInTheDocument();
    expect(screen.getByText('PUNE → CSMT')).toBeInTheDocument();
    expect(screen.getByText('NDLS → AGC')).toBeInTheDocument();

    const downloadButtons = screen.getAllByRole('button', { name: /download summary/i });
    expect(downloadButtons.length).toBeGreaterThanOrEqual(1);

    fireEvent.click(downloadButtons[0]);
    expect(screen.getByText('Downloaded ✓')).toBeInTheDocument();
  });
});
