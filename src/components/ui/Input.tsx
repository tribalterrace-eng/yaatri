import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'id'> {
  id?: string;
  label?: string;
  required?: boolean;
  error?: string;
  leftIcon?: ReactNode;
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  id,
  label,
  required,
  error,
  leftIcon,
  className,
  ref,
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium text-ink">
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
          'flex h-12 items-center gap-2.5 rounded-lg border bg-white px-3.5',
          error
            ? 'border-error focus-within:border-error'
            : 'border-divider focus-within:border-action',
          'focus-within:border-2',
        ].join(' ')}
      >
        {leftIcon && (
          <span className="shrink-0 text-[#9BA1A8]" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-required={required || undefined}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className={[
            'h-full w-full min-w-0 border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-[#9BA1A8]',
            className ?? '',
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
