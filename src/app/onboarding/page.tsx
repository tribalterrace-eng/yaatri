'use client';

import { useState, useCallback, type ReactElement } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSessionStore } from '@/store/session';

/* ───────────────────────── Slide data ──────────────────────── */

interface OnboardingSlide {
  readonly image: string;
  readonly alt: string;
  readonly badge: string;
  readonly title: string;
  readonly description: string;
  readonly accent: string;
}

const SLIDES: readonly OnboardingSlide[] = [
  {
    image: '/images/scenic/vande_bharat_mountain_valley.jpg',
    alt: 'Vande Bharat Express crossing a mountain valley',
    badge: '🚆 All-in-One',
    title: 'Your entire journey,\none app',
    description:
      'Plan, book, track, eat, get help — everything from search to arrival in a single continuous experience.',
    accent: '#F26A2E',
  },
  {
    image: '/images/scenic/chenab_bridge_himalayas.jpg',
    alt: 'Chenab Bridge in the Himalayas',
    badge: '📍 Live Tracking',
    title: 'Real-time journey\ntracking',
    description:
      'Live train position, platform updates, delay alerts, and a station-by-station timeline — all honest, never fabricated.',
    accent: '#2F6BFF',
  },
  {
    image: '/images/scenic/vande_bharat_sunrise_river.jpg',
    alt: 'Vande Bharat Express at sunrise over a river',
    badge: '🍲 On Board',
    title: 'Food, services &\nhelp — on board',
    description:
      'Order meals delivered to your berth, request cleaning, medical help, or a porter — all contextual to your seat and station.',
    accent: '#16A34A',
  },
  {
    image: '/images/scenic/vande_bharat_gorge_portrait.jpg',
    alt: 'Vande Bharat Express through a gorge',
    badge: '🤖 AI Assistant',
    title: 'Ask anything in\nEnglish or Hindi',
    description:
      'Your AI assistant knows your PNR, berth, and journey context. Ask about delays, refunds, platform changes, or food options.',
    accent: '#7C3AED',
  },
];

/* ───────────────────────── Component ───────────────────────── */

export default function OnboardingPage(): ReactElement {
  const router = useRouter();
  const completeOnboarding = useSessionStore((s) => s.completeOnboarding);
  const [current, setCurrent] = useState(0);

  const isLast = current === SLIDES.length - 1;
  const slide = SLIDES[current];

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
    <div className="relative flex min-h-[100dvh] flex-col bg-navy">
      {/* Skip button */}
      <button
        type="button"
        onClick={finish}
        className="absolute right-4 top-4 z-20 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold text-white/80 backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:right-6 sm:top-6"
      >
        Skip
      </button>

      {/* Image area — top 55% */}
      <div className="relative flex-1 overflow-hidden">
        <Image
          src={slide.image}
          alt={slide.alt}
          fill
          sizes="100vw"
          className="object-cover transition-opacity duration-500"
          priority={current === 0}
        />
        {/* Gradient fade into content */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-navy" />
      </div>

      {/* Content area — bottom */}
      <div className="relative z-10 flex flex-col items-center gap-5 px-6 pb-10 pt-2 text-center sm:px-10 sm:pb-14">
        {/* Badge pill */}
        <span
          className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-white"
          style={{ backgroundColor: `${slide.accent}33`, color: slide.accent }}
        >
          {slide.badge}
        </span>

        {/* Title */}
        <h1 className="whitespace-pre-line text-[28px] font-bold leading-9 tracking-[-0.03em] text-white sm:text-[32px] sm:leading-10">
          {slide.title}
        </h1>

        {/* Description */}
        <p className="max-w-md text-sm leading-6 text-white/75 sm:text-base">
          {slide.description}
        </p>

        {/* Dot indicators */}
        <div className="flex items-center gap-2 pt-2" role="tablist" aria-label="Onboarding progress">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === current}
              aria-label={`Slide ${i + 1}`}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                i === current ? 'w-6 bg-orange' : 'w-2 bg-white/30'
              }`}
            />
          ))}
        </div>

        {/* CTA button */}
        <button
          type="button"
          onClick={next}
          className="mt-2 flex h-12 w-full max-w-sm items-center justify-center rounded-xl text-base font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:h-14 sm:text-lg"
          style={{ backgroundColor: isLast ? '#F26A2E' : '#2F6BFF' }}
        >
          {isLast ? 'Get Started →' : 'Next'}
        </button>
      </div>
    </div>
  );
}
