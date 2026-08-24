import type { Metadata } from 'next';

import { PnrLookupClient } from './PnrLookupClient';

export const metadata: Metadata = {
  title: 'PNR Status — Yaatri',
  description: 'Check live berth confirmation, coach position and chart preparation status.',
};

export default function PnrPage() {
  return <PnrLookupClient />;
}
