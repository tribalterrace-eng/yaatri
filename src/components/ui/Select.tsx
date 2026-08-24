import { useId, type ReactNode, type Ref, type SelectHTMLAttributes } from 'react';

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'id'> {
  id?: string;
  label?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLSelectElement>;
}

function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#626A73"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9.5l6 6 6-6" />
    </svg>
  );
}

export function Select({
  id,
  label,
  required,
  error,
  children,
  className,
  ref,
  ...rest
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const errorId = `${selectId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-[13px] font-medium text-ink">
          {label}
          {required && (
            <span className="text-error" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      <div
        className={[
          'relative flex h-12 items-center rounded-lg border bg-white',
          error
            ? 'border-error focus-within:border-error'
            : 'border-divider focus-within:border-action',
          'focus-within:border-2',
        ].join(' ')}
      >
        <select
          ref={ref}
          id={selectId}
          required={required}
          aria-required={required || undefined}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className={[
            'h-full w-full appearance-none border-0 bg-transparent px-3.5 pr-10 text-[15px] text-ink outline-none',
            className ?? '',
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute right-3.5 flex items-center">
          <ChevronIcon />
        </span>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
