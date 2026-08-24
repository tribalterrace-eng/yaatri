import type { Metadata } from 'next';

import { TourismList } from './TourismList';

export const metadata: Metadata = {
  title: 'Tourism Packages — Yaatri',
  description: 'Curated Bharat Gaurav rail holiday packages with train, hotel, and sightseeing.',
};

export default function TourismPage() {
  return <TourismList />;
}
