import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { WalletLedger } from '@/app/account/wallet/WalletLedger';
import { walletMachine } from '@/domain/wallet/machine';
import type { WalletTransaction } from '@/domain/wallet/types';
import type { DemoId, IsoInstant, Paise } from '@/domain/shared/primitives';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature B6 — FastPay Wallet', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      wallet: {
        balanceP: 250000 as Paise,
        isFrozen: false,
        lastUpdated: null,
        transactions: [
          {
            id: 'demo_tx_1' as DemoId<'wallet_tx'>,
            idempotencyKey: 'tx_init_1',
            kind: 'topup',
            state: 'SETTLED',
            amountP: 250000 as Paise,
            description: 'FastPay Instant UPI Top-up',
            reference: 'UPI/20260824/889214',
            at: '2026-08-24T12:00:00+05:30' as IsoInstant,
          },
        ],
      },
    });
  });

  it('renders rupee balance and initial settled transaction', () => {
    render(<WalletLedger />);

    expect(screen.getByRole('heading', { name: /wallet ledger/i })).toBeInTheDocument();
    expect(screen.getByText('₹2,500')).toBeInTheDocument();
    expect(screen.getByText('FastPay Instant UPI Top-up')).toBeInTheDocument();
    expect(screen.getByText('UPI/20260824/889214')).toBeInTheDocument();
  });

  it('handles simulated top-up with idempotency', () => {
    render(<WalletLedger />);

    const topupBtn = screen.getByRole('button', { name: /add demo credit ₹500/i });
    fireEvent.click(topupBtn);

    const store = useSessionStore.getState();
    expect(store.wallet.balanceP).toBe(300000);
    expect(store.wallet.transactions).toHaveLength(2);

    // Duplicate click in same minute is ignored by idempotency key
    fireEvent.click(topupBtn);
    expect(useSessionStore.getState().wallet.transactions).toHaveLength(2);
  });

  it('state machine invariant: UNKNOWN state only resolves to RECONCILING, SETTLED, or REVERSED — never FAILED', () => {
    const reachable = Array.from(walletMachine.reachableFrom('UNKNOWN'));
    expect(reachable).toContain('RECONCILING');
    expect(reachable).toContain('SETTLED');
    expect(reachable).toContain('REVERSED');
    expect(reachable).not.toContain('FAILED');
  });

  it('renders unknown state with honest label and check status action', () => {
    const unknownTx: WalletTransaction = {
      id: 'demo_tx_unknown' as DemoId<'wallet_tx'>,
      idempotencyKey: 'tx_un_01',
      kind: 'debit',
      state: 'UNKNOWN',
      amountP: 185000 as Paise,
      description: '12951 Fare Debit',
      reference: 'TXN/UN/991',
      at: '2026-08-24T13:00:00+05:30' as IsoInstant,
    };

    useSessionStore.setState({
      wallet: {
        balanceP: 250000 as Paise,
        isFrozen: false,
        lastUpdated: null,
        transactions: [unknownTx],
      },
    });

    render(<WalletLedger />);

    expect(screen.getByText('Unknown')).toBeInTheDocument();
    expect(screen.queryByText(/failed/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /check status/i })).toBeInTheDocument();
  });
});
