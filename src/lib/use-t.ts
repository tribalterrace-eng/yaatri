'use client';

import { useSessionStore } from '@/store/session';
import { t, type Locale, type MessageKey } from '@/lib/i18n';

/**
 * Client-side translator bound to the persisted locale.
 *
 * `t` itself stays a plain function so server components and tests can call it
 * with an explicit locale; this hook only supplies the current one.
 */
export function useT(): (key: MessageKey) => string {
  const locale = useSessionStore((state) => state.locale);
  return (key) => t(locale, key);
}

export function useLocale(): [Locale, (locale: Locale) => void] {
  const locale = useSessionStore((state) => state.locale);
  const setLocale = useSessionStore((state) => state.setLocale);
  return [locale, setLocale];
}
