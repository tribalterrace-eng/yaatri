'use client';

import { useParams } from 'next/navigation';

import { ServiceRequestGrid } from './ServiceRequestGrid';

export default function ServicesPage() {
  const params = useParams<{ id: string }>();
  return <ServiceRequestGrid journeyId={params.id} />;
}
