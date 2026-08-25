/**
 * Yaatri — simulated service capability records.
 *
 * Every price, availability, ETA, cutoff, stop, provider and cancellation
 * value a service surface renders must come from here. If a field is absent,
 * the UI renders Unknown / Unavailable / "Not provided by this prototype" —
 * it never fills the gap with a plausible-looking number.
 *
 * Nothing in this file is an operator, provider or vendor integration. Every
 * record is deterministic prototype data.
 */

import type { ServiceKind } from '@/domain/services/machine';
import type { JourneyPhase } from '@/domain/journey/machine';
import { iso, type IsoInstant, type Paise } from '@/domain/shared/primitives';

/** How a service is charged. `unknown` is a first-class answer. */
export type ServicePricing =
  | { readonly kind: 'free' }
  | { readonly kind: 'paid'; readonly amountP: Paise }
  | { readonly kind: 'unknown' };

/** Whether the request can be raised right now, and why not when it cannot. */
export type ServiceAvailability =
  | { readonly kind: 'available' }
  | { readonly kind: 'unavailable'; readonly reason: string }
  | { readonly kind: 'unknown' };

export interface ServiceCapabilityRecord {
  readonly kind: ServiceKind;
  readonly title: string;
  /** What actually happens when the request is confirmed. No promises. */
  readonly meaning: string;
  /** Journey phases in which the catalog supports this request at all. */
  readonly phases: readonly JourneyPhase[];
  readonly pricing: ServicePricing;
  readonly availability: ServiceAvailability;
  /**
   * Approximate minutes until attention, when the record supplies one.
   * `null` means no ETA is provided — the UI must say so rather than guess.
   */
  readonly etaMin: number | null;
  /** Meeting point, when known. `null` renders as unconfirmed. */
  readonly meetingPoint: string | null;
  /** Cancellation condition. `null` renders as "not provided". */
  readonly cancellation: string | null;
  /** Named provider, when one exists. Always `null` in this prototype. */
  readonly provider: string | null;
  /** Whether this belongs to the separate urgent-assistance region. */
  readonly urgent: boolean;
  /** Need-based grouping. Never a railway department. */
  readonly group: 'hygiene-comfort' | 'mobility-companion' | 'boarding-arrival' | 'urgent';
  readonly source: 'SIMULATED';
  readonly updatedAt: IsoInstant;
}

const AT = iso('2026-08-25T00:00:00+05:30');

const base = {
  provider: null,
  source: 'SIMULATED',
  updatedAt: AT,
} as const;

export const SERVICE_CAPABILITIES: readonly ServiceCapabilityRecord[] = [
  // ——— Hygiene and comfort. Onboard only; the passenger is already there.
  {
    ...base,
    kind: 'cleaning',
    title: 'Clean my berth area',
    meaning: 'Records a simulated berth-cleaning request against your coach and berth.',
    phases: ['ONBOARD'],
    pricing: { kind: 'free' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: 'Can be cancelled until it is picked up in this simulation.',
    urgent: false,
    group: 'hygiene-comfort',
  },
  {
    ...base,
    kind: 'toilet',
    title: 'Coach toilet cleaning',
    meaning: 'Records a simulated cleaning request for the toilet in your coach.',
    phases: ['ONBOARD'],
    pricing: { kind: 'free' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: 'Can be cancelled until it is picked up in this simulation.',
    urgent: false,
    group: 'hygiene-comfort',
  },
  {
    ...base,
    kind: 'water',
    title: 'Drinking water',
    meaning: 'Records a simulated request for drinking water at your berth.',
    phases: ['ONBOARD'],
    pricing: { kind: 'unknown' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: null,
    urgent: false,
    group: 'hygiene-comfort',
  },
  {
    ...base,
    kind: 'linen',
    title: 'Fresh linen',
    meaning: 'Records a simulated linen request against your coach and berth.',
    phases: ['ONBOARD'],
    pricing: { kind: 'free' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: 'Can be cancelled until it is picked up in this simulation.',
    urgent: false,
    group: 'hygiene-comfort',
  },
  {
    ...base,
    kind: 'blanket',
    title: 'Blanket',
    meaning: 'Records a simulated blanket request against your coach and berth.',
    phases: ['ONBOARD'],
    pricing: { kind: 'free' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: 'Can be cancelled until it is picked up in this simulation.',
    urgent: false,
    group: 'hygiene-comfort',
  },
  {
    ...base,
    kind: 'pillow',
    title: 'Pillow',
    meaning: 'Records a simulated pillow request against your coach and berth.',
    phases: ['ONBOARD'],
    pricing: { kind: 'free' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: 'Can be cancelled until it is picked up in this simulation.',
    urgent: false,
    group: 'hygiene-comfort',
  },
  {
    ...base,
    kind: 'temperature',
    title: 'Coach temperature',
    meaning: 'Records a simulated request to review the temperature in your coach.',
    phases: ['ONBOARD'],
    pricing: { kind: 'free' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: null,
    urgent: false,
    group: 'hygiene-comfort',
  },

  // ——— Mobility and companion support.
  {
    ...base,
    kind: 'wheelchair',
    title: 'Wheelchair support',
    meaning: 'Records a simulated wheelchair request with your journey context attached.',
    phases: ['PREPARING', 'AT_STATION', 'ONBOARD', 'ARRIVING'],
    pricing: { kind: 'unknown' },
    availability: { kind: 'unknown' },
    etaMin: null,
    meetingPoint: null,
    cancellation: null,
    urgent: false,
    group: 'mobility-companion',
  },
  {
    ...base,
    kind: 'elderly-assistance',
    title: 'Elderly passenger support',
    meaning: 'Records a simulated assistance request with your journey context attached.',
    phases: ['PREPARING', 'AT_STATION', 'ONBOARD', 'ARRIVING'],
    pricing: { kind: 'unknown' },
    availability: { kind: 'unknown' },
    etaMin: null,
    meetingPoint: null,
    cancellation: null,
    urgent: false,
    group: 'mobility-companion',
  },

  // ——— Boarding and arrival. Station-bound, so availability is not assumed.
  {
    ...base,
    kind: 'porter',
    title: 'Porter for luggage',
    meaning: 'Records a simulated porter request for boarding or arrival luggage help.',
    phases: ['PREPARING', 'AT_STATION', 'ARRIVING'],
    pricing: { kind: 'unknown' },
    availability: { kind: 'unknown' },
    etaMin: null,
    meetingPoint: null,
    cancellation: null,
    urgent: false,
    group: 'boarding-arrival',
  },

  // ——— Urgent assistance. Never priced, never mixed with commerce.
  {
    ...base,
    kind: 'medical',
    title: 'Medical help',
    meaning:
      'Records a simulated medical assistance request in this prototype. It does not reach a real responder.',
    phases: ['AT_STATION', 'ONBOARD', 'ARRIVING'],
    pricing: { kind: 'unknown' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: null,
    urgent: true,
    group: 'urgent',
  },
  {
    ...base,
    kind: 'security',
    title: 'Security help',
    meaning:
      'Records a simulated security assistance request in this prototype. It does not reach a real responder.',
    phases: ['AT_STATION', 'ONBOARD', 'ARRIVING'],
    pricing: { kind: 'unknown' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: null,
    urgent: true,
    group: 'urgent',
  },
  {
    ...base,
    kind: 'women-safety',
    title: "Women's safety help",
    meaning:
      "Records a simulated women's safety request in this prototype. It does not reach a real responder.",
    phases: ['AT_STATION', 'ONBOARD', 'ARRIVING'],
    pricing: { kind: 'unknown' },
    availability: { kind: 'available' },
    etaMin: null,
    meetingPoint: null,
    cancellation: null,
    urgent: true,
    group: 'urgent',
  },
];

export function capabilityFor(kind: ServiceKind): ServiceCapabilityRecord | null {
  return SERVICE_CAPABILITIES.find((record) => record.kind === kind) ?? null;
}

/** Capabilities the catalog supports in this phase, excluding urgent ones. */
export function requestableIn(phase: JourneyPhase): readonly ServiceCapabilityRecord[] {
  return SERVICE_CAPABILITIES.filter((record) => !record.urgent && record.phases.includes(phase));
}

export function urgentIn(phase: JourneyPhase): readonly ServiceCapabilityRecord[] {
  return SERVICE_CAPABILITIES.filter((record) => record.urgent && record.phases.includes(phase));
}

/** Presentation label for a pricing record. Never invents "Free". */
export function pricingLabel(pricing: ServicePricing): string {
  if (pricing.kind === 'free') return 'Free';
  if (pricing.kind === 'paid') return `₹${(pricing.amountP / 100).toFixed(0)}`;
  return 'Price unavailable';
}

export const GROUP_LABEL: Readonly<Record<ServiceCapabilityRecord['group'], string>> = {
  'hygiene-comfort': 'Hygiene and comfort',
  'mobility-companion': 'Mobility and companion support',
  'boarding-arrival': 'Boarding and arrival help',
  urgent: 'Urgent assistance',
};
