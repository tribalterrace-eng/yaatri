import { clockInstant } from '@/domain/rail/service';
import { isMoneyAtRisk } from '@/domain/booking/machine';
import { apiFail, apiOk } from '@/domain/shared/envelope';
import { freshSession, SCENARIO_IDS, type ScenarioId } from '@/mocks/scenarios/types';
import { evaluatePaymentOutcome } from '../route';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ idempotencyKey: string }> },
) {
  const { idempotencyKey } = await params;
  if (!idempotencyKey) {
    const session = freshSession();
    return Response.json(
      apiFail(
        { code: 'VALIDATION_FAILED', message: 'Missing idempotency key.', recoverable: false },
        { source: 'simulated', updatedAt: clockInstant(session) },
      ),
      { status: 400 },
    );
  }

  const url = new URL(request.url);
  const scenarioParam = url.searchParams.get('scenarioId');
  const clockMinParam = url.searchParams.get('clockMin');

  const scenarioId: ScenarioId = scenarioParam && (SCENARIO_IDS as readonly string[]).includes(scenarioParam)
    ? (scenarioParam as ScenarioId)
    : 'payment_unknown_reconciled_confirmed';
  const clockMin = clockMinParam ? Math.max(0, parseInt(clockMinParam, 10) || 0) : 0;

  const session = { ...freshSession(scenarioId), clockMin };
  const now = clockInstant(session);
  const meta = { source: 'simulated' as const, updatedAt: now };

  const state = evaluatePaymentOutcome(scenarioId, clockMin);

  return Response.json(
    apiOk(
      {
        idempotencyKey,
        state,
        atRisk: isMoneyAtRisk(state),
        reconciled: state === 'CONFIRMED' || state === 'REFUND_PENDING',
      },
      meta,
    ),
  );
}
