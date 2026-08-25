import type { ImgHTMLAttributes } from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/image', () => ({
  default: ({ alt, fill, priority, ...props }: ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean }) => {
    void fill;
    void priority;
    // eslint-disable-next-line @next/next/no-img-element -- Test-only Next Image mock.
    return <img alt={alt} {...props} />;
  },
}));

import HomePage from '@/app/home/page';
import PlanPage from '@/app/plan/page';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Home and Plan surface composition', () => {
  beforeEach(() => {
    push.mockReset();
    useSessionStore.setState({
      session: freshSession(),
      demoJourneyActive: false,
      recentSearches: [],
      searchSelection: {
        from: 'BCT',
        to: 'NDLS',
        date: '2026-08-25',
        trainClass: '3A',
        quota: 'GN',
        passengers: 1,
        tripType: 'one-way',
        returnDate: null,
        legs: [],
      },
    });
  });

  it('uses the approved journey hero with responsive source sizing', () => {
    render(<HomePage />);

    const hero = screen.getByAltText('A passenger beside a modern train at a sunlit platform');
    expect(hero).toHaveAttribute('src', '/images/hero/rail-signal-journey-desktop.webp');
    expect(hero).toHaveAttribute(
      'sizes',
      '(max-width: 640px) calc(100vw - 32px), (max-width: 1024px) calc(100vw - 48px), 832px',
    );
  });

  it('keeps the desktop plan workspace in an explicit 8/4 composition without decorative elevation', () => {
    const { container } = render(<PlanPage now={new Date('2026-08-25T10:00:00+05:30')} />);

    const workspace = container.querySelector('[data-plan-workspace]');
    expect(workspace).toHaveClass('lg:grid-cols-12', 'lg:gap-8');
    expect(workspace?.querySelector('form')).not.toHaveClass('shadow-xs', 'shadow-sm', 'shadow');
  });
});
