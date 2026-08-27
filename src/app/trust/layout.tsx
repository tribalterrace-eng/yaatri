import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Trust and simulation limits | Yaatri',
  description: 'Understand what Yaatri simulates, stores in your browser, and does not claim to provide.',
};

export default function TrustLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
