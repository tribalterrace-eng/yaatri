 'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { useT } from '@/lib/use-t';
import { useSessionStore } from '@/store/session';

export default function LandingPage() {
  const router = useRouter();
  const t = useT();
  const startNoJourney = useSessionStore((state) => state.startNoJourney);
  const hasSeenOnboarding = useSessionStore((state) => state.hasSeenOnboarding);

  useEffect(() => {
    if (!hasSeenOnboarding) {
      router.push('/onboarding');
    }
  }, [hasSeenOnboarding, router]);

  if (!hasSeenOnboarding) return null;

  function continueAsDemo() {
    startNoJourney();
    router.push('/home');
  }

  return (
    <div className="min-h-[calc(100vh-12rem)] bg-canvas px-4 py-6 sm:px-6 lg:py-10">
      <main className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-xl border border-divider bg-white lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="flex flex-col justify-between gap-10 p-6 sm:p-10 lg:p-12">
          <div className="flex items-center gap-3 text-navy">
            <Image
              src="/images/brand/yaatri-mark.svg"
              alt=""
              aria-hidden="true"
              width={56}
              height={56}
              className="h-14 w-14 object-contain"
            />
            <span className="text-xl font-bold tracking-[-0.02em]">Yaatri</span>
          </div>
          <div className="flex flex-col gap-5">
            <h1 className="max-w-md text-[32px] font-bold leading-10 tracking-[-0.03em] text-navy">
              {t('landing.title')}
            </h1>
            <p className="max-w-md text-base leading-6 text-slate">
              {t('landing.description')}
            </p>
            <Button variant="primary" fullWidth className="sm:w-fit" onClick={continueAsDemo}>
              {t('action.continueDemo')}
            </Button>
          </div>
          <div className="border-t border-divider pt-4 text-sm text-slate">
            <p className="font-semibold text-navy">{t('landing.localPrototypeTitle')}</p>
            <p className="mt-1">{t('landing.localPrototypeBody')}</p>
          </div>
        </div>
        <Image
          className="min-h-[280px] h-full w-full object-cover"
          src="/images/hero/rail-signal-journey-desktop.webp"
          alt="A passenger beside a modern train at a sunlit platform"
          width={1200}
          height={900}
          priority
        />
      </main>
    </div>
  );
}
