import { notFound } from 'next/navigation';

import { getTrain } from '@/domain/rail/service';

import { TrainDetail } from './TrainDetail';

export default async function TrainDetailPage({ params }: { params: Promise<{ trainId: string }> }) {
  const { trainId } = await params;
  const train = getTrain(trainId);
  if (!train) notFound();
  return <TrainDetail train={train} />;
}
