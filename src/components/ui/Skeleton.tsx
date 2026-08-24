export type SkeletonVariant = 'text' | 'title' | 'card';

export interface SkeletonProps {
  variant?: SkeletonVariant;
  className?: string;
  /** Accessible label announced once, instead of the placeholder shape itself. */
  label?: string;
}

const variants: Record<SkeletonVariant, string> = {
  text: 'h-3 w-full rounded',
  title: 'h-5 w-2/3 rounded',
  card: 'h-32 w-full rounded-xl',
};

export function Skeleton({ variant = 'text', className, label = 'Loading' }: SkeletonProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={[
        'block animate-pulse motion-reduce:animate-none bg-[#EAE7DE]',
        variants[variant],
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
