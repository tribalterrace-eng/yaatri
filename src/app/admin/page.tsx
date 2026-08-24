import type { Metadata } from 'next';

import { AdminDashboard } from './AdminDashboard';

export const metadata: Metadata = {
  title: 'Admin Console — Yaatri',
  description: 'Operations console and state inspector for deterministic railway mock scenarios.',
};

export default function AdminPage() {
  return <AdminDashboard />;
}
