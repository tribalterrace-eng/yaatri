import type { Metadata } from 'next';
import { Noto_Sans_Devanagari, Poppins } from 'next/font/google';

import { AppShell } from '@/components/shell';
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister';

import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600'],
  variable: '--font-devanagari',
});

export const metadata: Metadata = {
  title: 'Yaatri',
  description:
    'Yaatri is an independent railway travel prototype — plan, compare, book, travel and resolve in one continuous journey. Not affiliated with Indian Railways or IRCTC; all data simulated.',
  icons: {
    icon: '/images/brand/bhartiya-rail-mark.png',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} ${devanagari.variable} font-[family-name:var(--font-poppins)] antialiased bg-canvas text-ink`}
      >
        <ServiceWorkerRegister />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
