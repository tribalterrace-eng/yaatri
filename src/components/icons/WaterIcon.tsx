import type { SVGProps } from 'react';

export function WaterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M12 3s5 6 5 10a5 5 0 0 1-10 0c0-4 5-10 5-10z"/>
  <path d="M9.5 14.5c.5 1 1.3 1.5 2.5 1.5" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
