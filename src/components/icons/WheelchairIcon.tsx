import type { SVGProps } from 'react';

export function WheelchairIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <circle cx="11" cy="5" r="2"/>
  <path d="M10 8v5h5l2 4"/>
  <path d="M10 10h4"/>
  <path d="M9.5 12.5A4.5 4.5 0 1 0 14 18"/>
  <path d="M15 18h4" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
