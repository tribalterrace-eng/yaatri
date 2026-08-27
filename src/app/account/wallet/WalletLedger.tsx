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
import { useShallow } from 'zustand/react/shallow';
import { useSessionStore } from '@/store/session';
import { useT } from '@/lib/use-t';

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
  const t = useT();
  const { session, wallet, setWallet } = useSessionStore(
    useShallow((state) => ({
      session: state.session,
      wallet: state.wallet,
      setWallet: state.setWallet,
    })),
  );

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
    description: t('wallet.localDemoLedgerCredit'),
      reference: refNum,
      at: now,
    note: t('wallet.localBalanceNote'),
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
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold leading-10 tracking-tight text-navy">
            {t('wallet.heading')}
          </h1>
          <p className="mt-1 text-sm text-slate">
            {t('wallet.description')}
          </p>
        </div>
        <Link
          href="/account"
          className="inline-flex min-h-11 items-center rounded-lg border border-divider bg-white px-4 text-xs font-semibold text-navy hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          {t('wallet.backToAccount')}
        </Link>
      </div>

      {/* Balance Card */}
      <section className="rounded-xl border border-divider bg-white p-6" aria-labelledby="balance-heading">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate">{t('wallet.localDemoBalance')}</span>
        <div className="mt-1 flex items-baseline gap-3">
          <p id="balance-heading" className="text-3xl font-bold tracking-tight text-navy">
            {formatINR(wallet.balanceP)}
          </p>
          <Pill tone="info" label={t('wallet.simulated')} />
        </div>
        <Freshness observed={observed('wallet balance', updatedAt)} now={now} className="mt-2 text-slate" />

        {/* Top-up Form */}
        <div className="mt-5 border-t border-divider pt-4">
          <p className="text-xs font-semibold text-navy">{t('wallet.adjustBalance')}</p>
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
              {t('wallet.addDemoCredit')} {formatINR(selectedTopup)}
            </Button>
            <span className="text-xs text-slate">{t('wallet.topupNote')}</span>
          </div>
        </div>
      </section>

      {/* Transaction Ledger */}
      <section className="flex flex-col gap-4" aria-labelledby="ledger-heading">
        <h2 id="ledger-heading" className="text-lg font-semibold text-navy">
          {t('wallet.ledgerRecords')} ({wallet.transactions.length})
        </h2>

        {wallet.transactions.length > 0 ? (
          <div className="flex flex-col gap-3">
            {wallet.transactions.map((tx) => {
              const isCredit = tx.kind === 'topup' || tx.kind === 'refund' || tx.kind === 'refund_credit' || tx.kind === 'cashback';
              const isUnknown = tx.state === 'UNKNOWN' || tx.state === 'PENDING' || tx.state === 'RECONCILING';

              return (
                <div
                  key={tx.id}
                  className="flex flex-col gap-2 rounded-xl border border-divider bg-white p-6"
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
                        <span className="font-bold text-navy">{t('wallet.unknown')}</span>
                        <p className="text-slate">{t('wallet.verifyingBank')}</p>
                      </div>
                      <Button
                        variant="secondary"
                        disabled={reconcilingId === tx.id}
                        onClick={() => handleReconcile(tx)}
                      >
                        {reconcilingId === tx.id ? t('wallet.checking') : t('wallet.checkStatus')}
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-1 flex items-center justify-between border-t border-divider pt-2 text-xs">
                      <span className="text-slate">{tx.note ?? 'Settled via FastPay'}</span>
                      <Pill
                        tone={tx.state === 'SETTLED' ? 'cnf' : 'info'}
                        label={tx.state === 'SETTLED' ? t('wallet.settled') : tx.state}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title={t('wallet.noTransactions')}
            body={t('wallet.noTransactionsBody')}
          />
        )}
      </section>
    </div>
  );
}
