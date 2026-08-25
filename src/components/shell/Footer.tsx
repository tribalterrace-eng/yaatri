'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useT } from '@/lib/use-t';
import { SimpleModeToggle } from './SimpleModeToggle';

/**
 * Independence disclaimer, present on every page per AGENTS.md. Mobile bottom
 * padding keeps it visible above the fixed BottomNav.
 * Includes a 3-tap gesture on the footer logo to open /__demo (D1-9).
 */
export function Footer() {
  const t = useT();
  const router = useRouter();
  const [tapCount, setTapCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleLogoTap = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    const nextCount = tapCount + 1;
    if (nextCount >= 3) {
      setTapCount(0);
      router.push('/__demo');
    } else {
      setTapCount(nextCount);
      timerRef.current = setTimeout(() => {
        setTapCount(0);
      }, 1500);
    }
  };

  return (
    <footer className="border-t border-divider bg-canvas px-4 pt-4 pb-[var(--shell-mobile-nav-height)] text-xs text-slate md:py-4">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 text-center leading-relaxed">
        <button
          type="button"
          onClick={handleLogoTap}
          className="flex min-h-11 items-center gap-1.5 rounded py-3 px-1 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
          aria-label="Yaatri demo controls"
        >
          <Image
            src="/images/brand/yaatri-mark.svg"
            alt=""
            aria-hidden="true"
            width={24}
            height={24}
            className="h-6 w-6 object-contain"
          />
          <span className="text-xs font-semibold tracking-wide text-navy">Yaatri</span>
        </button>
        <div className="w-full max-w-md my-2">
          <SimpleModeToggle />
        </div>
        <p>{t('footer.disclaimer')}</p>
        <Link
          href="/trust"
          className="inline-flex min-h-11 items-center rounded px-1 font-medium text-action underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
        >
          {t('footer.trustLink')}
        </Link>
      </div>
    </footer>
  );
}
