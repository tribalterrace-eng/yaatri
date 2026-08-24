import type { Metadata } from 'next';

import { BusTransitClient } from './BusTransitClient';

export const metadata: Metadata = {
  title: 'Connecting Bus Transit — Yaatri',
  description: 'Book direct onward bus connections from railway stations to hill stations and towns.',
};

export default function BusPage() {
  return <BusTransitClient />;
}
