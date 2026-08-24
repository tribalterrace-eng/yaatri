'use client';

import type { ReactElement } from 'react';

import type { Confidence } from '@/domain/shared/primitives';
import type { AvailabilityBand } from '@/domain/rail/types';

import { cx } from './cx';

/**
 * StatusExplained — the product's core sentence, as a component
 * (BUILD/02_SPEC.md §3 "Status grammar"):
 *
 *   code (what railway says) → meaning (what it means for you) → action
 *
 * Code always first, meaning always second, action always available. This
 * exact grammar repeats across comparison, charting, payment, cancellation,
 * refund and platform confidence — one component, one order, everywhere.
 */

export interface StatusExplainedProps {
  readonly band: AvailabilityBand;
  readonly meaning: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  readonly actionHref?: string;
  readonly confidence?: { readonly level: Confidence; readonly basis: string };
  readonly className?: string;
}

function kindLabel(kind: AvailabilityBand['kind']): string {
  switch (kind) {
    case 'AVAILABLE':
      return 'AVAILABLE';
    case 'RAC':
      return 'RAC';
    case 'WL':
      return 'WL';
    case 'GNWL':
      return 'GNWL';
    case 'NOT_AVAILABLE':
      return 'NOT AVAILABLE';
  }
}

function bandNumber(band: AvailabilityBand): number | null {
  switch (band.kind) {
    case 'AVAILABLE':
      return band.count;
    case 'RAC':
    case 'WL':
    case 'GNWL':
      return band.position;
    case 'NOT_AVAILABLE':
      return null;
  }
}

/** Never a percentage — three words only (AGENTS.md, BUILD/02_SPEC.md §3). */
function confidenceLabel(level: Confidence): string {
  switch (level) {
    case 'likely':
      return 'Likely to confirm';
    case 'uncertain':
      return 'Uncertain';
    case 'unlikely':
      return 'Unlikely';
  }
}

/** Code text colours — WL uses the darker amber from Main.dc.html §03, not the `--wl` marker tone. */
function codeColorClass(kind: AvailabilityBand['kind']): string {
  switch (kind) {
    case 'AVAILABLE':
      return 'text-cnf';
    case 'RAC':
      return 'text-rac';
    case 'WL':
      return 'text-[#B45309]';
    case 'GNWL':
      return 'text-gnwl';
    case 'NOT_AVAILABLE':
      return 'text-cancelled';
  }
}

function buildCodeText(band: AvailabilityBand, confidence?: { level: Confidence }): string {
  const number = bandNumber(band);
  const base = number === null ? kindLabel(band.kind) : `${kindLabel(band.kind)} ${number}`;
  return confidence ? `${base} · ${confidenceLabel(confidence.level)}` : base;
}

/**
 * Shape markers — same shapes as the design (Main.dc.html §03 "Status
 * grammar"). `data-marker` gives tests a stable, style-independent hook for
 * asserting the five kinds are structurally distinct, not just differently
 * coloured.
 */
function BandMarker({ kind }: { kind: AvailabilityBand['kind'] }): ReactElement {
  switch (kind) {
    case 'AVAILABLE':
      return <span data-marker={kind} aria-hidden="true" className="block h-3 w-3 rounded-full bg-cnf" />;
    case 'RAC':
      // Sanctioned gradient exception (BUILD/03_DESIGN.md): the RAC half-dot.
      return (
        <span
          data-marker={kind}
          aria-hidden="true"
          className="box-border block h-3 w-3 rounded-full border-[1.5px] border-rac"
          style={{ background: 'linear-gradient(90deg, var(--rac) 50%, #FFFFFF 50%)' }}
        />
      );
    case 'WL':
      return (
        <span
          data-marker={kind}
          aria-hidden="true"
          className="box-border block h-3 w-3 rounded-full border-2 border-wl bg-white"
        />
      );
    case 'GNWL':
      return (
        <span
          data-marker={kind}
          aria-hidden="true"
          className="box-border block h-3 w-3 rounded-full border-2 border-dashed border-gnwl bg-white"
        />
      );
    case 'NOT_AVAILABLE':
      return (
        <svg
          data-marker={kind}
          aria-hidden="true"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          className="text-cancelled"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
  }
}

export function StatusExplained({
  band,
  meaning,
  actionLabel,
  onAction,
  actionHref,
  confidence,
  className,
}: StatusExplainedProps): ReactElement {
  const code = buildCodeText(band, confidence);

  let action: ReactElement | null = null;
  if (actionLabel) {
    if (actionHref) {
      action = (
        <a href={actionHref} className="text-sm font-medium text-action">
          {actionLabel}
        </a>
      );
    } else if (onAction) {
      action = (
        <button type="button" onClick={onAction} className="text-left text-sm font-medium text-action">
          {actionLabel}
        </button>
      );
    } else {
      action = <span className="text-sm font-medium text-action">{actionLabel}</span>;
    }
  }

  return (
    <div className={cx('flex items-start gap-3.5', className)}>
      <span className="mt-1.5 flex-shrink-0">
        <BandMarker kind={band.kind} />
      </span>
      <div className="flex flex-col gap-1">
        <div className={cx('text-base font-semibold', codeColorClass(band.kind))}>{code}</div>
        <div className="text-[15px] text-[#3F4750]">{meaning}</div>
        {confidence ? (
          <>
            <div className="text-sm text-slate">{confidence.basis}</div>
            <div className="text-xs text-slate">Not a guarantee. Simulated.</div>
          </>
        ) : null}
        {action}
      </div>
    </div>
  );
}
