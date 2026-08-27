import type { ReactNode } from 'react';

import { AssistantLauncher } from './AssistantLauncher';
import { BottomNav } from './BottomNav';
import { DesktopNav } from './DesktopNav';
import { DocumentLocaleSync } from './DocumentLocaleSync';
import { Footer } from './Footer';

/**
 * The whole-app frame: skip link, desktop top bar, page content, footer,
 * mobile bottom bar and the assistant launcher. One instance wraps every
 * route from the root layout.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <DocumentLocaleSync />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
      >
        Skip to content
      </a>
      <DesktopNav />
      <main id="main" className="min-w-0 flex-1 pb-[var(--shell-mobile-nav-height)] scroll-pb-[var(--shell-mobile-nav-height)] md:pb-0 md:scroll-pb-0">
        {children}
      </main>
      <AssistantLauncher />
      <Footer />
      <BottomNav />
    </div>
  );
}
