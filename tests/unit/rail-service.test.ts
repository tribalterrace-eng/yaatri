import { describe, expect, it } from 'vitest';

import { POST as quote } from '@/app/api/quotes/route';
import { POST as search } from '@/app/api/journeys/search/route';
import {
  quoteFor,
  searchJourneys,
  searchStations,
  stationByCode,
} from '@/domain/rail/service';
import { freshSession } from '@/mocks/scenarios/types';

const request = {
  from: 'BCT',
  to: 'NDLS',
  date: '2026-08-24',
  trainClass: '3A' as const,
  quota: 'GN' as const,
  passengers: 1,
};

describe('rail service', () => {
  it('returns byte-identical results for the same selection and demo clock', () => {
    const session = freshSession('rac_to_confirmed');

    expect(searchJourneys(request, session)).toEqual(searchJourneys(request, session));
  });

  it('only returns trains that visit both stations in the requested direction', () => {
    const results = searchJourneys({ ...request, from: 'NDLS', to: 'BCT' }, freshSession());

    expect(results).toEqual([]);
  });

  it('excludes trains that do not run on the requested weekday', () => {
    const results = searchJourneys(
      { ...request, from: 'NDLS', to: 'JP', date: '2026-08-30', trainClass: 'CC' },
      freshSession(),
    );

    expect(results).toEqual([]);
  });

  it('attaches an honest confidence and basis to every RAC or WL result', () => {
    const results = searchJourneys(request, freshSession('rac_to_confirmed'));

    for (const result of results) {
      if (result.availability.value.kind === 'RAC' || result.availability.value.kind === 'WL') {
        expect(result.availability.confidence).toBeDefined();
        expect(result.availability.basis).toBe(
          "Based on this train's last 30 days at this quota. Simulated.",
        );
      }
    }
  });

  it('derives an all-integer fare quote for a route segment', () => {
    const train = searchJourneys(request, freshSession())[0].train;
    const value = quoteFor({ trainId: train.id, selection: request }, freshSession());

    expect(Number.isInteger(value.perPassenger.baseFareP)).toBe(true);
    expect(Number.isInteger(value.perPassenger.totalP)).toBe(true);
    expect(Number.isInteger(value.totalP)).toBe(true);
    expect(value.totalP).toBe(value.perPassenger.totalP);
  });

  it('gives a different deterministic quote id when passenger count changes', () => {
    const train = searchJourneys(request, freshSession())[0].train;
    const onePassenger = quoteFor({ trainId: train.id, selection: request }, freshSession());
    const twoPassengers = quoteFor(
      { trainId: train.id, selection: { ...request, passengers: 2 } },
      freshSession(),
    );

    expect(twoPassengers.id).not.toBe(onePassenger.id);
    expect(twoPassengers.totalP).toBe(onePassenger.totalP * 2);
  });

  it('matches station names, codes, and Hindi names without case sensitivity', () => {
    expect(searchStations('pune')).toContainEqual(stationByCode('PUNE'));
    expect(searchStations('ndls')).toContainEqual(stationByCode('NDLS'));
    expect(searchStations('नई दिल्ली')).toContainEqual(stationByCode('NDLS'));
  });
});

describe('rail API validation', () => {
  it('returns the standard recoverable validation envelope for an invalid search', async () => {
    const response = await search(
      new Request('http://localhost/api/journeys/search', {
        method: 'POST',
        body: JSON.stringify({ ...request, from: 'BCT', to: 'BCT' }),
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      error: { code: 'VALIDATION_FAILED', recoverable: true },
      meta: { source: 'simulated' },
    });
  });

  it('returns the standard recoverable validation envelope for an invalid quote', async () => {
    const response = await quote(
      new Request('http://localhost/api/quotes', {
        method: 'POST',
        body: JSON.stringify({ trainId: 'not-a-demo-id', selection: request }),
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      error: { code: 'VALIDATION_FAILED', recoverable: true },
      meta: { source: 'simulated' },
    });
  });
});
