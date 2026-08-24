/**
 * Yaatri — Zod schemas for every API input.
 *
 * The BFF boundary: everything arriving over HTTP is untrusted until one of
 * these parses it. Route handlers never touch `request.json()` output raw.
 *
 * Naming: `XRequestSchema` parses to `XRequest` (inferred, no duplicate types).
 */

import { z } from 'zod';

import { ASSISTANT_LOCALES } from '../assistant/types';
import { PAYMENT_METHODS } from '../booking/types';
import { BERTH_PREFERENCES, GENDERS } from '../identity/types';
import { QUOTAS, TRAIN_CLASSES } from '../rail/types';

// ─────────────────────────────────────────────────────────────
// Shared field schemas
// ─────────────────────────────────────────────────────────────

export const StationCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2,5}$/, 'Station code is 2–5 letters');

export const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD');

export const DemoIdSchema = z
  .string()
  .regex(/^demo_[a-z]+_[a-z0-9-]+$/, 'Not a demo id');

/** Every mutating request carries one; the result derives from it (§6). */
export const IdempotencyKeySchema = z
  .string()
  .min(8)
  .max(128)
  .regex(/^demo_[a-z]+_[a-zA-Z0-9-]+$/, 'Idempotency keys are demo_-prefixed');

// ─────────────────────────────────────────────────────────────
// Search and quote
// ─────────────────────────────────────────────────────────────

export const SearchRequestSchema = z
  .object({
    from: StationCodeSchema,
    to: StationCodeSchema,
    date: IsoDateSchema,
    trainClass: z.enum(TRAIN_CLASSES),
    quota: z.enum(QUOTAS),
    passengers: z.number().int().min(1).max(6),
  })
  .refine((s) => s.from !== s.to, {
    message: 'Destination must be different from origin',
    path: ['to'],
  });

export type SearchRequest = z.infer<typeof SearchRequestSchema>;

export const QuoteRequestSchema = z.object({
  trainId: DemoIdSchema,
  selection: SearchRequestSchema,
});

export type QuoteRequest = z.infer<typeof QuoteRequestSchema>;

// ─────────────────────────────────────────────────────────────
// Passengers and drafts
// ─────────────────────────────────────────────────────────────

export const PassengerInputSchema = z.object({
  name: z.string().trim().min(2).max(60),
  age: z.number().int().min(0).max(125),
  gender: z.enum(GENDERS),
  berthPreference: z.enum(BERTH_PREFERENCES),
  isInfant: z.boolean().default(false),
});

export type PassengerInput = z.infer<typeof PassengerInputSchema>;

export const DraftCreateRequestSchema = z.object({
  idempotencyKey: IdempotencyKeySchema,
  trainId: DemoIdSchema,
  selection: SearchRequestSchema,
});

export type DraftCreateRequest = z.infer<typeof DraftCreateRequestSchema>;

export const DraftPatchRequestSchema = z.object({
  passengers: z.array(PassengerInputSchema).min(1).max(6).optional(),
  boardingPoint: StationCodeSchema.optional(),
});

export type DraftPatchRequest = z.infer<typeof DraftPatchRequestSchema>;

// ─────────────────────────────────────────────────────────────
// Payment
// ─────────────────────────────────────────────────────────────

export const PaymentRequestSchema = z.object({
  idempotencyKey: IdempotencyKeySchema,
  method: z.enum(PAYMENT_METHODS),
});

export type PaymentRequest = z.infer<typeof PaymentRequestSchema>;

// ─────────────────────────────────────────────────────────────
// Cancellation
// ─────────────────────────────────────────────────────────────

export const CancelRequestSchema = z.object({
  idempotencyKey: IdempotencyKeySchema,
  /** Empty array = full cancellation; named ids = partial. */
  passengerIds: z.array(DemoIdSchema).max(6),
});

export type CancelRequest = z.infer<typeof CancelRequestSchema>;

// ─────────────────────────────────────────────────────────────
// Food and services
// ─────────────────────────────────────────────────────────────

export const FoodOrderRequestSchema = z.object({
  idempotencyKey: IdempotencyKeySchema,
  journeyId: DemoIdSchema,
  deliveryStation: StationCodeSchema,
  outletId: DemoIdSchema,
  lines: z
    .array(
      z.object({
        itemId: DemoIdSchema,
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1)
    .max(12),
});

export type FoodOrderRequest = z.infer<typeof FoodOrderRequestSchema>;

export const ServiceRequestSchema = z.object({
  idempotencyKey: IdempotencyKeySchema,
  journeyId: DemoIdSchema,
  kind: z.enum(['food', 'cleaning', 'water', 'linen', 'temperature', 'porter', 'wheelchair', 'medical', 'security']),
});

export type ServiceRequestInput = z.infer<typeof ServiceRequestSchema>;

// ─────────────────────────────────────────────────────────────
// Assistant
// ─────────────────────────────────────────────────────────────

export const AssistantRequestSchema = z.object({
  /** Length-capped before it ever reaches a model. */
  message: z.string().trim().min(1).max(500),
  locale: z.enum(ASSISTANT_LOCALES),
  route: z.string().max(200),
  journeyId: DemoIdSchema.nullable(),
  draftId: DemoIdSchema.nullable(),
});

export type AssistantRequest = z.infer<typeof AssistantRequestSchema>;
