'use client';

import { useParams } from 'next/navigation';
import { CancellationForm } from './CancellationForm';

export default function CancelPage() {
  const params = useParams<{ id: string }>();
  return <CancellationForm journeyId={params.id} />;
}
