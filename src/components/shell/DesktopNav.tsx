'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useT, useLocale } from '@/lib/use-t';

import { isNavItemActive, NAV_ITEMS } from './nav-items';

/**
 * Desktop/tablet top bar. Hidden below md, where BottomNav takes over.
 * Sticky so it stays reachable while scrolling long pages.
 */
export function DesktopNav() {
  const pathname = usePathname();
  const t = useT();
  const [locale, setLocale] = useLocale();

  return (
    <header className="sticky top-0 z-40 hidden h-16 bg-navy px-4 md:flex md:px-6">
      <div className="mx-auto flex w-full max-w-[var(--layout-max-width)] items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Link
            href="/home"
            className="flex min-h-11 items-center gap-2 rounded-lg text-lg font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
          >
            <Image
              src="/images/brand/yaatri-mark.svg"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="h-10 w-10 rounded-md bg-white object-contain p-1"
            />
            <span>Yaatri</span>
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-1">
            {NAV_ITEMS.map(({ href, key, Icon }) => {
              const active = isNavItemActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] ${
                    active ? 'bg-white/10 text-white ring-1 ring-inset ring-white/15' : 'text-white/70 hover:text-white'
                  }`}
                >
                  <Icon width={18} height={18} aria-hidden="true" />
                  {t(key)}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setLocale(locale === 'en' ? 'hi' : 'en')}
            aria-label={locale === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
            className="flex min-h-11 items-center gap-1.5 rounded-full border border-white/24 px-3 text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
          >
            <span className={locale === 'en' ? 'text-white' : 'text-white/55'}>EN</span>
            <span aria-hidden="true" className="text-white/55">
              ·
            </span>
            <span
              className={`font-[family-name:var(--font-devanagari)] ${locale === 'hi' ? 'text-white' : 'text-white/70'}`}
            >
              हिं
            </span>
          </button>
          <Link
            href="/account"
            aria-label="My Account"
            className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-xs font-bold transition-colors hover:border-white/60 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] ${
              pathname.startsWith('/account') ? 'border-white bg-white text-navy' : 'bg-white/10 text-white'
            }`}
          >
            <span className="font-bold tracking-wider">KB</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
