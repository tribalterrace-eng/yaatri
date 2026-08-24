'use client';

import { useEffect, useRef, type ReactElement } from 'react';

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
 *
 * A label is never allowed to break mid-word (`whitespace-nowrap`,
 * `hyphens-none` — a passenger reading "Onboar" over "d" cannot tell what
 * phase they are in, which is worse than the collision this replaced). Each
 * step instead gets a `min-w-[84px]` floor, sized to fit the widest word
 * across every current usage of this rail ("Passengers", ~71px at this
 * type) with room to spare. `flex-1` still shares out any width beyond that
 * floor evenly, so on a card wide enough for every step — every rail with 4
 * steps at 375px, and the 6-step journey rail from `md:` up — the dots
 * still spread edge to edge exactly as before. Only when the floor itself
 * doesn't fit (the 6-step journey rail below `md:`) does the row overflow
 * its own `<ol>`, which is `overflow-x-auto` for exactly that case — never
 * the page (`BUILD/NEXT_SESSION_PICKUP.md` §0, `tests/unit/a11y-responsive-
 * audit.test.tsx`; pattern matches `DateStrip.tsx`, the rail's own resident
 * horizontal-scroll component, not a new one invented here).
 *
 * Because all six items still share one `min-w-[84px]`/`flex-1` pair, they
 * stay equal-width in both regimes — filling or floor-and-scroll — which is
 * what keeps the connector math below valid (it positions each connector as
 * a percentage of its own step's width, on the assumption every step is the
 * same width).
 *
 * On mount, the current step is scrolled to the centre of the rail's own
 * scroll box via a direct `scrollLeft` assignment — never `scrollIntoView`,
 * which can walk up and move an ancestor's (or the page's) scroll position
 * too; `scrollLeft` only ever touches this element. The jump briefly forces
 * `scroll-behavior` inline rather than trusting `scrollTo()`'s own
 * `behavior: 'auto'` option to override the `scroll-smooth` class below
 * (which exists for later user-driven scrolling): per spec the per-call
 * option should win, but checked directly against this project's own
 * browser-preview tooling, `scrollTo({ behavior: 'auto' })` silently did
 * nothing while `scroll-behavior: smooth` was in effect, whereas forcing
 * the CSS property itself off first, then restoring it, reliably jumped.
 *
 * The jump runs twice: once synchronously on mount, and once more when
 * `document.fonts.ready` resolves. Measured directly: on a cold load the
 * first pass can land mid web-font swap, sized against the fallback
 * font's narrower metrics, and under-scroll (in one measured case, all the
 * way down to a no-op, leaving the current step entirely off-screen — the
 * exact failure this rework exists to prevent). Re-measuring once fonts
 * have actually rendered corrects that without polling or `rAF` (which the
 * project's own pickup notes call out as unreliable in the headless
 * preview used to review this).
 */
function HorizontalRail({ steps, className }: { steps: readonly RailStep[]; className?: string }) {
  const railRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    function centreCurrentStep(): void {
      if (!rail) return;
      const current = rail.querySelector('[aria-current="step"]');
      if (!(current instanceof HTMLElement)) return;

      // Deliberately not `current.offsetLeft`: that is relative to the
      // nearest *positioned* ancestor, which is not reliably this rail (an
      // outer positioned wrapper anywhere up the tree silently redefines
      // it). `getBoundingClientRect()` is always viewport-relative
      // regardless of ancestor positioning, so diffing the two rects gives
      // the current step's true offset inside the rail's own scrollable
      // content.
      const railRect = rail.getBoundingClientRect();
      const currentRect = current.getBoundingClientRect();
      const currentCenter = currentRect.left - railRect.left + rail.scrollLeft + currentRect.width / 2;
      const left = Math.max(0, currentCenter - rail.clientWidth / 2);

      const previousScrollBehavior = rail.style.scrollBehavior;
      rail.style.scrollBehavior = 'auto';
      rail.scrollLeft = left;
      rail.style.scrollBehavior = previousScrollBehavior;
    }

    centreCurrentStep();
    // `document.fonts` does not exist in jsdom, so this second pass is a
    // no-op there.
    if (typeof document !== 'undefined' && document.fonts?.ready?.then) {
      document.fonts.ready.then(centreCurrentStep);
    }
    // Mount only (deliberately `[]`, not `[steps]`) — this centres "you are
    // here" on first paint (plus the one post-font-load correction above).
    // Re-running on every `steps` update would fight a passenger who has
    // deliberately scrolled the rail to look elsewhere.
  }, []);

  return (
    <ol
      ref={railRef}
      className={cx(
        'flex w-full items-start overflow-x-auto overscroll-x-contain scroll-smooth',
        '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const next = steps[index + 1];
        return (
          <li
            key={step.key}
            aria-current={step.state === 'current' ? 'step' : undefined}
            className="relative flex min-w-[84px] flex-1 flex-col items-center gap-[7px]"
          >
            {!isLast && next ? (
              <span
                aria-hidden="true"
                className={cx('absolute top-[5px] left-1/2 h-0.5 w-full', connectorClasses(next.state))}
              />
            ) : null}
            <span className={cx('relative z-10 h-3 w-3 flex-shrink-0 rounded-full', dotClasses(step.state))} />
            <span className="flex w-full flex-col items-center gap-0.5 text-center">
              <span className={cx('whitespace-nowrap hyphens-none text-xs', labelClasses(step.state))}>
                {step.label}
              </span>
              {step.sublabel ? (
                <span className="whitespace-nowrap hyphens-none text-xs text-slate tabular-nums">
                  {step.sublabel}
                </span>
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
