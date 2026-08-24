import type { SVGProps } from 'react';

export function TemperatureIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M10 5a2 2 0 0 1 4 0v9.1a4 4 0 1 1-4 0z"/>
  <path d="M12 7v9" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
