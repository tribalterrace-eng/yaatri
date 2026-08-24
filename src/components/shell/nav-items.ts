import type { ComponentType, SVGProps } from 'react';

import { CircleUserRound, House, Route } from 'lucide-react';

import { FoodIcon, TrainIcon } from '@/components/icons';
import type { MessageKey } from '@/lib/i18n';

/**
 * Shared icon signature — every icon we hand to the nav is either a lucide
 * component or one of our custom railway SVGs. Both accept plain SVG props,
 * so we type against that common surface rather than either library.
 */
export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

export interface NavItem {
  href: string;
  label: string;
  key: MessageKey;
  Icon: NavIcon;
}

/**
 * The five primary destinations, shared by BottomNav and DesktopNav so the
 * two surfaces never drift apart.
 */
export const NAV_ITEMS: NavItem[] = [
  { href: '/home', label: 'Home', key: 'nav.home', Icon: House },
  { href: '/plan', label: 'Plan', key: 'nav.plan', Icon: Route },
  { href: '/journey', label: 'Journey', key: 'nav.journey', Icon: TrainIcon },
  { href: '/services', label: 'Services', key: 'nav.services', Icon: FoodIcon },
  { href: '/account', label: 'Account', key: 'nav.account', Icon: CircleUserRound },
];

/** True when `pathname` is on `href` or on a route nested under it. */
export function isNavItemActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
