import { defineMachine, type Machine } from '../shared/machine';
import type { TdrStatus } from './types';

export type TdrEvent = 'review' | 'approve' | 'reject' | 'refund';

export const tdrMachine: Machine<TdrStatus, TdrEvent> = defineMachine(
  'tdr',
  'SUBMITTED',
  {
    SUBMITTED: {
      review: 'UNDER_REVIEW',
    },
    UNDER_REVIEW: {
      approve: 'APPROVED',
      reject: 'REJECTED',
    },
    APPROVED: {
      refund: 'REFUNDED',
    },
    REJECTED: {},
    REFUNDED: {},
  },
);
