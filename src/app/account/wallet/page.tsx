import type { Metadata } from 'next';

import { WalletLedger } from './WalletLedger';

export const metadata: Metadata = {
  title: 'FastPay Wallet — Yaatri',
  description: 'Manage your FastPay balance and transaction history.',
};

export default function WalletPage() {
  return <WalletLedger />;
}
