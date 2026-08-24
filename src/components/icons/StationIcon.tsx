import type { SVGProps } from 'react';

export function StationIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M4 20h16"/>
  <path d="M6 20V8h12v12"/>
  <path d="M8 8V5h8v3"/>
  <circle cx="12" cy="11" r="2.2"/>
  <path d="M12 11V9.5M12 11l1.4.8"/>
    </svg>
  );
}
