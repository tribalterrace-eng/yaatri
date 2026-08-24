'use client';

import { useEffect, useState, type CSSProperties } from 'react';

import { AssistantSheet } from '@/components/assistant';
import { AssistantIcon } from '@/components/icons';

/**
 * Floating entry point for the assistant. Sits above BottomNav on mobile,
 * lower on desktop where there is no bottom bar to clear.
 *
 * A fixed-position control cannot know every page's layout, but every route
 * ends the same way — one primary action, then the footer (which carries
 * the independence disclaimer, compliance-critical and never modifiable by
 * this component), then the bottom nav. So rather than guess a bottom
 * offset that happens to clear both on every page and viewport, this
 * launcher watches the footer with a generous lead margin and makes itself
 * invisible and non-interactive whenever the footer — or whatever content
 * conventionally sits just above it, like a page's one filled primary
 * button — is about to be within reach. It reappears the moment the user
 * scrolls away. The sheet itself is unaffected: opening it locks page
 * scroll, so this can only matter while the sheet is closed.
 */
export function AssistantLauncher() {
  const [open, setOpen] = useState(false);
  const [nearFooter, setNearFooter] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const footer = document.querySelector('footer');
    if (!footer) return;

    const observer = new IntersectionObserver(([entry]) => setNearFooter(entry.isIntersecting), {
      // Extends the effective viewport 260px past its real bottom edge, so
      // this fires well before the footer is actually on screen — early
      // enough to also cover the primary action that conventionally sits
      // just above it.
      rootMargin: '0px 0px 260px 0px',
      threshold: 0,
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const hidden = nearFooter && !open;

  return (
    <>
      <button
        type="button"
        aria-label="Ask Yaatri assistant"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-hidden={hidden || undefined}
        tabIndex={hidden ? -1 : undefined}
        onClick={() => setOpen(true)}
        className={`fixed right-4 bottom-24 z-40 flex min-h-11 items-center gap-2 rounded-full bg-navy px-4 py-2.5 text-white shadow-md transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] md:bottom-8 ${
          hidden ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <AssistantIcon
          width={19}
          height={19}
          aria-hidden="true"
          style={{ '--icon-accent': '#F26A2E' } as CSSProperties}
        />
        <span className="text-sm font-medium">Ask</span>
      </button>
      <AssistantSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
