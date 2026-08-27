import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Journey | Yaatri',
  description: 'View phase-relevant simulated journey details and browser-saved tickets.',
};

export default function JourneyLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
