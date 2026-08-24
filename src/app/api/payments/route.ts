import { z } from 'zod';

import { isMoneyAtRisk, type BookingState } from '@/domain/booking/machine';
import { PAYMENT_METHODS, type PaymentAttempt } from '@/domain/booking/types';
import { clockInstant } from '@/domain/rail/service';
import { apiFail, apiOk } from '@/domain/shared/envelope';
import { demoId, isDemoId, type Paise } from '@/domain/shared/primitives';
import { SCENARIO_IDS, freshSession, type ScenarioId } from '@/mocks/scenarios/types';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';

const PaymentRequestSchema = z.object({
  draftId: z.string().refine((val) => isDemoId(val)),
  idempotencyKey: z.string().min(1, 'Idempotency key is required'),
  method: z.enum(PAYMENT_METHODS),
  amountP: z.number().int().positive().optional(),
  session: z.object({ scenarioId: z.enum(SCENARIO_IDS), clockMin: z.number().int().min(0) }).optional(),
});

function deriveTransactionRef(idempotencyKey: string): string {
  let hash = 0;
  for (let i = 0; i < idempotencyKey.length; i++) {
    hash = (hash * 31 + idempotencyKey.charCodeAt(i)) >>> 0;
  }
  const part1 = String((hash % 9000) + 1000);
  const part2 = String(((hash >> 3) % 9000) + 1000);
  const part3 = String(((hash >> 7) % 9000) + 1000);
  const part4 = String(((hash >> 11) % 9000) + 1000);
  return `TXN ${part1} ${part2} ${part3} ${part4}`;
}

export function evaluatePaymentOutcome(scenarioId: ScenarioId, clockMin: number): BookingState {
  const script = SCENARIOS[scenarioId].payment;
  if (script.outcome === 'success') return 'CONFIRMED';
  if (script.outcome === 'failed_then_success') return clockMin > 0 ? 'CONFIRMED' : 'PAYMENT_FAILED';
  if (script.outcome === 'inventory_lost') return 'INVENTORY_LOST';
  if (script.outcome === 'unknown') {
    if (clockMin >= script.reconcileAfterMin) {
      return script.resolvesTo;
    }
    return clockMin > 0 ? 'RECONCILING' : 'PAYMENT_UNKNOWN';
  }
  return 'CONFIRMED';
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = PaymentRequestSchema.safeParse(body);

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
          message: 'Invalid payment attempt details.',
          recoverable: true,
        },
        meta,
      ),
      { status: 400 },
    );
  }

  const { draftId, idempotencyKey, method, amountP = 215000 } = parsed.data;
  const transactionRef = deriveTransactionRef(idempotencyKey);
  const state = evaluatePaymentOutcome(session.scenarioId, session.clockMin);

  const attempt: PaymentAttempt = {
    id: demoId('pay', draftId.replace(/^demo_/, '')),
    idempotencyKey,
    draftId: draftId as import('@/domain/shared/primitives').DemoId<'draft'>,
    method,
    amountP: amountP as Paise,
    transactionRef,
    at: now,
  };

  const responsePayload = {
    attempt,
    state,
    transactionRef,
    idempotencyKey,
    doNotPayAgain: isMoneyAtRisk(state),
  };

  return Response.json(apiOk(responsePayload, meta));
}
