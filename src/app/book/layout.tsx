import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Simulated booking | Yaatri',
  description: 'Complete a deterministic simulated booking without a real payment or railway provider.',
};

export default function BookLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
