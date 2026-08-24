import type { Metadata } from 'next';

import { StayListingClient } from './StayListingClient';

export const metadata: Metadata = {
  title: 'Retiring Rooms & Station Stays — Yaatri',
  description: 'Book station retiring rooms, executive lounges, and pod dormitories by the hour.',
};

export default function StayPage() {
  return <StayListingClient />;
}
