import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Journey services | Yaatri',
  description: 'Review simulated journey-bound support and its current eligibility.',
};

export default function ServicesLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
