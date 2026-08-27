import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Home | Yaatri',
  description: 'Your simulated railway journey overview in the independent Yaatri prototype.',
};

export default function HomeLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
