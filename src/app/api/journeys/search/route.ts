import { z } from 'zod';

import { clockInstant, searchJourneys } from '@/domain/rail/service';
import { apiFail, apiOk } from '@/domain/shared/envelope';
import { SearchRequestSchema } from '@/domain/shared/requests';
import { SCENARIO_IDS, freshSession } from '@/mocks/scenarios/types';

const RequestSchema = z.object({
  ...SearchRequestSchema.shape,
  session: z.object({ scenarioId: z.enum(SCENARIO_IDS), clockMin: z.number().int().min(0) }).optional(),
}).refine((request) => request.from !== request.to, {
  message: 'Destination must be different from origin',
  path: ['to'],
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = RequestSchema.safeParse(body);
  const session = parsed.success
    ? { ...freshSession(parsed.data.session?.scenarioId), clockMin: parsed.data.session?.clockMin ?? 0 }
    : freshSession();
  const meta = { source: 'simulated' as const, updatedAt: clockInstant(session) };
  if (!parsed.success) {
    return Response.json(
      apiFail({ code: 'VALIDATION_FAILED', message: 'Please check your journey details and try again.', recoverable: true }, meta),
      { status: 400 },
    );
  }
  return Response.json(
    apiOk(
      searchJourneys(
        {
          from: parsed.data.from,
          to: parsed.data.to,
          date: parsed.data.date,
          trainClass: parsed.data.trainClass,
          quota: parsed.data.quota,
          passengers: parsed.data.passengers,
        },
        session,
      ),
      meta,
    ),
  );
}
