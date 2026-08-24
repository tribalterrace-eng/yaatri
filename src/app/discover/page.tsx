import type { Metadata } from 'next';

import { DiscoverFeed } from './DiscoverFeed';

export const metadata: Metadata = {
  title: 'Discover Destinations — Yaatri',
  description: 'Explore sights, heritage landmarks, and attractions connected by rail.',
};

export default function DiscoverPage() {
  return <DiscoverFeed />;
}
