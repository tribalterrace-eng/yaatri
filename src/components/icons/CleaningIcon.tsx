import type { SVGProps } from 'react';

export function CleaningIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M4 18h8"/>
  <path d="M7 18l2-8h4l2 8"/>
  <path d="M12 10V7"/>
  <path d="M15 6l1-2M17 8l2-1M14 4l-.5-2" stroke="var(--icon-accent, #F26A2E)"/>
  <path d="M17 13h3M18.5 11.5v3"/>
    </svg>
  );
}
