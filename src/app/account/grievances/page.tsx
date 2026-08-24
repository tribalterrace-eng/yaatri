import type { Metadata } from 'next';

import { GrievancesClient } from './GrievancesClient';

export const metadata: Metadata = {
  title: 'Rail Madad Grievances — Yaatri',
  description: 'File complaints and track official railway resolution.',
};

export default function GrievancesPage() {
  return <GrievancesClient />;
}
