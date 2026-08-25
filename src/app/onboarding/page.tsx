'use client';

import { useState, useCallback, type ComponentType, type ReactElement, type SVGProps } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSessionStore } from '@/store/session';
import { AssistantIcon, FoodIcon, StationIcon, TrainIcon } from '@/components/icons';
import { useT } from '@/lib/use-t';

/* ───────────────────────── Slide data ──────────────────────── */

interface OnboardingSlide {
  readonly image: string;
  readonly alt: string;
  readonly icon: ComponentType<SVGProps<SVGSVGElement>>;
  readonly badge: string;
  readonly badgeClassName: string;
  readonly title: string;
  readonly description: string;
}

function onboardingSlides(t: (key: Parameters<ReturnType<typeof useT>>[0]) => string): readonly OnboardingSlide[] {
  return [
  {
    image: '/images/scenic/vande_bharat_mountain_valley.jpg',
    alt: t('onboarding.slide1Alt'),
    icon: TrainIcon,
    badge: t('onboarding.slide1Badge'),
    badgeClassName: 'bg-orange/15 text-orange',
    title: t('onboarding.slide1Title'),
    description: t('onboarding.slide1Body'),
  },
  {
    image: '/images/scenic/chenab_bridge_himalayas.jpg',
    alt: t('onboarding.slide2Alt'),
    icon: StationIcon,
    badge: t('onboarding.slide2Badge'),
    badgeClassName: 'bg-action/15 text-action',
    title: t('onboarding.slide2Title'),
    description: t('onboarding.slide2Body'),
  },
  {
    image: '/images/scenic/vande_bharat_sunrise_river.jpg',
    alt: t('onboarding.slide3Alt'),
    icon: FoodIcon,
    badge: t('onboarding.slide3Badge'),
    badgeClassName: 'bg-orange/15 text-orange',
    title: t('onboarding.slide3Title'),
    description: t('onboarding.slide3Body'),
  },
  {
    image: '/images/scenic/vande_bharat_gorge_portrait.jpg',
    alt: t('onboarding.slide4Alt'),
    icon: AssistantIcon,
    badge: t('onboarding.slide4Badge'),
    badgeClassName: 'bg-action/15 text-action',
    title: t('onboarding.slide4Title'),
    description: t('onboarding.slide4Body'),
  },
  ];
}

/* ───────────────────────── Component ───────────────────────── */

export default function OnboardingPage(): ReactElement {
  const t = useT();
  const router = useRouter();
  const completeOnboarding = useSessionStore((s) => s.completeOnboarding);
  const [current, setCurrent] = useState(0);

  const slides = onboardingSlides(t);
  const isLast = current === slides.length - 1;
  const slide = slides[current];

  const finish = useCallback(() => {
    completeOnboarding();
    router.push('/');
  }, [completeOnboarding, router]);

  const next = useCallback(() => {
    if (isLast) {
      finish();
    } else {
      setCurrent((i) => i + 1);
    }
  }, [isLast, finish]);

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-canvas md:grid md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      {/* Skip button */}
      <button
        type="button"
        onClick={finish}
        className="absolute right-4 top-4 z-20 inline-flex min-h-11 items-center rounded-lg border border-divider bg-white px-4 text-xs font-semibold text-navy transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:right-6 sm:top-6"
      >
        {t('onboarding.skip')}
      </button>

      <div className="relative min-h-[38vh] overflow-hidden md:min-h-0">
        <Image
          src={slide.image}
          alt={slide.alt}
          fill
          sizes="100vw"
          className="object-cover motion-safe:transition-opacity motion-safe:duration-300 motion-reduce:transition-none"
          priority={current === 0}
        />
      </div>

      <div className="relative z-10 flex flex-col items-start justify-center gap-5 bg-white px-6 py-10 text-left sm:px-10 md:px-12">
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${slide.badgeClassName}`}
        >
          <slide.icon className="h-3.5 w-3.5" aria-hidden="true" />
          {slide.badge}
        </span>

        {/* Title */}
        <h1 className="whitespace-pre-line text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy sm:text-[32px] sm:leading-10">
          {slide.title}
        </h1>

        {/* Description */}
        <p className="max-w-md text-sm leading-6 text-slate sm:text-base">
          {slide.description}
        </p>

        {/* Dot indicators */}
        <div className="flex items-center gap-1 pt-2" role="tablist" aria-label={t('onboarding.progress')}>
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === current}
              aria-label={t('onboarding.slideLabel').replace('{number}', String(i + 1))}
              onClick={() => setCurrent(i)}
              className="flex h-11 w-11 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <span className={`h-2 rounded-full transition-all duration-200 motion-reduce:transition-none ${
                i === current ? 'w-6 bg-action' : 'w-2 bg-divider'
              }`}
              />
            </button>
          ))}
        </div>

        {/* CTA button */}
        <button
          type="button"
          onClick={next}
          className="mt-2 flex min-h-12 w-full max-w-sm items-center justify-center rounded-lg bg-action px-5 text-base font-semibold text-navy transition-colors hover:bg-action/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:min-h-14 sm:text-lg"
        >
          {isLast ? t('onboarding.getStarted') : t('onboarding.next')}
        </button>
      </div>
    </div>
  );
}
