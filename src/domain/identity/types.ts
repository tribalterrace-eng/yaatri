/**
 * Yaatri — identity domain: the demo user and saved passengers.
 *
 * Everything here is synthetic by rule: no real Aadhaar, PAN, phone numbers or
 * emails, including in fixtures. Masking is not privacy theatre — it is how the
 * real product would render, so the demo shows the honest UI.
 */

import type { DemoId, IsoInstant } from '../shared/primitives';

export interface DemoUser {
  readonly id: DemoId<'user'>;
  readonly name: string;
  /** Pre-masked in the fixture — "aa•••@demo.yaatri" — never derived from a real address. */
  readonly maskedEmail: string;
  /** "+91 ••••• ••342" */
  readonly maskedMobile: string;
  readonly locale: 'en' | 'hi';
}

/**
 * Tatkal Ready reads this checklist. Each item is simulated but the shape
 * mirrors what a real integration would provide — which is exactly what the
 * Trust panel explains.
 */
export interface IdentityReadiness {
  readonly mobileVerified: boolean;
  readonly aadhaarLinked: boolean;
  readonly digilockerReady: boolean;
  readonly checkedAt: IsoInstant;
}

export const GENDERS = ['female', 'male', 'transgender'] as const;
export type Gender = (typeof GENDERS)[number];

export const BERTH_PREFERENCES = ['lower', 'middle', 'upper', 'side-lower', 'side-upper', 'none'] as const;
export type BerthPreference = (typeof BERTH_PREFERENCES)[number];

export interface PassengerProfile {
  readonly id: DemoId<'passenger'>;
  readonly name: string;
  readonly age: number;
  readonly gender: Gender;
  readonly berthPreference: BerthPreference;
  /** Senior-citizen concession applies at 60 (women 58) — derived, never stored. */
  readonly nationality: 'IN';
  readonly isInfant: boolean;
}
