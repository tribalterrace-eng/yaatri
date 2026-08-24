'use client';

import { useParams } from 'next/navigation';
import { RefundTimeline } from './RefundTimeline';

export default function RefundPage() {
  const params = useParams<{ id: string }>();
  return <RefundTimeline journeyId={params.id} />;
}
