'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { RotateCcw } from 'lucide-react';

import { BottomSheet, Button } from '@/components/ui';
import { useSessionStore } from '@/store/session';
import { useT, useLocale } from '@/lib/use-t';
import { isNavItemActive, NAV_ITEMS } from './nav-items';
import { JourneyRailStrip } from './JourneyRailStrip';

/**
 * Desktop/tablet top bar. Sticky so it stays reachable while scrolling.
 * Includes Rail Signal brand identity, bilingual switch, simulated badge,
 * passenger avatar, and persistent Journey Rail.
 */
export function DesktopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  const [locale, setLocale] = useLocale();
  const isHi = locale === 'hi';
  const startNoJourney = useSessionStore((state) => state.startNoJourney);
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-divider shadow-xs transition-all">
      <div className="mx-auto flex w-full min-w-0 max-w-[var(--layout-max-width)] items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-4 sm:py-3 md:px-6">
        <div className="flex min-w-0 items-center gap-4 lg:gap-8">
          <Link
            href="/home"
            prefetch={false}
            aria-label="Yaatri"
            className="group flex min-h-11 min-w-0 shrink items-center gap-2 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] sm:gap-3"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-canvas p-1.5 border border-divider shadow-2xs group-hover:border-navy/30 transition-colors">
              <Image
                src="/images/brand/yaatri-mark.svg"
                alt=""
                aria-hidden="true"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <span className="text-[18px] font-bold leading-none tracking-[-0.03em] text-navy">
                  Yaatri
                </span>
                <span className="hidden rounded-lg border border-divider bg-canvas px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate md:inline-flex">
                  {isHi ? 'सिम्युलेटेड' : 'Simulated'}
                </span>
              </div>
              <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.14em] text-slate sm:block">
                {isHi ? 'यात्रा नियंत्रण स्तर' : 'JOURNEY COMPANION'}
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-canvas/80 border border-divider/60">
            {NAV_ITEMS.map(({ href, key, Icon }) => {
              const active = isNavItemActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  prefetch={false}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] ${
                    active
                      ? 'bg-navy text-white shadow-xs'
                      : 'text-slate hover:text-navy hover:bg-white/80'
                  }`}
                >
                  <Icon width={15} height={15} aria-hidden="true" className={active ? 'text-white' : 'text-slate'} />
                  {t(key)}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Demo reset — always reachable so testing this prototype never
              requires reloading or clearing storage by hand. */}
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            aria-label={isHi ? 'डेमो रीसेट करें' : 'Reset demo'}
            className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-divider bg-white px-2 text-xs font-semibold text-navy hover:border-navy/40 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action sm:px-3"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{isHi ? 'रीसेट' : 'Reset demo'}</span>
          </button>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={() => setLocale(locale === 'en' ? 'hi' : 'en')}
            aria-label={locale === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
            className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-divider bg-white px-2 text-xs font-semibold text-navy hover:border-navy/40 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action sm:px-3"
          >
            <span className="text-[10px] text-slate">🌐</span>
            <span className="hidden min-[390px]:inline">{isHi ? 'English' : 'हिन्दी'}</span>
          </button>

          {/* 100% Simulated Badge */}
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-canvas px-3 py-1.5 text-[11px] font-semibold text-navy border border-divider/60">
            <span className="h-1.5 w-1.5 rounded-full bg-cnf animate-pulse" />
            {isHi ? '100% सिम्युलेटेड' : 'Simulated Mode'}
          </span>

          {/* Persona Avatar */}
          <Link
            href="/account"
            prefetch={false}
            aria-label="My Account"
            className="flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded-xl border border-divider bg-white p-1 hover:border-navy/30 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action lg:pr-3"
          >
            <div className="relative h-7 w-7 overflow-hidden rounded-lg border border-divider bg-canvas">
              <Image
                src="/images/persona/kirti_bhardwaj.png"
                alt="Kirti Bhardwaj"
                fill
                sizes="28px"
                className="object-cover"
              />
            </div>
            <span className="hidden lg:inline-block text-xs font-semibold text-navy">
              Kirti B.
            </span>
          </Link>
        </div>
      </div>

      {/* Persistent Waypoint Rail */}
      <JourneyRailStrip />

      <BottomSheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={isHi ? 'डेमो रीसेट करें?' : 'Reset the demo?'}
      >
        <div className="flex flex-col gap-4 pb-2">
          <p className="text-sm leading-5 text-slate">
            {isHi
              ? 'यह आपकी सिम्युलेटेड यात्रा, बुकिंग, सेवा अनुरोध, वॉलेट और लॉयल्टी को हटाकर ऐप को खाली शुरुआती स्थिति में ले जाएगा। इसे पूर्ववत नहीं किया जा सकता।'
              : 'This clears your simulated journey, bookings, service requests, wallet and loyalty balance, and returns the app to its empty starting state. This cannot be undone.'}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="primary"
              fullWidth
              onClick={() => {
                startNoJourney();
                setResetOpen(false);
                router.push('/home');
              }}
            >
              {isHi ? 'रीसेट करें और फिर से शुरू करें' : 'Reset and start over'}
            </Button>
            <Button variant="secondary" fullWidth onClick={() => setResetOpen(false)}>
              {isHi ? 'रद्द करें' : 'Cancel'}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </header>
  );
}
