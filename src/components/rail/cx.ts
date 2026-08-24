/**
 * Tiny class-name joiner. No dependency install allowed for this task, so
 * we do not reach for `clsx`/`tailwind-merge` — this is all four rail
 * primitives need.
 */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
