import { describe, expect, it } from 'vitest';

import {
  ConfidenceSchema,
  DemoIdSchema,
  IsoInstantSchema,
  ObservedSchema,
  PaiseSchema,
  PassengerProfileSchema,
  PaymentAttemptSchema,
  SearchSelectionSchema,
  StationSchema,
} from '@/domain/shared/schemas';
import { z } from 'zod';

describe('Domain Zod Schemas Validation (D0-5)', () => {
  it('validates Paise as non-negative integer', () => {
    expect(PaiseSchema.safeParse(100).success).toBe(true);
    expect(PaiseSchema.safeParse(0).success).toBe(true);
    expect(PaiseSchema.safeParse(-5).success).toBe(false);
    expect(PaiseSchema.safeParse(12.5).success).toBe(false);
  });

  it('validates ISO instants with timezone offset', () => {
    expect(IsoInstantSchema.safeParse('2026-08-24T14:30:00+05:30').success).toBe(true);
    expect(IsoInstantSchema.safeParse('2026-08-24T14:30:00Z').success).toBe(true);
    expect(IsoInstantSchema.safeParse('2026-08-24').success).toBe(false);
    expect(IsoInstantSchema.safeParse('invalid-date').success).toBe(false);
  });

  it('validates demo IDs with proper demo_ prefix and kind', () => {
    expect(DemoIdSchema('draft').safeParse('demo_draft_12951-2026-08-24-3a-gn').success).toBe(true);
    expect(DemoIdSchema('draft').safeParse('demo_train_12951').success).toBe(false);
    expect(DemoIdSchema().safeParse('demo_anything_123').success).toBe(true);
    expect(DemoIdSchema().safeParse('regular_id_123').success).toBe(false);
  });

  it('enforces that confidence must always accompany a basis in ObservedSchema', () => {
    const validWithConfidence = {
      value: 'WL 12',
      source: 'simulated',
      updatedAt: '2026-08-24T14:30:00+05:30',
      confidence: 'likely',
      basis: "Based on this train's last 30 days at this quota.",
    };
    expect(ObservedSchema(z.string()).safeParse(validWithConfidence).success).toBe(true);

    const invalidWithoutBasis = {
      value: 'WL 12',
      source: 'simulated',
      updatedAt: '2026-08-24T14:30:00+05:30',
      confidence: 'likely',
    };
    expect(ObservedSchema(z.string()).safeParse(invalidWithoutBasis).success).toBe(false);
  });

  it('validates Confidence and Station schemas', () => {
    expect(ConfidenceSchema.safeParse('likely').success).toBe(true);
    expect(ConfidenceSchema.safeParse('guaranteed').success).toBe(false);

    const validStation = {
      id: 'station_bct',
      code: 'BCT',
      name: 'Mumbai Central',
      nameHi: 'मुंबई सेंट्रल',
      city: 'Mumbai',
    };
    expect(StationSchema.safeParse(validStation).success).toBe(true);
  });

  it('validates SearchSelection, PassengerProfile and PaymentAttempt schemas', () => {
    const validSearch = {
      from: 'BCT',
      to: 'NDLS',
      date: '2026-08-24',
      trainClass: '3A',
      quota: 'GN',
      passengers: 2,
    };
    expect(SearchSelectionSchema.safeParse(validSearch).success).toBe(true);

    const validPassenger = {
      id: 'demo_passenger_1',
      name: 'Asha Rao',
      age: 28,
      gender: 'female',
      berthPreference: 'lower',
      nationality: 'IN',
      isInfant: false,
    };
    expect(PassengerProfileSchema.safeParse(validPassenger).success).toBe(true);

    const validPayment = {
      id: 'demo_pay_1',
      idempotencyKey: 'idem_test_123',
      draftId: 'demo_draft_12951-2026-08-24-3a-gn',
      method: 'upi',
      amountP: 215000,
      transactionRef: 'TXN 1234 5678 9012',
      at: '2026-08-24T14:30:00+05:30',
    };
    expect(PaymentAttemptSchema.safeParse(validPayment).success).toBe(true);
  });
});
