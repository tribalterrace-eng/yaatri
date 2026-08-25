import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { LoyaltyProgress } from '@/app/account/loyalty/LoyaltyProgress';
import { deriveTier, pointsToNextTier, pointsToPaise } from '@/domain/loyalty/tiers';
import type { DemoId, IsoInstant } from '@/domain/shared/primitives';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature B7 — Rail Rewards & Loyalty', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      loyalty: {
        points: 1250,
        tier: 'Silver',
        tierExpiresAt: '2026-12-31T23:59:59+05:30' as IsoInstant,
        pointsExpiringSoon: 0,
        history: [
          {
            id: 'demo_loyalty_act_1' as DemoId<'loyalty_act'>,
            type: 'earned',
            points: 250,
            description: 'Journey completion — 12951 Mumbai Rajdhani',
            at: '2026-08-20T10:00:00+05:30' as IsoInstant,
          },
        ],
      },
    });
  });

  it('correctly calculates tiers and progress thresholds', () => {
    expect(deriveTier(500)).toBe('Silver');
    expect(deriveTier(2500)).toBe('Gold');
    expect(deriveTier(8000)).toBe('Platinum');

    const progress = pointsToNextTier(1250);
    expect(progress.currentTier).toBe('Silver');
    expect(progress.nextTier).toBe('Gold');
    expect(progress.pointsNeeded).toBe(1250);
    expect(progress.progressPercent).toBe(50);

    expect(pointsToPaise(1000)).toBe(25000); // ₹250.00
  });

  it('renders points, tier badge, and redemption credit', () => {
    render(<LoyaltyProgress />);

    expect(screen.getByRole('heading', { name: /journey progress \(simulated\)/i })).toBeInTheDocument();
    expect(screen.getByText('1,250 pts')).toBeInTheDocument();
    expect(screen.getByText('Silver Member')).toBeInTheDocument();
    expect(screen.getByText(/Illustrative value: ₹313/)).toBeInTheDocument();
    expect(screen.getByText('Journey completion — 12951 Mumbai Rajdhani')).toBeInTheDocument();
  });
});
