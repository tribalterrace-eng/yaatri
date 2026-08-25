'use client';

import { useEffect } from 'react';
import { useSessionStore } from '@/store/session';

export function SimpleModeToggle() {
  const simpleMode = useSessionStore((state) => state.simpleMode);
  const setSimpleMode = useSessionStore((state) => state.setSimpleMode);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (simpleMode) {
        document.documentElement.setAttribute('data-simple-mode', 'true');
      } else {
        document.documentElement.removeAttribute('data-simple-mode');
      }
    }
  }, [simpleMode]);

  return (
    <div className="flex items-center justify-between rounded-lg border border-divider bg-white p-3 text-xs">
      <div>
        <span className="font-semibold text-navy">Simple Mode</span>
        <p className="text-slate">Larger touch targets and high-contrast text for easier reading</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={simpleMode}
        onClick={() => setSimpleMode(!simpleMode)}
        className={`relative inline-flex min-h-11 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent py-2 -my-2 transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
          simpleMode ? 'bg-navy' : 'bg-divider'
        }`}
      >
        <span className="sr-only">Toggle Simple Mode</span>
        <span
          aria-hidden="true"
          className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white ring-1 ring-inset ring-divider transition duration-200 ease-in-out ${
            simpleMode ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
