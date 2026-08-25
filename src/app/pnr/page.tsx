import type { Metadata } from 'next';

import { PnrLookupClient } from './PnrLookupClient';

export const metadata: Metadata = {
  title: 'PNR Status — Yaatri',
  description: 'Resolve seeded and current-demo PNR records with explicit simulated-state limits.',
};

export default function PnrPage() {
  return <PnrLookupClient />;
}
