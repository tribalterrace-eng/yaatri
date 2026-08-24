'use client';

import type { CSSProperties } from 'react';

import { AssistantIcon } from '@/components/icons';

/**
 * Floating entry point for the assistant. Sits above BottomNav on mobile,
 * lower on desktop where there is no bottom bar to clear. No behavior yet —
 * the assistant sheet lands in a later task.
 */
export function AssistantLauncher() {
  return (
    <button
      type="button"
      aria-label="Ask Yaatri assistant"
      className="fixed right-4 bottom-24 z-40 flex min-h-11 items-center gap-2 rounded-full bg-navy px-4 py-2.5 text-white shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] md:bottom-8"
    >
      <AssistantIcon
        width={19}
        height={19}
        aria-hidden="true"
        style={{ '--icon-accent': '#F26A2E' } as CSSProperties}
      />
      <span className="text-sm font-medium">Ask</span>
    </button>
  );
}
