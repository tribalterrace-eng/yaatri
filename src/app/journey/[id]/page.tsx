'use client';

import { useParams } from 'next/navigation';

import { JourneySpace } from './JourneySpace';

export default function JourneyDetailPage() {
  const params = useParams<{ id: string }>();
  return <JourneySpace journeyId={params.id} />;
}
