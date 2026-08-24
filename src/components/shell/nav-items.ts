import type { ComponentType, SVGProps } from 'react';

import { CircleUserRound, House, Route } from 'lucide-react';

import { FoodIcon, TrainIcon } from '@/components/icons';

/**
 * Shared icon signature — every icon we hand to the nav is either a lucide
 * component or one of our custom railway SVGs. Both accept plain SVG props,
 * so we type against that common surface rather than either library.
 */
export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

export interface NavItem {
  href: string;
  label: string;
  Icon: NavIcon;
}

/**
 * The five primary destinations, shared by BottomNav and DesktopNav so the
 * two surfaces never drift apart.
 */
export const NAV_ITEMS: NavItem[] = [
  { href: '/home', label: 'Home', Icon: House },
  { href: '/plan', label: 'Plan', Icon: Route },
  { href: '/journey', label: 'Journey', Icon: TrainIcon },
  { href: '/services', label: 'Services', Icon: FoodIcon },
  { href: '/account', label: 'Account', Icon: CircleUserRound },
];

/** True when `pathname` is on `href` or on a route nested under it. */
export function isNavItemActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
