'use client';

import { useParams } from 'next/navigation';

import { FoodOrdering } from './FoodOrdering';

export default function FoodPage() {
  const params = useParams<{ id: string }>();
  return <FoodOrdering journeyId={params.id} />;
}
