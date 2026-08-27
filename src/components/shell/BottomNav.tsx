'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useT } from '@/lib/use-t';
import { isNavItemActive, NAV_ITEMS } from './nav-items';

/**
 * Mobile primary navigation. Fixed to the bottom of the viewport, hidden at
 * md and above where DesktopNav takes over. Its height participates in the
 * shell safe-area contract, shared with Quick Help, sheets and page content.
 */
export function BottomNav() {
  const pathname = usePathname();
  const t = useT();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 grid min-h-[var(--shell-mobile-nav-height)] grid-cols-5 border-t border-divider bg-white px-1 pt-2 pb-[calc(10px+var(--shell-mobile-safe-inset))] md:hidden"
    >
      {NAV_ITEMS.map(({ href, key, Icon }) => {
        const active = isNavItemActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            prefetch={false}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] ${
              active ? 'bg-info text-white' : 'text-slate hover:text-navy'
            }`}
          >
            <Icon width={21} height={21} aria-hidden="true" />
            <span className="text-xs leading-none">{t(key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
