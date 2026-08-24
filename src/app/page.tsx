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
    <div className="min-h-[calc(100vh-12rem)] bg-canvas px-4 py-8 sm:px-6">
      <main className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-xl border border-divider bg-white md:grid-cols-2">
        <div className="flex flex-col justify-between gap-10 p-6 sm:p-10">
          <div className="flex items-center gap-3 text-navy">
            <Image
              src="/images/brand/bhartiya-rail-mark.png"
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
          <div className="rounded-lg border border-divider bg-canvas p-4 text-sm text-slate">
            <p className="font-semibold text-navy">{t('landing.demoCredentials')}</p>
            <p className="mt-1 tabular-nums">demo@yaatri.example / yaatri-demo</p>
          </div>
        </div>
        <Image
          className="min-h-[280px] h-full w-full object-cover"
          src="/images/station_platform_hero.png"
          alt="Passengers waiting at an Indian railway station"
          width={1200}
          height={900}
          priority
        />
      </main>
    </div>
  );
}
