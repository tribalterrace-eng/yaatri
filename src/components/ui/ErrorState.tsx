import { Button } from './Button';

export interface ErrorStateAltAction {
  label: string;
  onClick?: () => void;
  href?: string;
}

interface ErrorStateCommonProps {
  title: string;
  body?: string;
  /**
   * What survived the failure — rendered as "Your search and passengers are
   * saved." (BUILD/03_DESIGN.md §8: "an error state that only says
   * 'something went wrong' is an unfinished component"). Always required:
   * naming what is preserved is not optional, even when the list is empty
   * because nothing was worth preserving — pass [] to say so explicitly.
   */
  preserved: readonly string[];
  className?: string;
}

interface ErrorStateWithRetry extends ErrorStateCommonProps {
  onRetry: () => void;
  altAction?: ErrorStateAltAction;
}

interface ErrorStateWithAltAction extends ErrorStateCommonProps {
  onRetry?: undefined;
  altAction: ErrorStateAltAction;
}

/**
 * An error without a next action must be unrepresentable: this type only
 * accepts props that supply `onRetry`, `altAction`, or both. Omitting both is
 * a compile error, not a runtime concern.
 */
export type ErrorStateProps = ErrorStateWithRetry | ErrorStateWithAltAction;

export function ErrorState(props: ErrorStateProps) {
  const { title, body, preserved, className, onRetry, altAction } = props;

  return (
    <div
      className={[
        'flex flex-col gap-3 rounded-xl border border-divider bg-white p-[18px]',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <p className="text-[15px] font-semibold leading-[21px] text-navy">{title}</p>
      {body && <p className="text-[13px] leading-[19px] text-[#3F4750]">{body}</p>}
      {preserved.length > 0 && (
        <p className="text-[13px] leading-[19px] text-[#3F4750]">
          {preserved.length === 1
            ? `Your ${preserved[0]} is saved.`
            : `Your ${preserved.slice(0, -1).join(', ')} and ${preserved[preserved.length - 1]} are saved.`}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        {onRetry && (
          <Button variant="secondary" size="compact" onClick={onRetry}>
            Try again
          </Button>
        )}
        {altAction &&
          (altAction.href ? (
            <a
              href={altAction.href}
              onClick={altAction.onClick}
              className="inline-flex min-h-11 items-center text-[13px] font-medium text-action"
            >
              {altAction.label}
            </a>
          ) : (
            <button
              type="button"
              onClick={altAction.onClick}
              className="inline-flex min-h-11 items-center text-[13px] font-medium text-action"
            >
              {altAction.label}
            </button>
          ))}
      </div>
    </div>
  );
}
