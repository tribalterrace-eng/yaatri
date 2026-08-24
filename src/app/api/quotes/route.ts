import { z } from 'zod';

import { clockInstant, quoteFor } from '@/domain/rail/service';
import { apiFail, apiOk } from '@/domain/shared/envelope';
import { QuoteRequestSchema } from '@/domain/shared/requests';
import { SCENARIO_IDS, freshSession } from '@/mocks/scenarios/types';

const RequestSchema = z.object({
  ...QuoteRequestSchema.shape,
  session: z.object({ scenarioId: z.enum(SCENARIO_IDS), clockMin: z.number().int().min(0) }).optional(),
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
      apiFail({ code: 'VALIDATION_FAILED', message: 'Please check the selected train and try again.', recoverable: true }, meta),
      { status: 400 },
    );
  }
  try {
    return Response.json(
      apiOk(
        quoteFor({ trainId: parsed.data.trainId, selection: parsed.data.selection }, session),
        meta,
      ),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The fare quote is not available.';
    return Response.json(apiFail({ code: 'NOT_FOUND', message, recoverable: true }, meta), { status: 404 });
  }
}
