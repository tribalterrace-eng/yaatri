import { z } from 'zod';

import type { AssistantContext, AssistantResponse, NavigationIntent } from '@/domain/assistant/types';
import { clockInstant } from '@/domain/rail/service';
import { apiFail, apiOk } from '@/domain/shared/envelope';
import { formatINR, formatTimeIST, isDemoId } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { SCENARIO_IDS, freshSession } from '@/mocks/scenarios/types';

const AssistantContextSchema = z.object({
  locale: z.enum(['en', 'hi', 'hinglish']),
  route: z.string(),
  journeyId: z.string().nullable().optional(),
  draftId: z.string().nullable().optional(),
  allowedTools: z.array(z.string()).default([]),
});

const AssistantRequestSchema = z.object({
  message: z.string().min(1, 'Message is required'),
  context: AssistantContextSchema,
  session: z.object({ scenarioId: z.enum(SCENARIO_IDS), clockMin: z.number().int().min(0) }).optional(),
  demoJourneyActive: z.boolean().default(true),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = AssistantRequestSchema.safeParse(body);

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
          message: 'Invalid assistant context or message.',
          recoverable: true,
        },
        meta,
      ),
      { status: 400 },
    );
  }

  const { message, context, demoJourneyActive } = parsed.data;
  const sanitizedContext: AssistantContext = {
    locale: context.locale,
    route: context.route,
    journeyId: context.journeyId && isDemoId(context.journeyId) ? (context.journeyId as import('@/domain/shared/primitives').DemoId<'journey'>) : null,
    draftId: context.draftId && isDemoId(context.draftId) ? (context.draftId as import('@/domain/shared/primitives').DemoId<'draft'>) : null,
    allowedTools: [], // Deliberately empty for safety
  };

  const frontend = getDemoFrontendState({
    session,
    draft: null,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
  });

  const query = message.toLowerCase().trim();
  let response: AssistantResponse;

  if (query.includes('rac') || query.includes('आरएसी')) {
    response = {
      text: 'Aap board kar sakte hain. Chart banne tak berth badal sakti hai.',
      actions: [],
      fallback: true,
    };
  } else if (!demoJourneyActive || frontend.kind !== 'ready') {
    response = {
      text: 'Abhi koi active journey nahi hai. Plan se ek journey shuru kijiye, phir live status, khana aur refund ke jawab yahan milenge.',
      actions: [],
      fallback: true,
    };
  } else if (query.includes('late') || query.includes('delay') || query.includes('status') || query.includes('kahan')) {
    const { trainNumber, snapshot } = frontend.activeJourney;
    const delay = snapshot.delayMin.value;
    const nextStop = snapshot.nextStop.value;
    const delayText = delay > 0 ? `${trainNumber} is running ${delay} minutes late.` : `${trainNumber} is on time.`;
    const stopText = nextStop ? ` Next stop ${nextStop.stationName}, ETA ${formatTimeIST(nextStop.expected)}.` : '';
    const action: NavigationIntent = {
      kind: 'live',
      label: 'View live status',
      journeyId: sanitizedContext.journeyId ?? frontend.activeJourney.id,
    };
    response = {
      text: `${delayText}${stopText}`,
      actions: [action],
      fallback: true,
    };
  } else if (query.includes('khana') || query.includes('food') || query.includes('meal') || query.includes('order')) {
    const cutoff = frontend.activeJourney.snapshot.foodCutoffMin;
    const text =
      cutoff !== null
        ? `Haan. Order karne ke liye ${cutoff} minutes bache hain.`
        : 'Abhi khana order karne ka eligible stop nahi hai. Food screen kholo aur eligibility dekho.';
    const action: NavigationIntent = {
      kind: 'food',
      label: 'See food options',
      journeyId: sanitizedContext.journeyId ?? frontend.activeJourney.id,
    };
    response = {
      text,
      actions: [action],
      fallback: true,
    };
  } else if (query.includes('payment') || query.includes('kat gaya') || query.includes('paisa') || query.includes('kat')) {
    const { title, meaning, doNotPayAgain } = frontend.payment;
    const text = doNotPayAgain ? `${title}. ${meaning} Dobara pay mat kijiye.` : `${title}. ${meaning}`;
    const action: NavigationIntent = {
      kind: 'recovery',
      label: 'Check payment status',
      draftId: sanitizedContext.draftId ?? undefined,
    };
    response = {
      text,
      actions: [action],
      fallback: true,
    };
  } else if (query.includes('refund') || query.includes('wapas')) {
    const refund = frontend.refund;
    if (!refund) {
      response = { text: 'Abhi koi refund pending nahi hai.', actions: [], fallback: true };
    } else {
      const expectedBy = refund.timeline.at(-1)?.expectedBy ?? 'update pending';
      const action: NavigationIntent = {
        kind: 'refund',
        label: 'See refund timeline',
        journeyId: sanitizedContext.journeyId ?? frontend.activeJourney.id,
      };
      response = {
        text: `${formatINR(refund.amountP)} requested. Expected by ${expectedBy}.`,
        actions: [action],
        fallback: true,
      };
    }
  } else {
    response = {
      text: 'Aap journey, payment recovery, live train status, khana aur refund ke baare mein pooch sakte hain.',
      actions: [],
      fallback: true,
    };
  }

  return Response.json(apiOk(response, meta));
}
