import type { Metadata } from 'next';

import { LoyaltyProgress } from './LoyaltyProgress';

export const metadata: Metadata = {
  title: 'Rail Rewards & Loyalty — Yaatri',
  description: 'Track your railway reward points, tier benefits, and fare redemptions.',
};

export default function LoyaltyPage() {
  return <LoyaltyProgress />;
}
