import { describe, expect, it } from 'vitest';

import { GET as getStations } from '@/app/api/stations/route';
import { POST as searchJourneys } from '@/app/api/journeys/search/route';
import { POST as quoteRoute } from '@/app/api/quotes/route';
import { POST as createDraft } from '@/app/api/drafts/route';
import { POST as processPayment } from '@/app/api/payments/route';
import { GET as getPaymentStatus } from '@/app/api/payments/[idempotencyKey]/route';
import { POST as previewCancellation } from '@/app/api/cancellations/preview/route';
import { POST as executeCancellation } from '@/app/api/cancellations/route';
import { POST as assistantRoute } from '@/app/api/assistant/route';

import { demoId } from '@/domain/shared/primitives';

describe('Backend API Routes Suite', () => {
  describe('GET /api/stations', () => {
    it('returns matching stations for a valid query string', async () => {
      const req = new Request('http://localhost:3000/api/stations?q=MUM');
      const res = await getStations(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.data.length).toBeGreaterThan(0);
      expect(json.data[0].name).toContain('Mumbai');
      expect(json.meta.source).toBe('simulated');
    });
  });

  describe('POST /api/journeys/search', () => {
    it('rejects search when origin equals destination', async () => {
      const req = new Request('http://localhost:3000/api/journeys/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'BCT',
          to: 'BCT',
          date: '2026-08-24',
          trainClass: '3A',
          quota: 'GN',
          passengers: 1,
        }),
      });
      const res = await searchJourneys(req);
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.ok).toBe(false);
      expect(json.error.code).toBe('VALIDATION_FAILED');
    });

    it('returns journeys with availability and fare per passenger for valid search', async () => {
      const req = new Request('http://localhost:3000/api/journeys/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'BCT',
          to: 'NDLS',
          date: '2026-08-24',
          trainClass: '3A',
          quota: 'GN',
          passengers: 1,
        }),
      });
      const res = await searchJourneys(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.data.length).toBeGreaterThan(0);
      expect(json.data[0].train.number).toBe('12951');
    });
  });

  describe('POST /api/quotes', () => {
    it('returns fare quote breakdown for a valid train and selection', async () => {
      const req = new Request('http://localhost:3000/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trainId: 'demo_train_12951',
          selection: {
            from: 'BCT',
            to: 'NDLS',
            date: '2026-08-24',
            trainClass: '3A',
            quota: 'GN',
            passengers: 1,
          },
        }),
      });
      const res = await quoteRoute(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.data.totalP).toBeGreaterThan(0);
      expect(json.data.perPassenger.baseFareP).toBeGreaterThan(0);
    });
  });

  describe('POST /api/drafts', () => {
    it('creates an idempotent draft with deterministic draft id and attached quote', async () => {
      const req = new Request('http://localhost:3000/api/drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selection: {
            from: 'BCT',
            to: 'NDLS',
            date: '2026-08-24',
            trainClass: '3A',
            quota: 'GN',
            passengers: 1,
          },
          trainId: 'demo_train_12951',
          passengers: [
            {
              id: 'demo_passenger_1',
              name: 'Asha Rao',
              age: 28,
              gender: 'female',
              berthPreference: 'lower',
              nationality: 'IN',
              isInfant: false,
            },
          ],
          boardingPoint: 'BCT',
          contactMobileMasked: '+91 ••••• ••342',
        }),
      });
      const res = await createDraft(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.data.id).toBe('demo_draft_12951-2026-08-24-3a-gn');
      expect(json.data.state).toBe('QUOTED');
      expect(json.data.quote).not.toBeNull();
    });
  });

  describe('POST /api/payments and GET /api/payments/[idempotencyKey]', () => {
    it('processes payment attempt and yields honest payment unknown state under uncertainty', async () => {
      const req = new Request('http://localhost:3000/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draftId: 'demo_draft_12951-2026-08-24-3a-gn',
          idempotencyKey: 'idem_key_payment_unknown_001',
          method: 'upi',
          amountP: 215000,
          session: {
            scenarioId: 'payment_unknown_reconciled_confirmed',
            clockMin: 0,
          },
        }),
      });
      const res = await processPayment(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.data.state).toBe('PAYMENT_UNKNOWN');
      expect(json.data.doNotPayAgain).toBe(true);
      expect(json.data.transactionRef).toContain('TXN');
    });

    it('reconciles status on GET /api/payments/[idempotencyKey] after clock advances', async () => {
      const req = new Request('http://localhost:3000/api/payments/idem_key_payment_unknown_001?scenarioId=payment_unknown_reconciled_confirmed&clockMin=3');
      const res = await getPaymentStatus(req, {
        params: Promise.resolve({ idempotencyKey: 'idem_key_payment_unknown_001' }),
      });
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.data.state).toBe('CONFIRMED');
      expect(json.data.atRisk).toBe(false);
      expect(json.data.reconciled).toBe(true);
    });
  });

  describe('POST /api/cancellations/preview and /api/cancellations', () => {
    it('previews cancellation deductions accurately based on departure window', async () => {
      const req = new Request('http://localhost:3000/api/cancellations/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalPaidP: 200000,
          totalPassengers: 2,
          selectedCount: 1,
          departure: '2026-08-27T16:50:00+05:30', // > 48h away
        }),
      });
      const res = await previewCancellation(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.data.basisP).toBe(100000);
      expect(json.data.deductionP).toBe(25000); // 25%
      expect(json.data.refundP).toBe(75000); // 75%
      expect(json.data.ruleApplied).toContain('25%');
    });

    it('executes idempotent cancellation returning modified state and refund timeline', async () => {
      const req = new Request('http://localhost:3000/api/cancellations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: demoId('booking', '12951-cancel-test'),
          idempotencyKey: 'idem_cancel_001',
          cancelledPassengerIds: ['demo_passenger_1'],
          totalPaidP: 200000,
          totalPassengers: 2,
          departure: '2026-08-27T16:50:00+05:30',
        }),
      });
      const res = await executeCancellation(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.data.cancellation.state).toBe('PARTIALLY_CANCELLED');
      expect(json.data.refund.state).toBe('REFUND_REQUESTED');
      expect(json.data.refund.amountP).toBe(75000);
      expect(json.data.refund.timeline.length).toBe(4);
    });
  });

  describe('POST /api/assistant', () => {
    it('returns typed navigation actions for Hinglish food query without raw URLs', async () => {
      const req = new Request('http://localhost:3000/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Khana order kar sakta hoon?',
          context: {
            locale: 'hinglish',
            route: '/journey/demo_journey_booking-12951',
            journeyId: 'demo_journey_booking-12951',
            allowedTools: [],
          },
          session: {
            scenarioId: 'train_delayed_platform_unconfirmed',
            clockMin: 0,
          },
          demoJourneyActive: true,
        }),
      });
      const res = await assistantRoute(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.data.fallback).toBe(true);
      expect(json.data.text).toContain('Order karne ke liye');
      expect(json.data.actions.length).toBe(1);
      expect(json.data.actions[0].kind).toBe('food');
      expect('url' in json.data.actions[0]).toBe(false);
    });
  });
});
