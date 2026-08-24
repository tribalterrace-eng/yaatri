/**
 * Yaatri — wallet domain types (B6).
 *
 * All money is integer Paise. Never a float.
 * Invariant 1 and 4 apply: unknown bank states render unknown with meaning, never fake failure.
 */

import type { DemoId, IsoInstant, Paise } from '../shared/primitives';

export type WalletTransactionKind =
  | 'topup'
  | 'debit'
  | 'payment'
  | 'refund'
  | 'refund_credit'
  | 'cashback';

export type WalletTransactionState =
  | 'PENDING'
  | 'UNKNOWN'
  | 'RECONCILING'
  | 'SETTLED'
  | 'REVERSED';

export interface WalletTransaction {
  readonly id: DemoId<'wallet_tx'>;
  readonly idempotencyKey: string;
  readonly kind: WalletTransactionKind;
  readonly state: WalletTransactionState;
  readonly amountP: Paise;
  readonly description: string;
  readonly reference: string;
  readonly at: IsoInstant;
  readonly note?: string;
}

export interface WalletState {
  readonly balanceP: Paise;
  readonly isFrozen: boolean;
  readonly lastUpdated: IsoInstant | null;
  readonly transactions: readonly WalletTransaction[];
}

export const initialWalletState: WalletState = {
  balanceP: 0 as Paise,
  isFrozen: false,
  lastUpdated: null,
  transactions: [],
};
