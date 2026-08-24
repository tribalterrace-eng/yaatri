import type { Metadata } from 'next';
import { Noto_Sans_Devanagari, Poppins } from 'next/font/google';

import { AppShell } from '@/components/shell';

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
    'An independent companion for Indian Railways passengers — plan, compare, book, travel and resolve, in one continuous journey. Hackathon prototype; all data simulated.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} ${devanagari.variable} font-[family-name:var(--font-poppins)] antialiased bg-canvas text-ink`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
