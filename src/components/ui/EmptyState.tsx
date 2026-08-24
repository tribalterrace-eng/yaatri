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
          <a
            href={action.href}
            onClick={action.onClick}
            className="inline-flex min-h-11 w-fit items-center text-[13px] font-medium text-action"
          >
            {action.label}
          </a>
        ) : (
          <button
            type="button"
            onClick={action.onClick}
            className="inline-flex min-h-11 w-fit items-center text-[13px] font-medium text-action"
          >
            {action.label}
          </button>
        ))}
    </div>
  );
}
