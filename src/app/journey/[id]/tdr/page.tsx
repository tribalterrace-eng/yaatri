import type { Metadata } from 'next';

import { TdrRequestForm } from './TdrRequestForm';

export const metadata: Metadata = {
  title: 'File TDR (Ticket Deposit Receipt) — Yaatri',
  description: 'Submit and track online TDR refund claims.',
};

export default async function TdrPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}) {
  const { id } = await params;
  return <TdrRequestForm journeyId={id} />;
}
