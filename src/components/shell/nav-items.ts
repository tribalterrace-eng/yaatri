import type { ComponentType, SVGProps } from 'react';

import { CircleUserRound, Compass, HelpCircle, History, Hotel, House, Route, ShieldCheck, Ticket, Wallet } from 'lucide-react';

import { FoodIcon, TrainIcon } from '@/components/icons';
import type { MessageKey } from '@/lib/i18n';

/**
 * ============================================================================
 * NAVIGATION ARCHITECTURE RULING (Wave 0 Contract — Binding across Waves 1–5)
 * ============================================================================
 *
 * 1. Primary Bottom Navigation (Mobile & Desktop):
 *    - Strictly FIVE destinations: Home (/home), Plan (/plan), Journey (/journey),
 *      Services (/services), Account (/account).
 *    - Never add a 6th bottom nav item; 5 items is a strict thumb-reach invariant.
 *
 * 2. Secondary & Nested Surface Hierarchy:
 *    - Personal history, money, rewards, and grievances live nested under /account:
 *      * /account/history     (B1 Travel History)
 *      * /account/wallet      (B6 FastPay Wallet)
 *      * /account/loyalty     (B7 Rewards & Tier)
 *      * /account/grievances  (B5 Rail Madad)
 *      * /account/tdr         (C5 Deep TDR)
 *      * /account/enquiry     (C6 Railway Enquiries)
 *    - Tourism, destination discovery, and multimodal connections live under /discover / /plan:
 *      * /discover            (C1 Discover & Attractions)
 *      * /discover/tourism    (C2 Tourism Packages)
 *      * /stay                (C3 Retiring Rooms & Hotels)
 *      * /bus                 (C4 Connecting Buses)
 *
 * 3. Operator / Admin:
 *    - /admin (C7 Admin Console) is a separate internal surface, not in passenger navigation.
 * ============================================================================
 */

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

/** Secondary account sub-navigation items (Waves 1-5) */
export const ACCOUNT_SUB_NAV_ITEMS: readonly NavItem[] = [
  { href: '/account/history', label: 'Travel History', key: 'nav.history', Icon: History },
  { href: '/account/wallet', label: 'Wallet', key: 'nav.wallet', Icon: Wallet },
  { href: '/account/loyalty', label: 'Rewards', key: 'nav.loyalty', Icon: Ticket },
  { href: '/account/grievances', label: 'Rail Madad', key: 'nav.grievance', Icon: ShieldCheck },
  { href: '/account/tdr', label: 'File TDR', key: 'nav.tdr', Icon: Ticket },
  { href: '/account/enquiry', label: 'Enquiries', key: 'nav.enquiry', Icon: HelpCircle },
];

/** Secondary discovery & multimodal hub items (Wave 4) */
export const DISCOVER_SUB_NAV_ITEMS: readonly NavItem[] = [
  { href: '/discover', label: 'Discover', key: 'nav.discover', Icon: Compass },
  { href: '/stay', label: 'Stays', key: 'nav.stay', Icon: Hotel },
  { href: '/bus', label: 'Connecting Bus', key: 'nav.bus', Icon: Route },
];

/** True when `pathname` is on `href` or on a route nested under it. */
export function isNavItemActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
