import type { SVGProps } from 'react';

export function ElderlyAssistanceIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <circle cx="10" cy="5" r="2"/>
  <path d="M10 7v6l-2 6M10 12l4 2"/>
  <path d="M15 10v10M15 10h2"/>
  <path d="M14 20h3" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
