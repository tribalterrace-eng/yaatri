/**
 * Yaatri — fixture validation tests.
 *
 * Validates:
 * - Every station code referenced by trains exists in STATIONS
 * - Train stop offsets strictly increase and are internally consistent
 * - Food outlet stations exist and referenced items exist
 * - All ids start with "demo_"
 * - Minimum counts: >= 18 stations, >= 10 trains, exactly 12 food items
 */

import { describe, it, expect } from 'vitest';
import { STATIONS } from '../../src/mocks/fixtures/stations';
import { TRAINS } from '../../src/mocks/fixtures/trains';
import { FOOD_ITEMS, FOOD_OUTLETS } from '../../src/mocks/fixtures/food';

describe('Fixture validation', () => {
  describe('Stations', () => {
    it('should have at least 18 stations', () => {
      expect(STATIONS.length).toBeGreaterThanOrEqual(18);
    });

    it('should have all ids starting with demo_', () => {
      STATIONS.forEach((station) => {
        expect(station.id).toMatch(/^demo_station_/);
      });
    });

    it('should have unique codes', () => {
      const codes = STATIONS.map((s) => s.code);
      const unique = new Set(codes);
      expect(unique.size).toBe(codes.length);
    });
  });

  describe('Trains', () => {
    it('should have at least 10 trains', () => {
      expect(TRAINS.length).toBeGreaterThanOrEqual(10);
    });

    it('should have all ids starting with demo_', () => {
      TRAINS.forEach((train) => {
        expect(train.id).toMatch(/^demo_train_/);
      });
    });

    it('should have unique numbers', () => {
      const numbers = TRAINS.map((t) => t.number);
      const unique = new Set(numbers);
      expect(unique.size).toBe(numbers.length);
    });

    it('should reference only existing stations', () => {
      const stationCodes = new Set(STATIONS.map((s) => s.code));

      TRAINS.forEach((train) => {
        train.stops.forEach((stop) => {
          expect(stationCodes.has(stop.stationCode)).toBe(true);
        });
      });
    });

    it('should have stops in each train (4-7 stops)', () => {
      TRAINS.forEach((train) => {
        expect(train.stops.length).toBeGreaterThanOrEqual(4);
        expect(train.stops.length).toBeLessThanOrEqual(7);
      });
    });

    it('should have strictly increasing offsets within each train', () => {
      TRAINS.forEach((train) => {
        const stops = train.stops;

        // First stop should have null arrival and 0 departure
        expect(stops[0].arrivalOffsetMin).toBeNull();
        expect(stops[0].departureOffsetMin).toBe(0);

        // Last stop should have null departure
        expect(stops[stops.length - 1].departureOffsetMin).toBeNull();

        // Middle stops should have increasing offsets
        for (let i = 1; i < stops.length; i++) {
          const prev = stops[i - 1];
          const curr = stops[i];

          // Arrival > previous departure
          if (prev.departureOffsetMin !== null && curr.arrivalOffsetMin !== null) {
            expect(curr.arrivalOffsetMin).toBeGreaterThan(prev.departureOffsetMin);
          }

          // Departure = arrival + halt (for non-terminus stops)
          if (curr.arrivalOffsetMin !== null && curr.departureOffsetMin !== null) {
            expect(curr.departureOffsetMin).toBe(curr.arrivalOffsetMin + curr.haltMin);
          }
        }
      });
    });

    it('should have plausible halt times (2-10 minutes for intermediate stops)', () => {
      TRAINS.forEach((train) => {
        // Skip origin (has 0 halt) and terminus (has 0 halt)
        for (let i = 1; i < train.stops.length - 1; i++) {
          const stop = train.stops[i];
          expect(stop.haltMin).toBeGreaterThanOrEqual(2);
          expect(stop.haltMin).toBeLessThanOrEqual(10);
        }
      });
    });

    it('should have increasing distance along each route', () => {
      TRAINS.forEach((train) => {
        for (let i = 1; i < train.stops.length; i++) {
          expect(train.stops[i].distanceKm).toBeGreaterThan(train.stops[i - 1].distanceKm);
        }
      });
    });

    it('should have departure time in HH:mm format', () => {
      TRAINS.forEach((train) => {
        expect(train.departsAt).toMatch(/^\d{2}:\d{2}$/);
        const [h, m] = train.departsAt.split(':').map(Number);
        expect(h).toBeGreaterThanOrEqual(0);
        expect(h).toBeLessThan(24);
        expect(m).toBeGreaterThanOrEqual(0);
        expect(m).toBeLessThan(60);
      });
    });

    it('should have valid classes', () => {
      const validClasses = ['SL', '3A', '2A', '1A', 'CC', 'EC'];
      TRAINS.forEach((train) => {
        train.classes.forEach((cls) => {
          expect(validClasses).toContain(cls);
        });
      });
    });

    it('should have valid run days', () => {
      const validDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
      TRAINS.forEach((train) => {
        train.runsOn.forEach((day) => {
          expect(validDays).toContain(day);
        });
      });
    });
  });

  describe('Food items', () => {
    it('should have exactly 12 items', () => {
      expect(FOOD_ITEMS.length).toBe(12);
    });

    it('should have all ids starting with demo_', () => {
      FOOD_ITEMS.forEach((item) => {
        expect(item.id).toMatch(/^demo_food_/);
      });
    });

    it('should have unique ids', () => {
      const ids = FOOD_ITEMS.map((i) => i.id);
      const unique = new Set(ids);
      expect(unique.size).toBe(ids.length);
    });

    it('should have valid categories', () => {
      const validCategories = ['main', 'breakfast', 'snacks', 'beverages', 'desserts'];
      FOOD_ITEMS.forEach((item) => {
        expect(validCategories).toContain(item.category);
      });
    });

    it('should have positive prices', () => {
      FOOD_ITEMS.forEach((item) => {
        expect(item.priceP).toBeGreaterThan(0);
      });
    });

    it('should have image filenames from manifest', () => {
      const validImages = [
        'veg-thali.webp',
        'paneer-butter-masala-rice.webp',
        'chicken-biryani-raita.webp',
        'masala-dosa-sambar-chutney.webp',
        'aloo-paratha-curd-pickle.webp',
        'poha-peanuts.webp',
        'veg-sandwich.webp',
        'samosa-chutney.webp',
        'masala-chai.webp',
        'filter-coffee.webp',
        'mix-veg-cutlet.webp',
        'chocolate-pastry.webp',
      ];

      FOOD_ITEMS.forEach((item) => {
        expect(validImages).toContain(item.image);
      });
    });

    it('should have each image used exactly once', () => {
      const images = FOOD_ITEMS.map((i) => i.image);
      const unique = new Set(images);
      expect(unique.size).toBe(images.length);
    });
  });

  describe('Food outlets', () => {
    it('should have all ids starting with demo_', () => {
      FOOD_OUTLETS.forEach((outlet) => {
        expect(outlet.id).toMatch(/^demo_outlet_/);
      });
    });

    it('should reference only existing stations', () => {
      const stationCodes = new Set(STATIONS.map((s) => s.code));

      FOOD_OUTLETS.forEach((outlet) => {
        expect(stationCodes.has(outlet.stationCode)).toBe(true);
      });
    });

    it('should reference only existing food items', () => {
      const foodIds = new Set(FOOD_ITEMS.map((i) => i.id));

      FOOD_OUTLETS.forEach((outlet) => {
        outlet.items.forEach((itemId) => {
          expect(foodIds.has(itemId)).toBe(true);
        });
      });
    });

    it('should have 6-9 items per outlet', () => {
      FOOD_OUTLETS.forEach((outlet) => {
        expect(outlet.items.length).toBeGreaterThanOrEqual(6);
        expect(outlet.items.length).toBeLessThanOrEqual(9);
      });
    });

    it('should have rating between 3.9 and 4.5', () => {
      FOOD_OUTLETS.forEach((outlet) => {
        expect(outlet.rating).toBeGreaterThanOrEqual(3.9);
        expect(outlet.rating).toBeLessThanOrEqual(4.5);
      });
    });

    it('should have unique items per outlet (no duplicates)', () => {
      FOOD_OUTLETS.forEach((outlet) => {
        const ids = outlet.items;
        const unique = new Set(ids);
        expect(unique.size).toBe(ids.length);
      });
    });
  });

  describe('Cross-fixture consistency', () => {
    it('should have food delivery only at major junctions', () => {
      const majorJunctions = new Set(['KOTA', 'RTM', 'BRC', 'ST', 'DR', 'KYN', 'MTJ', 'JP', 'AWR']);

      TRAINS.forEach((train) => {
        train.stops.forEach((stop) => {
          if (stop.foodDelivery) {
            expect(majorJunctions.has(stop.stationCode)).toBe(true);
          }
        });
      });
    });

    it('should have outlets only at stations with food delivery trains', () => {
      const foodDeliveryStations = new Set<string>();

      TRAINS.forEach((train) => {
        train.stops.forEach((stop) => {
          if (stop.foodDelivery) {
            foodDeliveryStations.add(stop.stationCode);
          }
        });
      });

      FOOD_OUTLETS.forEach((outlet) => {
        expect(foodDeliveryStations.has(outlet.stationCode)).toBe(true);
      });
    });
  });
});
