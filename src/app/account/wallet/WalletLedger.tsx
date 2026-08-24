'use client';

import { useState } from 'react';
import Link from 'next/link';

import { PaymentIcon, RefundIcon } from '@/components/icons';
import { Freshness } from '@/components/rail/Freshness';
import { Button, Chip, EmptyState, Pill } from '@/components/ui';
import { walletMachine } from '@/domain/wallet/machine';
import type { WalletTransaction, WalletTransactionKind } from '@/domain/wallet/types';
import {
  demoId,
  formatINR,
  iso,
  observed,
  type Paise,
} from '@/domain/shared/primitives';
import { clockInstant } from '@/domain/rail/service';
import { useSessionStore } from '@/store/session';

const PRESET_AMOUNTS: readonly { readonly label: string; readonly amountP: Paise }[] = [
  { label: '₹100', amountP: 10000 as Paise },
  { label: '₹200', amountP: 20000 as Paise },
  { label: '₹500', amountP: 50000 as Paise },
  { label: '₹1,000', amountP: 100000 as Paise },
];

function iconForKind(kind: WalletTransactionKind) {
  if (kind === 'refund' || kind === 'refund_credit') {
    return <RefundIcon className="h-5 w-5 text-action" />;
  }
  return <PaymentIcon className="h-5 w-5 text-navy" />;
}

export function WalletLedger() {
  const session = useSessionStore((state) => state.session);
  const wallet = useSessionStore((state) => state.wallet);
  const setWallet = useSessionStore((state) => state.setWallet);

  const [selectedTopup, setSelectedTopup] = useState<Paise>(50000 as Paise);
  const [reconcilingId, setReconcilingId] = useState<string | null>(null);

  const now = clockInstant(session);
  const updatedAt = wallet.lastUpdated ?? iso('2026-08-24T14:30:00+05:30');

  function handleTopup() {
    const idempotencyKey = `topup_${selectedTopup}_${session.clockMin}`;
    // Check if duplicate transaction in same minute
    if (wallet.transactions.some((t) => t.idempotencyKey === idempotencyKey)) {
      return;
    }

    const refNum = `UPI/${session.clockMin}/${100000 + (wallet.transactions.length + 1) * 317}`;
    const newTx: WalletTransaction = {
      id: demoId('wallet_tx', `topup_${session.clockMin}_${wallet.transactions.length + 1}`),
      idempotencyKey,
      kind: 'topup',
      state: 'SETTLED',
      amountP: selectedTopup,
      description: 'FastPay Instant Wallet Top-up',
      reference: refNum,
      at: now,
      note: 'Simulated UPI instant top-up',
    };

    setWallet({
      ...wallet,
      balanceP: (wallet.balanceP + selectedTopup) as Paise,
      lastUpdated: now,
      transactions: [newTx, ...wallet.transactions],
    });
  }

  function handleReconcile(tx: WalletTransaction) {
    if (!walletMachine.can(tx.state, 'reconcile')) return;
    setReconcilingId(tx.id);

    setTimeout(() => {
      const updatedTx: WalletTransaction = {
        ...tx,
        state: 'SETTLED',
      };
      setWallet({
        ...wallet,
        transactions: wallet.transactions.map((t) => (t.id === tx.id ? updatedTx : t)),
        lastUpdated: now,
      });
      setReconcilingId(null);
    }, 600);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
            FastPay Wallet
          </h1>
          <p className="mt-1 text-sm text-slate">
            Instant zero-failure payments for tatkal, food delivery, and immediate refunds.
          </p>
        </div>
        <Link
          href="/account"
          className="rounded-lg border border-divider bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-canvas"
        >
          Back to Account
        </Link>
      </div>

      {/* Balance Card */}
      <section className="rounded-xl border border-divider bg-white p-5" aria-labelledby="balance-heading">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate">Available Balance</span>
        <div className="mt-1 flex items-baseline gap-3">
          <p id="balance-heading" className="text-3xl font-bold tracking-tight text-navy">
            {formatINR(wallet.balanceP)}
          </p>
          <Pill tone="cnf" label="Active" />
        </div>
        <Freshness observed={observed('wallet balance', updatedAt)} now={now} className="mt-2 text-slate" />

        {/* Top-up Form */}
        <div className="mt-5 border-t border-divider pt-4">
          <p className="text-xs font-semibold text-navy">Quick Top-up (Simulated)</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {PRESET_AMOUNTS.map((preset) => (
              <Chip
                key={preset.label}
                selected={selectedTopup === preset.amountP}
                onClick={() => setSelectedTopup(preset.amountP)}
              >
                {preset.label}
              </Chip>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button variant="primary" onClick={handleTopup}>
              Top up {formatINR(selectedTopup)}
            </Button>
            <span className="text-xs text-slate">Instant simulated credit without banking OTP.</span>
          </div>
        </div>
      </section>

      {/* Transaction Ledger */}
      <section className="flex flex-col gap-4" aria-labelledby="ledger-heading">
        <h2 id="ledger-heading" className="text-lg font-semibold text-navy">
          Transaction History ({wallet.transactions.length})
        </h2>

        {wallet.transactions.length > 0 ? (
          <div className="flex flex-col gap-3">
            {wallet.transactions.map((tx) => {
              const isCredit = tx.kind === 'topup' || tx.kind === 'refund' || tx.kind === 'refund_credit' || tx.kind === 'cashback';
              const isUnknown = tx.state === 'UNKNOWN' || tx.state === 'PENDING' || tx.state === 'RECONCILING';

              return (
                <div
                  key={tx.id}
                  className="flex flex-col gap-2 rounded-xl border border-divider bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-canvas">
                        {iconForKind(tx.kind)}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-navy">{tx.description}</p>
                        <p className="font-mono text-xs text-slate">{tx.reference}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p
                        className={`text-sm font-bold ${
                          isCredit ? 'text-action' : 'text-navy'
                        }`}
                      >
                        {isCredit ? '+' : '-'}{formatINR(tx.amountP)}
                      </p>
                      <span className="text-xs text-slate">{tx.at.split('T')[0]}</span>
                    </div>
                  </div>

                  {isUnknown ? (
                    <div className="mt-2 flex items-center justify-between rounded-lg bg-[var(--bg-info)] p-3 text-xs">
                      <div>
                        <span className="font-bold text-navy">Unknown</span>
                        <p className="text-slate">Money may have moved — verifying with bank.</p>
                      </div>
                      <Button
                        variant="secondary"
                        disabled={reconcilingId === tx.id}
                        onClick={() => handleReconcile(tx)}
                      >
                        {reconcilingId === tx.id ? 'Checking...' : 'Check status'}
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-1 flex items-center justify-between border-t border-divider pt-2 text-xs">
                      <span className="text-slate">{tx.note ?? 'Settled via FastPay'}</span>
                      <Pill
                        tone={tx.state === 'SETTLED' ? 'cnf' : 'info'}
                        label={tx.state}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No wallet transactions yet"
            body="Top up your wallet for instant 1-tap checkout on bookings and tatkal tickets."
          />
        )}
      </section>
    </div>
  );
}
