import type { ReactElement } from 'react';

import { cx } from './cx';

/**
 * RailProgress — THE signature primitive (BUILD/03_DESIGN.md §5, Main.dc.html
 * §05 "The rail").
 *
 * One component, one prop shape, five jobs: booking steps, payment
 * reconciliation, refund progress, service delivery, live route. It never
 * knows which of those it is being used for — it only knows steps and an
 * orientation. If a future screen needs something this shape cannot express,
 * the fix is to extend this component, never to fork a sixth "progress rail".
 */

export type RailStepState = 'done' | 'current' | 'todo';

export interface RailStep {
  readonly key: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly state: RailStepState;
}

export interface RailProgressProps {
  readonly steps: readonly RailStep[];
  readonly orientation: 'horizontal' | 'vertical';
  readonly className?: string;
}

// ─────────────────────────────────────────────────────────────
// Shared visual grammar (Main.dc.html §05 / Mobile-Recovery.dc.html)
//
// done:    filled dot bg-cnf,               connector bg-cnf
// current: white dot, 3px border-action,    connector INTO it is bg-action
// todo:    white dot, 2px border-divider,   connector bg-divider
//
// A connector between step[i] and step[i+1] takes its colour from
// step[i+1]'s state — that is what makes "connector INTO current is action"
// and "connector into a later done step is cnf" both true from one rule.
// ─────────────────────────────────────────────────────────────

function dotClasses(state: RailStepState): string {
  switch (state) {
    case 'done':
      return 'bg-cnf';
    case 'current':
      return 'border-[3px] border-action bg-white box-border';
    case 'todo':
      return 'border-2 border-divider bg-white box-border';
  }
}

function connectorClasses(intoState: RailStepState): string {
  switch (intoState) {
    case 'done':
      return 'bg-cnf';
    case 'current':
      return 'bg-action';
    case 'todo':
      return 'bg-divider';
  }
}

function labelClasses(state: RailStepState): string {
  switch (state) {
    case 'done':
      return 'text-cnf font-medium';
    case 'current':
      return 'text-action font-semibold';
    case 'todo':
      return 'text-slate';
  }
}

/**
 * `Train ━ Passengers ━ Review ━ Pay`. Dots in a row, labels below,
 * connectors centred through the dots so labels of any length never
 * disturb the line (Main.dc.html §05).
 */
function HorizontalRail({ steps, className }: { steps: readonly RailStep[]; className?: string }) {
  return (
    <ol className={cx('flex w-full items-start', className)}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const next = steps[index + 1];
        return (
          <li
            key={step.key}
            aria-current={step.state === 'current' ? 'step' : undefined}
            className="relative flex flex-1 flex-col items-center gap-[7px]"
          >
            {!isLast && next ? (
              <span
                aria-hidden="true"
                className={cx('absolute top-[5px] left-1/2 h-0.5 w-full', connectorClasses(next.state))}
              />
            ) : null}
            <span className={cx('relative z-10 h-3 w-3 flex-shrink-0 rounded-full', dotClasses(step.state))} />
            <span className="flex flex-col items-center gap-0.5 text-center">
              <span className={cx('text-xs', labelClasses(step.state))}>{step.label}</span>
              {step.sublabel ? (
                <span className="text-xs text-slate tabular-nums">{step.sublabel}</span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Dots in a column with a connecting line, content to the right — the
 * reconciliation-rail / route-rail layout (Mobile-Recovery.dc.html,
 * Mobile-Journey.dc.html).
 */
function VerticalRail({ steps, className }: { steps: readonly RailStep[]; className?: string }) {
  return (
    <ol className={cx('flex flex-col', className)}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const next = steps[index + 1];
        return (
          <li
            key={step.key}
            aria-current={step.state === 'current' ? 'step' : undefined}
            className="flex gap-3"
          >
            <span className="flex w-3.5 flex-shrink-0 flex-col items-center">
              <span className={cx('h-3 w-3 flex-shrink-0 rounded-full', dotClasses(step.state))} />
              {!isLast && next ? (
                <span className={cx('mt-0.5 w-0.5 min-h-[22px] flex-1', connectorClasses(next.state))} />
              ) : null}
            </span>
            <span className={cx('flex flex-col gap-0.5', !isLast && 'pb-3.5')}>
              <span className={cx('text-sm', labelClasses(step.state))}>{step.label}</span>
              {step.sublabel ? (
                <span className="text-xs text-slate tabular-nums">{step.sublabel}</span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function RailProgress({ steps, orientation, className }: RailProgressProps): ReactElement {
  return orientation === 'vertical' ? (
    <VerticalRail steps={steps} className={className} />
  ) : (
    <HorizontalRail steps={steps} className={className} />
  );
}
