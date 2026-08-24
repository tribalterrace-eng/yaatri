import { clockInstant, searchStations } from '@/domain/rail/service';
import { apiOk } from '@/domain/shared/envelope';
import { freshSession } from '@/mocks/scenarios/types';

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q') ?? '';
  const session = freshSession();
  return Response.json(apiOk(searchStations(query), { source: 'simulated', updatedAt: clockInstant(session) }));
}
