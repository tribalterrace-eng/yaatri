import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BusTransitClient } from '@/app/bus/BusTransitClient';

describe('Feature C4 — Connecting Bus Transit', () => {
  it('renders connecting buses from railhead stations with fares and timing', () => {
    render(<BusTransitClient />);

    expect(screen.getByRole('heading', { name: /connecting bus transit/i })).toBeInTheDocument();
    expect(screen.getByText('HRTC Himsuta Volvo Service')).toBeInTheDocument();
    expect(screen.getByText('MSRTC Shivshahi AC Seater')).toBeInTheDocument();
    expect(screen.getByText('₹950')).toBeInTheDocument();
  });

  it('filters buses by station and allows selecting a seat', () => {
    render(<BusTransitClient />);

    fireEvent.click(screen.getByRole('button', { name: /new delhi \(ndls\)/i }));
    expect(screen.getByText('HRTC Himsuta Volvo Service')).toBeInTheDocument();
    expect(screen.queryByText('MSRTC Shivshahi AC Seater')).not.toBeInTheDocument();

    const selectBtn = screen.getByRole('button', { name: /select seat/i });
    fireEvent.click(selectBtn);

    expect(screen.getByText(/bus connection selected/i)).toBeInTheDocument();
  });
});
