/**
 * Yaatri — the state machine primitive.
 *
 * AGENTS.md: "UI may request a transition. UI may never assign a status string."
 * This module is the mechanism behind that rule. A status only ever changes by
 * passing through `next()`, and `next()` rejects any move the table does not allow.
 *
 * `reachableFrom` exists so invariants can be asserted rather than reviewed —
 * see the PAYMENT_UNKNOWN test in booking/machine.test.ts.
 */

export class InvalidTransition extends Error {
  constructor(
    readonly machine: string,
    readonly from: string,
    readonly event: string,
  ) {
    super(`[${machine}] cannot "${event}" from "${from}"`);
    this.name = 'InvalidTransition';
  }
}

/** `{ [state]: { [event]: nextState } }`. A state with no events is terminal. */
export type TransitionTable<S extends string, E extends string> = {
  readonly [From in S]: { readonly [Event in E]?: S };
};

export interface Machine<S extends string, E extends string> {
  readonly name: string;
  readonly initial: S;
  readonly states: readonly S[];
  /** Would this move be accepted? Use to enable/disable an affordance. */
  can(from: S, event: E): boolean;
  /** Perform the move, or throw `InvalidTransition`. The only way a status changes. */
  next(from: S, event: E): S;
  /** Every event accepted from this state, in table order. */
  eventsFrom(from: S): E[];
  isTerminal(state: S): boolean;
  /** Every state reachable from `from`, following any path. Excludes `from` unless it cycles back. */
  reachableFrom(from: S): ReadonlySet<S>;
}

export function defineMachine<S extends string, E extends string>(
  name: string,
  initial: S,
  table: TransitionTable<S, E>,
): Machine<S, E> {
  const states = Object.keys(table) as S[];

  // Catch a typo in the table at module load, not at 02:00 on Thursday.
  for (const from of states) {
    for (const [event, to] of Object.entries(table[from] as Record<string, string>)) {
      if (!states.includes(to as S)) {
        throw new Error(`[${name}] "${from}" --${event}--> "${to}" targets an undeclared state`);
      }
    }
  }

  const eventsFrom = (from: S): E[] => {
    const row = table[from];
    if (!row) throw new Error(`[${name}] unknown state "${from}"`);
    return Object.keys(row) as E[];
  };

  const can = (from: S, event: E): boolean => Boolean(table[from]?.[event]);

  const next = (from: S, event: E): S => {
    const to = table[from]?.[event];
    if (!to) throw new InvalidTransition(name, from, event);
    return to;
  };

  const reachableFrom = (from: S): ReadonlySet<S> => {
    const seen = new Set<S>();
    const queue: S[] = [from];
    while (queue.length > 0) {
      const current = queue.shift() as S;
      for (const event of eventsFrom(current)) {
        const to = next(current, event);
        if (!seen.has(to)) {
          seen.add(to);
          queue.push(to);
        }
      }
    }
    return seen;
  };

  return {
    name,
    initial,
    states,
    can,
    next,
    eventsFrom,
    isTerminal: (state: S) => eventsFrom(state).length === 0,
    reachableFrom,
  };
}
