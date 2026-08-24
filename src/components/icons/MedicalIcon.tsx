import type { SVGProps } from 'react';

export function MedicalIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <rect x="4" y="6" width="16" height="14" rx="2"/>
  <path d="M9 6V4h6v2"/>
  <path d="M12 10v6M9 13h6" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
