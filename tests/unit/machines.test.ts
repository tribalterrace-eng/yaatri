import { describe, expect, it } from 'vitest';

import { bookingMachine } from '@/domain/booking/machine';
import { isFinished, isLive, isServiceable, journeyMachine } from '@/domain/journey/machine';
import {
  cancellationMachine,
  chartMachine,
  isRefundOpen,
  needsAutomaticRefund,
  refundMachine,
  shouldOfferPlanB,
} from '@/domain/resolve/machine';
import { isServiceOpen, isUrgent, serviceMachine } from '@/domain/services/machine';
import { InvalidTransition, defineMachine, type Machine } from '@/domain/shared/machine';

/**
 * Widened to `Machine<string, string>` so the six machines can be exercised as
 * one list. Their own suites keep the narrow types; these are structural checks
 * that should hold for any machine we add later.
 */
const allMachines: readonly Machine<string, string>[] = [
  bookingMachine,
  journeyMachine,
  cancellationMachine,
  refundMachine,
  chartMachine,
  serviceMachine,
];

describe('every machine', () => {
  it.each(allMachines.map((m) => [m.name, m] as const))(
    '%s declares its initial state',
    (_name, machine) => {
      expect(machine.states).toContain(machine.initial);
    },
  );

  it.each(allMachines.map((m) => [m.name, m] as const))(
    '%s has at least one terminal state, so nothing loops forever',
    (_name, machine) => {
      expect(machine.states.some((s) => machine.isTerminal(s))).toBe(true);
    },
  );

  it.each(allMachines.map((m) => [m.name, m] as const))(
    '%s throws InvalidTransition rather than returning undefined',
    (_name, machine) => {
      const terminal = machine.states.find((s) => machine.isTerminal(s));
      if (!terminal) throw new Error(`${machine.name} has no terminal state`);
      expect(() => machine.next(terminal, '__nonsense__')).toThrow(InvalidTransition);
    },
  );
});

describe('defineMachine', () => {
  it('rejects a table pointing at an undeclared state', () => {
    expect(() =>
      // @ts-expect-error — 'TYPO' is intentionally not a declared state.
      defineMachine<'A' | 'B', 'go'>('broken', 'A', { A: { go: 'TYPO' }, B: {} }),
    ).toThrow(/targets an undeclared state/);
  });
});

describe('journey machine', () => {
  it('runs the full arc', () => {
    let phase = journeyMachine.initial;
    for (const event of ['prepare', 'reachStation', 'board', 'approach', 'complete'] as const) {
      phase = journeyMachine.next(phase, event);
    }
    expect(phase).toBe('COMPLETED');
  });

  it('allows cancellation up to the platform, but not once onboard', () => {
    expect(journeyMachine.can('UPCOMING', 'cancel')).toBe(true);
    expect(journeyMachine.can('PREPARING', 'cancel')).toBe(true);
    expect(journeyMachine.can('AT_STATION', 'cancel')).toBe(true);
    expect(journeyMachine.can('ONBOARD', 'cancel')).toBe(false);
    expect(journeyMachine.can('ARRIVING', 'cancel')).toBe(false);
  });

  it('cannot skip straight from upcoming to onboard', () => {
    expect(() => journeyMachine.next('UPCOMING', 'board')).toThrow(InvalidTransition);
  });

  it('offers onboard services only where the passenger can actually receive them', () => {
    expect(isServiceable('AT_STATION')).toBe(true);
    expect(isServiceable('ONBOARD')).toBe(true);
    expect(isServiceable('UPCOMING')).toBe(false);
    expect(isServiceable('COMPLETED')).toBe(false);
  });

  it('shows live data only while the train is running', () => {
    expect(isLive('ONBOARD')).toBe(true);
    expect(isLive('ARRIVING')).toBe(true);
    expect(isLive('UPCOMING')).toBe(false);
    expect(isLive('COMPLETED')).toBe(false);
    expect(isLive('CANCELLED')).toBe(false);
  });

  it('treats both endings as finished', () => {
    expect(isFinished('COMPLETED')).toBe(true);
    expect(isFinished('CANCELLED')).toBe(true);
    expect(isFinished('ONBOARD')).toBe(false);
  });
});

describe('cancellation machine', () => {
  it('supports a full cancellation', () => {
    const requested = cancellationMachine.next('NONE', 'requestFull');
    expect(cancellationMachine.next(requested, 'confirmFull')).toBe('CANCELLED');
  });

  it('supports a partial cancellation that reissues a ticket', () => {
    const requested = cancellationMachine.next('NONE', 'requestPartial');
    const partial = cancellationMachine.next(requested, 'confirmPartial');
    expect(partial).toBe('PARTIALLY_CANCELLED');
    expect(cancellationMachine.next(partial, 'issueModifiedTicket')).toBe('MODIFIED_TICKET');
  });

  it('lets a passenger back out before confirming', () => {
    expect(cancellationMachine.next('CANCEL_REQUESTED', 'abandon')).toBe('NONE');
  });

  it('cannot un-cancel a cancelled ticket', () => {
    expect(cancellationMachine.isTerminal('CANCELLED')).toBe(true);
    expect(() => cancellationMachine.next('CANCELLED', 'abandon')).toThrow(InvalidTransition);
  });
});

describe('refund machine', () => {
  it('walks requested to refunded', () => {
    let state = refundMachine.initial;
    for (const event of ['request', 'approve', 'sendToBank', 'settle'] as const) {
      state = refundMachine.next(state, event);
    }
    expect(state).toBe('REFUNDED');
  });

  it('cannot settle before the bank has it', () => {
    expect(() => refundMachine.next('REFUND_REQUESTED', 'settle')).toThrow(InvalidTransition);
  });

  it('counts a refund as open until the money is actually back', () => {
    expect(isRefundOpen('REFUND_REQUESTED')).toBe(true);
    expect(isRefundOpen('BANK_PROCESSING')).toBe(true);
    expect(isRefundOpen('REFUNDED')).toBe(false);
    expect(isRefundOpen('NONE')).toBe(false);
  });
});

describe('chart machine', () => {
  it('produces all three outcomes', () => {
    const preparing = chartMachine.next('CHART_PENDING', 'beginPreparation');
    expect(chartMachine.next(preparing, 'confirm')).toBe('CHART_CONFIRMED');
    expect(chartMachine.next(preparing, 'moveToRac')).toBe('CHART_RAC');
    expect(chartMachine.next(preparing, 'remainWaitlisted')).toBe('CHART_WAITLISTED');
  });

  it('cannot decide an outcome before the chart is preparing', () => {
    expect(() => chartMachine.next('CHART_PENDING', 'confirm')).toThrow(InvalidTransition);
  });

  it('auto-refunds only a ticket that never confirmed', () => {
    expect(needsAutomaticRefund('CHART_WAITLISTED')).toBe(true);
    expect(needsAutomaticRefund('CHART_RAC')).toBe(false);
    expect(needsAutomaticRefund('CHART_CONFIRMED')).toBe(false);
  });

  it('offers Plan B before the outcome is known, while it is still useful', () => {
    expect(shouldOfferPlanB('CHART_PENDING')).toBe(true);
    expect(shouldOfferPlanB('CHART_PREPARING')).toBe(true);
    expect(shouldOfferPlanB('CHART_WAITLISTED')).toBe(true);
    expect(shouldOfferPlanB('CHART_CONFIRMED')).toBe(false);
  });
});

describe('service machine', () => {
  it('runs a request to completion', () => {
    let state = serviceMachine.initial;
    for (const event of ['assign', 'begin', 'complete'] as const) {
      state = serviceMachine.next(state, event);
    }
    expect(state).toBe('COMPLETED');
  });

  it('lets a passenger cancel before staff start, but not after', () => {
    expect(serviceMachine.can('REQUESTED', 'cancel')).toBe(true);
    expect(serviceMachine.can('ASSIGNED', 'cancel')).toBe(true);
    expect(serviceMachine.can('IN_PROGRESS', 'cancel')).toBe(false);
  });

  it('cannot complete a request nobody has started', () => {
    expect(() => serviceMachine.next('REQUESTED', 'complete')).toThrow(InvalidTransition);
  });

  it('marks medical and security as urgent, and nothing else', () => {
    expect(isUrgent('medical')).toBe(true);
    expect(isUrgent('security')).toBe(true);
    expect(isUrgent('food')).toBe(false);
    expect(isUrgent('linen')).toBe(false);
    expect(isUrgent('elderly-assistance')).toBe(false);
  });

  it('counts a request as open until it is done or cancelled', () => {
    expect(isServiceOpen('REQUESTED')).toBe(true);
    expect(isServiceOpen('IN_PROGRESS')).toBe(true);
    expect(isServiceOpen('COMPLETED')).toBe(false);
    expect(isServiceOpen('CANCELLED')).toBe(false);
  });
});
