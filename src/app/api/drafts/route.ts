import { z } from 'zod';

import type { BookingDraft } from '@/domain/booking/types';
import { clockInstant, quoteFor } from '@/domain/rail/service';
import { QUOTAS, TRAIN_CLASSES } from '@/domain/rail/types';
import { apiFail, apiOk } from '@/domain/shared/envelope';
import { demoId, isDemoId } from '@/domain/shared/primitives';
import { SCENARIO_IDS, freshSession } from '@/mocks/scenarios/types';

const PassengerProfileSchema = z.object({
  id: z.string().refine((val) => isDemoId(val)),
  name: z.string().trim().min(1, 'Name is required'),
  age: z.number().int().min(1).max(120),
  gender: z.enum(['male', 'female', 'transgender']),
  berthPreference: z.enum(['lower', 'middle', 'upper', 'side_lower', 'side_upper', 'window', 'no_preference']),
  nationality: z.string().default('IN'),
  isInfant: z.boolean().default(false),
});

const SearchSelectionSchema = z.object({
  from: z.string().min(2).max(6),
  to: z.string().min(2).max(6),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  trainClass: z.enum(TRAIN_CLASSES),
  quota: z.enum(QUOTAS),
  passengers: z.number().int().min(1).max(6),
});

const DraftRequestSchema = z.object({
  selection: SearchSelectionSchema,
  trainId: z.string().refine((val) => isDemoId(val)),
  passengers: z.array(PassengerProfileSchema).min(1, 'At least one passenger is required'),
  boardingPoint: z.string().min(2).max(6),
  contactMobileMasked: z.string().min(10),
  session: z.object({ scenarioId: z.enum(SCENARIO_IDS), clockMin: z.number().int().min(0) }).optional(),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = DraftRequestSchema.safeParse(body);

  const session = parsed.success
    ? { ...freshSession(parsed.data.session?.scenarioId), clockMin: parsed.data.session?.clockMin ?? 0 }
    : freshSession();
  const now = clockInstant(session);
  const meta = { source: 'simulated' as const, updatedAt: now };

  if (!parsed.success) {
    return Response.json(
      apiFail(
        {
          code: 'VALIDATION_FAILED',
          message: 'Please check passenger and journey details.',
          recoverable: true,
        },
        meta,
      ),
      { status: 400 },
    );
  }

  const { selection, trainId, passengers, boardingPoint, contactMobileMasked } = parsed.data;

  // Extract train number from trainId (e.g. demo_train_12951 -> 12951)
  const trainNumber = trainId.replace(/^demo_train_/, '');
  const draftSlug = `${trainNumber}-${selection.date}-${selection.trainClass.toLowerCase()}-${selection.quota.toLowerCase()}`;
  const draftId = demoId('draft', draftSlug);

  const draftTrainId = trainId as import('@/domain/shared/primitives').DemoId<'train'>;
  const draftPassengers = passengers as readonly import('@/domain/identity/types').PassengerProfile[];

  let quote = null;
  try {
    quote = quoteFor({ trainId: draftTrainId, selection }, session);
  } catch {
    // Quote is optional on initial draft, but attached if resolvable
  }

  const draft: BookingDraft = {
    id: draftId,
    state: quote ? 'QUOTED' : 'DRAFT',
    selection,
    trainId: draftTrainId,
    passengers: draftPassengers,
    boardingPoint,
    contactMobileMasked,
    quote,
    createdAt: now,
    updatedAt: now,
  };

  return Response.json(apiOk(draft, meta));
}
