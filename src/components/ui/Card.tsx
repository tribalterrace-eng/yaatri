import type { ComponentPropsWithoutRef } from 'react';

export type CardPadding = 'compact' | 'default';
export type CardTone = 'white' | 'canvas' | 'navy';

export interface CardProps extends ComponentPropsWithoutRef<'section'> {
  readonly padding?: CardPadding;
  readonly tone?: CardTone;
}

const PADDING: Record<CardPadding, string> = {
  compact: 'p-2',
  default: 'p-5',
};

const TONE: Record<CardTone, string> = {
  white: 'bg-white text-ink',
  canvas: 'bg-canvas text-ink',
  navy: 'bg-navy text-white',
};

/**
 * The one card shell every section should use. Before this existed, each
 * page hand-rolled its own `rounded-xl border border-divider bg-white p-*`,
 * and the padding drifted (p-2, p-4, p-5, with no reason for the difference)
 * section to section on the same page. Callers still author their own
 * heading markup inside — this only owns the shell.
 */
export function Card({ padding = 'default', tone = 'white', className, children, ...rest }: CardProps) {
  return (
    <section
      className={['rounded-xl border border-divider', TONE[tone], PADDING[padding], className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </section>
  );
}
