/**
 * Yaatri — loyalty domain types (B7).
 *
 * Models passenger reward points, tier standing, and redemption.
 */

import type { DemoId, IsoInstant } from '../shared/primitives';

export const LOYALTY_TIERS = ['Silver', 'Gold', 'Platinum'] as const;
export type LoyaltyTier = (typeof LOYALTY_TIERS)[number];

export interface LoyaltyActivity {
  readonly id: DemoId<'loyalty_act'>;
  readonly type: 'earned' | 'redeemed' | 'bonus' | 'expired';
  readonly points: number;
  readonly description: string;
  readonly at: IsoInstant;
}

export interface LoyaltyState {
  readonly points: number;
  readonly tier: LoyaltyTier;
  readonly tierExpiresAt: IsoInstant | null;
  readonly pointsExpiringSoon: number;
  readonly history: readonly LoyaltyActivity[];
}

export const initialLoyaltyState: LoyaltyState = {
  points: 0,
  tier: 'Silver',
  tierExpiresAt: null,
  pointsExpiringSoon: 0,
  history: [],
};
