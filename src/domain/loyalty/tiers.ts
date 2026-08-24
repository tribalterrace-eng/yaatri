import type { Paise } from '../shared/primitives';
import type { LoyaltyTier } from './types';

export interface TierInfo {
  readonly tier: LoyaltyTier;
  readonly minPoints: number;
  readonly maxPoints: number;
  readonly nextTier: LoyaltyTier | null;
  readonly multiplier: string;
}

export const TIER_CONFIG: Record<LoyaltyTier, TierInfo> = {
  Silver: {
    tier: 'Silver',
    minPoints: 0,
    maxPoints: 2500,
    nextTier: 'Gold',
    multiplier: '1x Points',
  },
  Gold: {
    tier: 'Gold',
    minPoints: 2500,
    maxPoints: 7500,
    nextTier: 'Platinum',
    multiplier: '1.5x Points',
  },
  Platinum: {
    tier: 'Platinum',
    minPoints: 7500,
    maxPoints: 999999,
    nextTier: null,
    multiplier: '2x Points & Priority Berth Allocation',
  },
};

export function deriveTier(points: number): LoyaltyTier {
  if (points >= 7500) return 'Platinum';
  if (points >= 2500) return 'Gold';
  return 'Silver';
}

export function pointsToNextTier(points: number): {
  readonly currentTier: LoyaltyTier;
  readonly nextTier: LoyaltyTier | null;
  readonly pointsNeeded: number;
  readonly progressPercent: number;
} {
  const currentTier = deriveTier(points);
  const info = TIER_CONFIG[currentTier];

  if (!info.nextTier) {
    return {
      currentTier,
      nextTier: null,
      pointsNeeded: 0,
      progressPercent: 100,
    };
  }

  const range = info.maxPoints - info.minPoints;
  const currentProgress = points - info.minPoints;
  const progressPercent = Math.min(100, Math.max(0, Math.round((currentProgress / range) * 100)));
  const pointsNeeded = Math.max(0, info.maxPoints - points);

  return {
    currentTier,
    nextTier: info.nextTier,
    pointsNeeded,
    progressPercent,
  };
}

/**
 * 1 Reward Point = 25 Paise (₹0.25 fare credit).
 */
export function pointsToPaise(points: number): Paise {
  return (points * 25) as Paise;
}
