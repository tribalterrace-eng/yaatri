import type { SVGProps } from 'react';

export function SupportIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M5 13v-1a7 7 0 0 1 14 0v1"/>
  <path d="M5 13h2v5H5zM17 13h2v5h-2z"/>
  <path d="M17 18c0 2-2 3-5 3"/>
  <circle cx="11" cy="21" r=".8" fill="var(--icon-accent, #F26A2E)" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
