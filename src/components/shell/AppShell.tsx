import type { ReactNode } from 'react';

import { AssistantLauncher } from './AssistantLauncher';
import { BottomNav } from './BottomNav';
import { DesktopNav } from './DesktopNav';
import { Footer } from './Footer';

/**
 * The whole-app frame: skip link, desktop top bar, page content, footer,
 * mobile bottom bar and the assistant launcher. One instance wraps every
 * route from the root layout.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
      >
        Skip to content
      </a>
      <DesktopNav />
      <main id="main" className="flex-1 pb-20 md:pb-0">
        {children}
      </main>
      <Footer />
      <BottomNav />
      <AssistantLauncher />
    </div>
  );
}
