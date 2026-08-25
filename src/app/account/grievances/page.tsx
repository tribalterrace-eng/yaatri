import type { Metadata } from 'next';

import { GrievancesClient } from './GrievancesClient';

export const metadata: Metadata = {
  title: 'Support records — Yaatri',
  description: 'Prepare and review local, simulated journey support records.',
};

export default function GrievancesPage() {
  return <GrievancesClient />;
}
