import type { SVGProps } from 'react';

export function PorterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M6 18h10"/>
  <path d="M8 18V9h6v9"/>
  <path d="M10 9V7h2v2"/>
  <circle cx="6" cy="19.5" r="1"/>
  <circle cx="16" cy="19.5" r="1"/>
  <path d="M17 8v8M17 8h2" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
