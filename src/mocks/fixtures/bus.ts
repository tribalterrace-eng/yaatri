import type { BusConnection } from '@/domain/bus/types';
import type { DemoId, IsoInstant, Paise } from '@/domain/shared/primitives';

export const SEEDED_BUSES: readonly BusConnection[] = [
  {
    id: 'bus_ndls_shimla_1' as DemoId<'bus'>,
    operatorName: 'HRTC Himsuta Volvo Service',
    busType: 'volvo',
    pickupStationCode: 'NDLS',
    pickupPoint: 'Paharganj Railway Gate',
    dropPoint: 'Shimla ISBT',
    destinationCity: 'Shimla',
    departsAt: '2026-08-24T21:30:00+05:30' as IsoInstant,
    arrivesAt: '2026-08-25T06:30:00+05:30' as IsoInstant,
    durationMin: 540,
    availableSeats: 14,
    fareP: 95000 as Paise, // ₹950
  },
  {
    id: 'bus_bct_shirdi_1' as DemoId<'bus'>,
    operatorName: 'MSRTC Shivshahi AC Seater',
    busType: 'ac_seater',
    pickupStationCode: 'BCT',
    pickupPoint: 'Mumbai Central Bus Bay 3',
    dropPoint: 'Shirdi Temple Complex',
    destinationCity: 'Shirdi',
    departsAt: '2026-08-24T22:00:00+05:30' as IsoInstant,
    arrivesAt: '2026-08-25T04:45:00+05:30' as IsoInstant,
    durationMin: 405,
    availableSeats: 22,
    fareP: 62000 as Paise, // ₹620
  },
  {
    id: 'bus_adi_statue_1' as DemoId<'bus'>,
    operatorName: 'GSRTC Gurjarnagari Express',
    busType: 'seater',
    pickupStationCode: 'ADI',
    pickupPoint: 'Kalupur Station Front Circle',
    dropPoint: 'Statue of Unity Ekta Nagar',
    destinationCity: 'Ekta Nagar',
    departsAt: '2026-08-24T07:15:00+05:30' as IsoInstant,
    arrivesAt: '2026-08-24T11:00:00+05:30' as IsoInstant,
    durationMin: 225,
    availableSeats: 30,
    fareP: 28000 as Paise, // ₹280
  },
];
