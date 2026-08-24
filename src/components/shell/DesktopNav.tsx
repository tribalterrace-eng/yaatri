'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CircleUserRound } from 'lucide-react';

import { isNavItemActive, NAV_ITEMS } from './nav-items';

/**
 * Desktop/tablet top bar. Hidden below md, where BottomNav takes over.
 * Sticky so it stays reachable while scrolling long pages.
 */
export function DesktopNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 hidden h-16 items-center justify-between gap-6 bg-navy px-6 md:flex">
      <div className="flex items-center gap-8">
        <Link
          href="/home"
          className="rounded-lg text-xl font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
        >
          Yaatri
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-1">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = isNavItemActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] ${
                  active ? 'bg-white/10 text-white' : 'text-[#9DB2C9] hover:text-white'
                }`}
              >
                <Icon width={18} height={18} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-pressed="false"
          className="flex min-h-11 items-center gap-1.5 rounded-full border border-white/24 px-3 text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
        >
          <span>EN</span>
          <span aria-hidden="true" className="text-[#7E93AC]">
            ·
          </span>
          <span className="font-[family-name:var(--font-devanagari)] text-[#9DB2C9]">हिं</span>
        </button>
        <span
          aria-hidden="true"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white"
        >
          <CircleUserRound width={20} height={20} />
        </span>
      </div>
    </header>
  );
}
