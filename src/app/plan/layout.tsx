import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Plan a journey | Yaatri',
  description: 'Plan and compare deterministic simulated train journeys in Yaatri.',
};

export default function PlanLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
