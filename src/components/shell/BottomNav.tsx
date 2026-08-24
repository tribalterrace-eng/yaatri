'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useT } from '@/lib/use-t';
import { isNavItemActive, NAV_ITEMS } from './nav-items';

/**
 * Mobile primary navigation. Fixed to the bottom of the viewport, hidden at
 * md and above where DesktopNav takes over. AppShell adds bottom padding to
 * `<main>` so this bar never covers content.
 */
export function BottomNav() {
  const pathname = usePathname();
  const t = useT();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-divider bg-white px-1 pt-2 pb-[calc(10px+env(safe-area-inset-bottom))] md:hidden"
    >
      {NAV_ITEMS.map(({ href, key, Icon }) => {
        const active = isNavItemActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] ${
              active ? 'font-semibold text-orange' : 'text-slate'
            }`}
          >
            <Icon width={21} height={21} aria-hidden="true" />
            <span className="text-[11px] leading-none">{t(key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
