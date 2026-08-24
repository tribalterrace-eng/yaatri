import Link from 'next/link';
import { Button, buttonClasses } from './Button';

export interface EmptyStateAction {
  label: string;
  onClick?: () => void;
  href?: string;
}

export interface EmptyStateProps {
  title: string;
  body?: string;
  action?: EmptyStateAction;
  className?: string;
}

export function EmptyState({ title, body, action, className }: EmptyStateProps) {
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
      {action &&
        (action.href ? (
          <Link
            href={action.href}
            onClick={action.onClick}
            className={[buttonClasses('secondary', 'compact'), 'w-fit'].join(' ')}
          >
            {action.label}
          </Link>
        ) : (
          <div className="w-fit">
            <Button
              variant="secondary"
              size="compact"
              onClick={action.onClick}
              type="button"
            >
              {action.label}
            </Button>
          </div>
        ))}
    </div>
  );
}
