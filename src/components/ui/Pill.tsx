import type { ReactNode } from 'react';

export type PillTone = 'cnf' | 'rac' | 'wl' | 'gnwl' | 'cancelled' | 'info';

export interface PillProps {
  tone: PillTone;
  label: ReactNode;
  className?: string;
}

/**
 * No status is ever distinguished by colour alone (BUILD/03_DESIGN.md §1, §8).
 * Every tone below carries its own DOT SHAPE, not just a different colour:
 *   cnf       — filled circle
 *   rac       — half-filled circle (the one place a gradient is allowed —
 *               it is a semantic marker, not decoration)
 *   wl        — open ring
 *   gnwl      — dashed open ring
 *   cancelled — a small cross, drawn as its own svg element
 *   info      — filled circle (no railway status meaning of its own)
 * `data-shape` is set for tests/tooling to assert on structure rather than colour.
 */
function Marker({ tone }: { tone: PillTone }) {
  switch (tone) {
    case 'cnf':
      return (
        <span
          data-shape="filled-circle"
          aria-hidden="true"
          className="inline-block h-[9px] w-[9px] shrink-0 rounded-full"
          style={{ background: 'var(--cnf)' }}
        />
      );
    case 'rac':
      return (
        <span
          data-shape="half-circle"
          aria-hidden="true"
          className="inline-block h-[9px] w-[9px] shrink-0 rounded-full border-[1.4px] box-border"
          style={{
            borderColor: 'var(--rac)',
            background: 'linear-gradient(90deg, var(--rac) 50%, #FFFFFF 50%)',
          }}
        />
      );
    case 'wl':
      return (
        <span
          data-shape="open-ring"
          aria-hidden="true"
          className="inline-block h-[9px] w-[9px] shrink-0 rounded-full border-2 box-border"
          style={{ borderColor: 'var(--wl)' }}
        />
      );
    case 'gnwl':
      return (
        <span
          data-shape="dashed-ring"
          aria-hidden="true"
          className="inline-block h-[9px] w-[9px] shrink-0 rounded-full border-2 border-dashed box-border"
          style={{ borderColor: 'var(--gnwl)' }}
        />
      );
    case 'cancelled':
      return (
        <svg
          data-shape="cross"
          aria-hidden="true"
          width="9"
          height="9"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--cancelled)"
          strokeWidth={3}
          strokeLinecap="round"
          className="shrink-0"
        >
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      );
    case 'info':
    default:
      return (
        <span
          data-shape="filled-circle"
          aria-hidden="true"
          className="inline-block h-[9px] w-[9px] shrink-0 rounded-full"
          style={{ background: 'var(--info)' }}
        />
      );
  }
}

// Pale surface + text pairs. cnf and info are copied exactly from
// design/Components.dc.html / design/Mobile-Journey.dc.html. The others have
// no pale-background example in the design files, so their surfaces are
// derived (rgba at low alpha) from the already-approved status hex in
// src/styles/tokens.css rather than inventing new hex values; their text
// colour is the exact hex already used for that status in the design files.
const surface: Record<PillTone, string> = {
  cnf: 'bg-[#ECFDF3] text-[#15803D]',
  rac: 'bg-[rgba(37,99,235,0.12)] text-[#2563EB]',
  wl: 'bg-[rgba(245,158,11,0.14)] text-[#B45309]',
  gnwl: 'bg-[rgba(100,116,139,0.14)] text-[#64748B]',
  cancelled: 'bg-[rgba(220,38,38,0.12)] text-[#DC2626]',
  info: 'bg-[#EAF1FF] text-[#1E3A8A]',
};

export function Pill({ tone, label, className }: PillProps) {
  return (
    <span
      data-tone={tone}
      className={[
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        surface[tone],
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Marker tone={tone} />
      {label}
    </span>
  );
}
