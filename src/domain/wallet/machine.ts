import { defineMachine, type Machine } from '../shared/machine';
import type { WalletTransactionState } from './types';

export type WalletEvent = 'process' | 'unknown' | 'reconcile' | 'settle' | 'reverse';

export const walletMachine: Machine<WalletTransactionState, WalletEvent> = defineMachine(
  'wallet',
  'PENDING',
  {
    PENDING: {
      process: 'SETTLED',
      unknown: 'UNKNOWN',
      settle: 'SETTLED',
      reverse: 'REVERSED',
    },
    UNKNOWN: {
      reconcile: 'RECONCILING',
    },
    RECONCILING: {
      settle: 'SETTLED',
      reverse: 'REVERSED',
    },
    SETTLED: {},
    REVERSED: {},
  },
);
