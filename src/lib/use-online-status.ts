'use client';

import { useSyncExternalStore } from 'react';

/**
 * Browser connectivity signal. Reads the initial value after hydration so
 * an offline reload can restore a saved copy, then follows connectivity events.
 */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener('online', notify);
      window.addEventListener('offline', notify);
      return () => {
        window.removeEventListener('online', notify);
        window.removeEventListener('offline', notify);
      };
    },
    () => navigator.onLine,
    () => true,
  );
}
