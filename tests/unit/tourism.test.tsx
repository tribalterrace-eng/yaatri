import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TourismList } from '@/app/discover/tourism/TourismList';

describe('Feature C2 — Tourism Packages', () => {
  it('renders package catalogue with formatted fares', () => {
    render(<TourismList />);

    expect(screen.getByRole('heading', { name: /bharat gaurav rail tours/i })).toBeInTheDocument();
    expect(screen.getByText('Bharat Gaurav Heritage Circuit')).toBeInTheDocument();
    expect(screen.getByText('₹18,500')).toBeInTheDocument();
    expect(screen.getByText('Golden Triangle Rail Splendour')).toBeInTheDocument();
    expect(screen.getByText('₹14,200')).toBeInTheDocument();
  });

  it('filters tour packages by duration', () => {
    render(<TourismList />);

    fireEvent.click(screen.getByRole('button', { name: /up to 5 days/i }));
    expect(screen.getByText('Golden Triangle Rail Splendour')).toBeInTheDocument();
    expect(screen.queryByText('Royal Gujarat & Somnath Pilgrim Tour')).not.toBeInTheDocument();
  });
});
