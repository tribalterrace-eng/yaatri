import { z } from 'zod';

import { isDemoId } from './primitives';
import { QUOTAS, TRAIN_CLASSES } from '../rail/types';
import { PAYMENT_METHODS } from '../booking/types';

// Primitive schemas
export const PaiseSchema = z.number().int().min(0);

export const IsoInstantSchema = z.string().regex(
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/,
  'Expected ISO 8601 instant with timezone offset',
);

export const DemoIdSchema = (kind?: string) =>
  z.string().refine((val) => isDemoId(val) && (!kind || val.startsWith(`demo_${kind}_`)), {
    message: kind ? `Expected demo ID starting with demo_${kind}_` : 'Expected demo ID with demo_ prefix',
  });

export const ConfidenceSchema = z.enum(['likely', 'uncertain', 'unlikely']);

export const ObservedSchema = <T extends z.ZodTypeAny>(valueSchema: T) =>
  z.object({
    value: valueSchema,
    source: z.literal('simulated'),
    updatedAt: IsoInstantSchema,
    confidence: ConfidenceSchema.optional(),
    basis: z.string().optional(),
  }).refine((data) => !data.confidence || Boolean(data.basis), {
    message: 'Confidence must be accompanied by an explicit basis',
    path: ['basis'],
  });

export const StationSchema = z.object({
  id: z.string(),
  code: z.string().min(2).max(6),
  name: z.string().min(1),
  nameHi: z.string().min(1),
  city: z.string().min(1),
});

export const TrainClassSchema = z.enum(TRAIN_CLASSES);
export const QuotaSchema = z.enum(QUOTAS);

export const SearchLegSchema = z.object({
  from: z.string().min(2).max(6),
  to: z.string().min(2).max(6),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const SearchSelectionSchema = z.object({
  from: z.string().min(2).max(6),
  to: z.string().min(2).max(6),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  trainClass: TrainClassSchema,
  quota: QuotaSchema,
  passengers: z.number().int().min(1).max(6),
  tripType: z.enum(['one-way', 'return', 'multi-city']).default('one-way').optional(),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional().default(null),
  legs: z.array(SearchLegSchema).default([]).optional(),
});

export const PassengerProfileSchema = z.object({
  id: DemoIdSchema('passenger'),
  name: z.string().trim().min(1, 'Name is required'),
  age: z.number().int().min(1).max(120),
  gender: z.enum(['male', 'female', 'transgender']),
  berthPreference: z.enum(['lower', 'middle', 'upper', 'side_lower', 'side_upper', 'window', 'no_preference']),
  nationality: z.string().default('IN'),
  isInfant: z.boolean().default(false),
});

export const PaymentMethodSchema = z.enum(PAYMENT_METHODS);

export const PaymentAttemptSchema = z.object({
  id: DemoIdSchema('pay'),
  idempotencyKey: z.string().min(1),
  draftId: DemoIdSchema('draft'),
  method: PaymentMethodSchema,
  amountP: PaiseSchema,
  transactionRef: z.string().min(1),
  at: IsoInstantSchema,
});
