import type { Metadata } from 'next';

import { TravelHistoryList } from './TravelHistoryList';

export const metadata: Metadata = {
  title: 'Travel History — Yaatri',
  description: 'Deterministic travel records across completed journeys.',
};

export default function TravelHistoryPage() {
  return <TravelHistoryList />;
}
