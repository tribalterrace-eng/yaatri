import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StayListingClient } from '@/app/stay/StayListingClient';

describe('Feature C3 — Station Stays & Retiring Rooms', () => {
  it('renders station retiring rooms, executive lounges, and pod dormitories', () => {
    render(<StayListingClient />);

    expect(screen.getByRole('heading', { name: /station stays & retiring rooms/i })).toBeInTheDocument();
    expect(screen.getByText('Executive AC Retiring Room')).toBeInTheDocument();
    expect(screen.getByText('Station Executive Lounge')).toBeInTheDocument();
    expect(screen.getByText('₹1,200')).toBeInTheDocument();
    expect(screen.getByText('₹350')).toBeInTheDocument();
    // Compliance: Assert no "IRCTC" appears as product name
    expect(screen.queryByText(/IRCTC/)).not.toBeInTheDocument();
  });

  it('filters stays by kind and books slot', () => {
    render(<StayListingClient />);

    fireEvent.click(screen.getByRole('button', { name: /executive lounges/i }));
    expect(screen.getByText('Station Executive Lounge')).toBeInTheDocument();
    expect(screen.queryByText('Executive AC Retiring Room')).not.toBeInTheDocument();

    const bookBtn = screen.getByRole('button', { name: /book slot/i });
    fireEvent.click(bookBtn);

    expect(screen.getByText(/slot reserved successfully/i)).toBeInTheDocument();
  });
});
