import type { StayOption } from '@/domain/stay/types';
import type { DemoId, Paise } from '@/domain/shared/primitives';

export const SEEDED_STAYS: readonly StayOption[] = [
  {
    id: 'stay_ndls_retiring_1' as DemoId<'stay'>,
    name: 'Executive AC Retiring Room',
    kind: 'retiring_room',
    stationCode: 'NDLS',
    distanceMeters: 50,
    rating: 4.6,
    pricePerSlotP: 120000 as Paise, // ₹1,200
    slotDurationHours: 12,
    availableSlots: 4,
    amenities: [
      { id: 'ac', name: 'Air Conditioning', iconName: 'TemperatureIcon' },
      { id: 'wifi', name: 'High-speed Wi-Fi', iconName: 'SupportIcon' },
      { id: 'linen', name: 'Fresh Bed Linen', iconName: 'LinenIcon' },
    ],
  },
  {
    id: 'stay_ndls_lounge_1' as DemoId<'stay'>,
    name: 'Station Executive Lounge',
    kind: 'lounge',
    stationCode: 'NDLS',
    distanceMeters: 20,
    rating: 4.8,
    pricePerSlotP: 35000 as Paise, // ₹350
    slotDurationHours: 3,
    availableSlots: 18,
    amenities: [
      { id: 'buffet', name: 'Buffet Meals', iconName: 'FoodIcon' },
      { id: 'recline', name: 'Reclining Chairs', iconName: 'BerthIcon' },
      { id: 'shower', name: 'Shower Facility', iconName: 'WaterIcon' },
    ],
  },
  {
    id: 'stay_bct_dorm_1' as DemoId<'stay'>,
    name: 'Classic Pod Dormitory',
    kind: 'dormitory',
    stationCode: 'BCT',
    distanceMeters: 80,
    rating: 4.3,
    pricePerSlotP: 45000 as Paise, // ₹450
    slotDurationHours: 6,
    availableSlots: 9,
    amenities: [
      { id: 'locker', name: 'Secure Luggage Locker', iconName: 'SecurityIcon' },
      { id: 'charging', name: 'Personal Charging Point', iconName: 'SupportIcon' },
    ],
  },
];
