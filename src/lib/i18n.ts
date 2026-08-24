import en from '@/i18n/en.json';
import hi from '@/i18n/hi.json';

export type Locale = 'en' | 'hi';
export type MessageKey = keyof typeof en;

const messages = { en, hi } as const;

export function t(locale: Locale, key: MessageKey): string {
  return messages[locale][key];
}
