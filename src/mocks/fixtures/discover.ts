import type { DestinationAttraction, TourismPackage } from '@/domain/discover/types';
import type { DemoId, Paise } from '@/domain/shared/primitives';

export const SEEDED_ATTRACTIONS: readonly DestinationAttraction[] = [
  {
    id: 'attr_gate_of_india',
    name: 'Gateway of India & Colaba',
    description: 'Iconic 20th-century basalt arch overlooking the Arabian Sea, vibrant street markets, and historical promenades.',
    nearestStation: 'CSMT',
    distanceKm: 2.8,
    category: 'heritage',
  },
  {
    id: 'attr_marine_drive',
    name: 'Marine Drive & Chowpatty',
    description: 'The Queens Necklace crescent boulevard famed for sea breezes, Mumbai street food, and sunset views.',
    nearestStation: 'BCT',
    distanceKm: 3.5,
    category: 'nature',
  },
  {
    id: 'attr_red_fort',
    name: 'Red Fort & Chandni Chowk',
    description: 'Historic Mughal fort complex and the bustling culinary heart of Old Delhi with centuries-old sweetshops.',
    nearestStation: 'NDLS',
    distanceKm: 4.2,
    category: 'heritage',
  },
  {
    id: 'attr_qutub_minar',
    name: 'Qutub Minar & Mehrauli',
    description: 'UNESCO World Heritage 73m victory tower and intricate Afghan-Indian stone carvings.',
    nearestStation: 'NDLS',
    distanceKm: 14.0,
    category: 'heritage',
  },
  {
    id: 'attr_sabarmati_ashram',
    name: 'Sabarmati Ashram',
    description: 'The tranquil riverside headquarters of Mahatma Gandhis freedom movement on the banks of Sabarmati.',
    nearestStation: 'ADI',
    distanceKm: 5.0,
    category: 'spiritual',
  },
];

export const SEEDED_PACKAGES: readonly TourismPackage[] = [
  {
    id: 'pkg_bharat_gaurav_1' as DemoId<'package'>,
    title: 'Bharat Gaurav Heritage Circuit',
    durationDays: 5,
    originStation: 'NDLS',
    destinationStation: 'BCT',
    includesHotel: true,
    includesMeals: true,
    startingFareP: 1850000 as Paise, // ₹18,500
  },
  {
    id: 'pkg_golden_triangle' as DemoId<'package'>,
    title: 'Golden Triangle Rail Splendour',
    durationDays: 4,
    originStation: 'NDLS',
    destinationStation: 'NDLS',
    includesHotel: true,
    includesMeals: true,
    startingFareP: 1420000 as Paise, // ₹14,200
  },
  {
    id: 'pkg_gujarat_heritage' as DemoId<'package'>,
    title: 'Royal Gujarat & Somnath Pilgrim Tour',
    durationDays: 6,
    originStation: 'ADI',
    destinationStation: 'ADI',
    includesHotel: true,
    includesMeals: true,
    startingFareP: 2200000 as Paise, // ₹22,000
  },
];
