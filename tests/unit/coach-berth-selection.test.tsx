import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CoachBerthSection } from '@/app/book/[draftId]/passengers/CoachBerthSection';

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={typeof src === 'string' ? src : ''} />
  ),
}));

describe('Feature B2 — Coach and Berth Selection', () => {
  it('renders coach layout blueprint and available coaches for the selected class', () => {
    const handleCoach = vi.fn();
    const handleBerth = vi.fn();

    render(
      <CoachBerthSection
        trainClass="3A"
        coachPreference="B1"
        berthPreference="lower"
        onChangeCoach={handleCoach}
        onChangeBerth={handleBerth}
      />,
    );

    expect(screen.getByRole('heading', { name: /coach & berth preferences/i })).toBeInTheDocument();
    expect(screen.getByText(/Coach preference \(3A Class\)/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'B1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'B2' })).toBeInTheDocument();

    // Visual SVG blueprint rendered
    const img = screen.getByAltText(/3A coach berth layout/i);
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/images/berths/3a-ac-three-tier.svg');

    // Allocation notice present
    expect(screen.getByText(/Indian Railways allocates specific coach and berth numbers during chart preparation/i)).toBeInTheDocument();
  });

  it('triggers coach and berth preference changes on user interaction', () => {
    const handleCoach = vi.fn();
    const handleBerth = vi.fn();

    render(
      <CoachBerthSection
        trainClass="SL"
        coachPreference="S1"
        berthPreference="none"
        onChangeCoach={handleCoach}
        onChangeBerth={handleBerth}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'S3' }));
    expect(handleCoach).toHaveBeenCalledWith('S3');

    fireEvent.click(screen.getByRole('button', { name: /side lower/i }));
    expect(handleBerth).toHaveBeenCalledWith('side-lower');
  });
});
