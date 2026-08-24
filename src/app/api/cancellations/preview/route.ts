import { z } from 'zod';

import { clockInstant } from '@/domain/rail/service';
import { apiFail, apiOk } from '@/domain/shared/envelope';
import { minutesBetween, paise, type IsoInstant } from '@/domain/shared/primitives';
import { SCENARIO_IDS, freshSession } from '@/mocks/scenarios/types';

const PreviewRequestSchema = z.object({
  totalPaidP: z.number().int().positive(),
  totalPassengers: z.number().int().min(1),
  selectedCount: z.number().int().min(1),
  departure: z.string(),
  session: z.object({ scenarioId: z.enum(SCENARIO_IDS), clockMin: z.number().int().min(0) }).optional(),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = PreviewRequestSchema.safeParse(body);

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
          message: 'Invalid cancellation preview parameters.',
          recoverable: true,
        },
        meta,
      ),
      { status: 400 },
    );
  }

  const { totalPaidP, totalPassengers, selectedCount, departure } = parsed.data;
  const shareP = Math.round(totalPaidP / totalPassengers);
  const basisP = shareP * selectedCount;
  const hoursToDeparture = minutesBetween(now, departure as IsoInstant) / 60;

  const { pct, ruleApplied } =
    hoursToDeparture >= 48
      ? { pct: 25, ruleApplied: 'Simulated rule: 25% deduction — cancelled 48 hours or more before departure.' }
      : hoursToDeparture >= 12
        ? { pct: 50, ruleApplied: 'Simulated rule: 50% deduction — cancelled between 12 and 48 hours before departure.' }
        : { pct: 75, ruleApplied: 'Simulated rule: 75% deduction — cancelled less than 12 hours before departure.' };

  const deductionP = paise(Math.round((basisP * pct) / 100));
  const refundP = paise(basisP - deductionP);

  return Response.json(
    apiOk(
      {
        basisP,
        deductionP,
        refundP,
        ruleApplied,
      },
      meta,
    ),
  );
}
