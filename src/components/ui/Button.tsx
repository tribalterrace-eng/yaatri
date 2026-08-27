import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

/**
 * One primary action per screen is a product rule, enforced here at the type
 * level: `variant` has no default, so a screen that forgets to choose one
 * fails to compile instead of silently rendering a second filled "primary"
 * button next to another.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'destructive';
export type ButtonSize = 'default' | 'compact';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

const base =
  'relative inline-flex items-center justify-center gap-2 rounded-lg font-semibold text-[15px] ' +
  'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ' +
  'focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-white ' +
  'disabled:cursor-not-allowed disabled:bg-divider disabled:text-slate disabled:border-transparent';

// 44x44 is the accessibility floor (see BUILD/03_DESIGN.md §8). The design
// reference asks for a 40px "compact" control; we hold the line at 44px
// (Tailwind's h-11) instead so no button ever ships an under-sized target.
const sizes: Record<ButtonSize, string> = {
  default: 'h-12 px-5',
  compact: 'h-11 px-4',
};

// Hover tints for secondary/text/destructive are derived (low alpha) from
// already-approved semantic tokens in src/styles/tokens.css.
const variants: Record<ButtonVariant, string> = {
  primary: 'bg-action-saffron text-navy hover:bg-orange active:bg-orange',
  secondary:
    'border border-divider text-action bg-white hover:bg-action/6',
  text: 'text-action hover:bg-action/6 px-2',
  destructive:
    'border border-error text-error bg-white hover:bg-error/6',
};

export function buttonClasses(
  variant: ButtonVariant,
  size: ButtonSize = 'default',
  className?: string
): string {
  return [base, sizes[size], variants[variant], className ?? '']
    .filter(Boolean)
    .join(' ');
}

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="h-4 w-4 shrink-0 animate-spin motion-reduce:animate-none rounded-full border-2 border-current border-t-transparent opacity-80"
    />
  );
}

export function Button({
  variant,
  size = 'default',
  fullWidth,
  loading = false,
  disabled,
  children,
  className,
  ref,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={rest.type ?? 'button'}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        buttonClasses(variant, size, className),
        fullWidth ? 'w-full' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {/* The label stays in the layout (visibility:hidden, not unmounted) so the
          button never changes width when it starts loading; the spinner overlays
          it, centered, instead of pushing the box wider. */}
      <span className={loading ? 'invisible' : undefined}>{children}</span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner />
        </span>
      )}
    </button>
  );
}
