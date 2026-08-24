import type { SVGProps } from 'react';

export function FoodIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M4 14h16"/>
  <path d="M6 14a6 6 0 0 1 12 0"/>
  <path d="M12 6V4"/>
  <circle cx="12" cy="3" r=".7" fill="var(--icon-accent, #F26A2E)" stroke="var(--icon-accent, #F26A2E)"/>
  <path d="M5 17h14"/>
    </svg>
  );
}
