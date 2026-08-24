'use client';

import { useParams } from 'next/navigation';
import { RecoveryPanel } from './RecoveryPanel';

export default function RecoveryPage() {
  const params = useParams<{ draftId: string }>();
  return <RecoveryPanel draftId={params.draftId} />;
}
