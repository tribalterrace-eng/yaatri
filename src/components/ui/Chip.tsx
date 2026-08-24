import type { ButtonHTMLAttributes, Ref } from 'react';

export type ChipTone = 'default' | 'accent';

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  tone?: ChipTone;
  /** Present => this chip participates in a toggle/selection group and renders aria-pressed. */
  selected?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

const base =
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] ' +
  'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ' +
  'focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

function toneClasses(tone: ChipTone, selected: boolean | undefined) {
  if (selected) {
    return 'bg-navy text-white font-medium';
  }
  if (tone === 'accent') {
    return 'bg-[#FFF1E9] text-[#C2410C] font-semibold';
  }
  return 'bg-white border border-divider text-[#3F4750]';
}

export function Chip({
  tone = 'default',
  selected,
  type,
  className,
  ...rest
}: ChipProps) {
  return (
    <button
      type={type ?? 'button'}
      aria-pressed={selected !== undefined ? selected : undefined}
      className={[base, toneClasses(tone, selected), className ?? ''].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
