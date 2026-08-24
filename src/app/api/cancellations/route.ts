import { z } from 'zod';

import { clockInstant } from '@/domain/rail/service';
import type { Cancellation, CancellationCharge, Refund } from '@/domain/resolve/types';
import { apiFail, apiOk } from '@/domain/shared/envelope';
import { demoId, isDemoId, minutesBetween, paise, type DemoId, type IsoInstant } from '@/domain/shared/primitives';
import { SCENARIO_IDS, freshSession } from '@/mocks/scenarios/types';

const CancellationExecuteSchema = z.object({
  bookingId: z.string().refine((val) => isDemoId(val)),
  idempotencyKey: z.string().min(1, 'Idempotency key is required'),
  cancelledPassengerIds: z.array(z.string()).min(1, 'At least one passenger must be selected for cancellation'),
  totalPaidP: z.number().int().positive(),
  totalPassengers: z.number().int().min(1),
  departure: z.string(),
  session: z.object({ scenarioId: z.enum(SCENARIO_IDS), clockMin: z.number().int().min(0) }).optional(),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = CancellationExecuteSchema.safeParse(body);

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
          message: 'Invalid cancellation request parameters.',
          recoverable: true,
        },
        meta,
      ),
      { status: 400 },
    );
  }

  const {
    bookingId,
    idempotencyKey,
    cancelledPassengerIds,
    totalPaidP,
    totalPassengers,
    departure,
  } = parsed.data;

  const isFullCancellation = cancelledPassengerIds.length >= totalPassengers;
  const state = isFullCancellation ? 'CANCELLED' : 'PARTIALLY_CANCELLED';

  const shareP = Math.round(totalPaidP / totalPassengers);
  const basisP = shareP * cancelledPassengerIds.length;
  const hoursToDeparture = minutesBetween(now, departure as IsoInstant) / 60;

  const { pct, ruleApplied } =
    hoursToDeparture >= 48
      ? { pct: 25, ruleApplied: 'Simulated rule: 25% deduction — cancelled 48 hours or more before departure.' }
      : hoursToDeparture >= 12
        ? { pct: 50, ruleApplied: 'Simulated rule: 50% deduction — cancelled between 12 and 48 hours before departure.' }
        : { pct: 75, ruleApplied: 'Simulated rule: 75% deduction — cancelled less than 12 hours before departure.' };

  const deductionP = paise(Math.round((basisP * pct) / 100));
  const refundP = paise(basisP - deductionP);

  const charge: CancellationCharge = {
    deductionP,
    refundP,
    ruleApplied,
  };

  const cancellationId: DemoId<'cancel'> = demoId('cancel', idempotencyKey);
  const cancellation: Cancellation = {
    id: cancellationId,
    idempotencyKey,
    bookingId: bookingId as DemoId<'booking'>,
    state,
    passengerIds: cancelledPassengerIds as unknown as DemoId<'passenger'>[],
    charge,
    requestedAt: now,
  };

  const refund: Refund = {
    id: demoId('refund', idempotencyKey),
    bookingId: bookingId as DemoId<'booking'>,
    state: 'REFUND_REQUESTED',
    amountP: refundP,
    destinationMasked: 'Bank Account ••4821',
    timeline: [
      { state: 'REFUND_REQUESTED', at: now, expectedBy: null },
      { state: 'REFUND_APPROVED', at: null, expectedBy: 'under 2 hours' },
      { state: 'BANK_PROCESSING', at: null, expectedBy: '1–2 business days' },
      { state: 'REFUNDED', at: null, expectedBy: 'by 29 Aug' },
    ],
  };

  return Response.json(
    apiOk(
      {
        cancellation,
        refund,
      },
      meta,
    ),
  );
}
