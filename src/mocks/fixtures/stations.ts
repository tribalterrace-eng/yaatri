/**
 * Yaatri — deterministic station fixtures.
 * 20 real Indian railway stations covering four corridors:
 * Pune↔Mumbai, Pune→Delhi, Delhi→Jaipur, Mumbai→Ahmedabad.
 */

import { demoId } from '../../domain/shared/primitives';
import type { Station } from '../../domain/rail/types';

export const STATIONS: readonly Station[] = [
  // Pune-Mumbai corridor
  {
    id: demoId('station', 'PUNE'),
    code: 'PUNE',
    name: 'Pune Jn',
    nameHi: 'पुणे जंक्शन',
    city: 'Pune',
  },
  {
    id: demoId('station', 'LNL'),
    code: 'LNL',
    name: 'Lonavala',
    nameHi: 'लोनावला',
    city: 'Lonavala',
  },
  {
    id: demoId('station', 'KYN'),
    code: 'KYN',
    name: 'Kalyan Jn',
    nameHi: 'कल्याण जंक्शन',
    city: 'Kalyan',
  },
  {
    id: demoId('station', 'TNA'),
    code: 'TNA',
    name: 'Thane',
    nameHi: 'ठाणे',
    city: 'Thane',
  },
  {
    id: demoId('station', 'BVI'),
    code: 'BVI',
    name: 'Borivali',
    nameHi: 'बोरिवली',
    city: 'Mumbai',
  },
  {
    id: demoId('station', 'DR'),
    code: 'DR',
    name: 'Dadar',
    nameHi: 'दादर',
    city: 'Mumbai',
  },
  {
    id: demoId('station', 'CSMT'),
    code: 'CSMT',
    name: 'Mumbai CSMT',
    nameHi: 'मुंबई सीएसएमटी',
    city: 'Mumbai',
  },
  {
    id: demoId('station', 'BCT'),
    code: 'BCT',
    name: 'Mumbai Central',
    nameHi: 'मुंबई सेंट्रल',
    city: 'Mumbai',
  },

  // Pune-Delhi corridor (via Daund/Kota route)
  {
    id: demoId('station', 'DDN'),
    code: 'DDN',
    name: 'Daund Jn',
    nameHi: 'दौंड जंक्शन',
    city: 'Daund',
  },
  {
    id: demoId('station', 'KOTA'),
    code: 'KOTA',
    name: 'Kota Jn',
    nameHi: 'कोटा जंक्शन',
    city: 'Kota',
  },
  {
    id: demoId('station', 'RTM'),
    code: 'RTM',
    name: 'Ratlam Jn',
    nameHi: 'रतलाम जंक्शन',
    city: 'Ratlam',
  },
  {
    id: demoId('station', 'MTJ'),
    code: 'MTJ',
    name: 'Mathura Jn',
    nameHi: 'मथुरा जंक्शन',
    city: 'Mathura',
  },
  {
    id: demoId('station', 'NDLS'),
    code: 'NDLS',
    name: 'New Delhi',
    nameHi: 'नई दिल्ली',
    city: 'Delhi',
  },
  {
    id: demoId('station', 'NZM'),
    code: 'NZM',
    name: 'Hazrat Nizamuddin',
    nameHi: 'हज़रत निज़ामुद्दीन',
    city: 'Delhi',
  },

  // Delhi-Jaipur corridor
  {
    id: demoId('station', 'GGN'),
    code: 'GGN',
    name: 'Gurgaon',
    nameHi: 'गुड़गांव',
    city: 'Gurgaon',
  },
  {
    id: demoId('station', 'AWR'),
    code: 'AWR',
    name: 'Alwar Jn',
    nameHi: 'अलवर जंक्शन',
    city: 'Alwar',
  },
  {
    id: demoId('station', 'JP'),
    code: 'JP',
    name: 'Jaipur Jn',
    nameHi: 'जयपुर जंक्शन',
    city: 'Jaipur',
  },

  // Mumbai-Ahmedabad corridor
  {
    id: demoId('station', 'BRC'),
    code: 'BRC',
    name: 'Vadodara Jn',
    nameHi: 'वडोदरा जंक्शन',
    city: 'Vadodara',
  },
  {
    id: demoId('station', 'ST'),
    code: 'ST',
    name: 'Surat',
    nameHi: 'सूरत',
    city: 'Surat',
  },
  {
    id: demoId('station', 'ADI'),
    code: 'ADI',
    name: 'Ahmedabad Jn',
    nameHi: 'अहमदाबाद जंक्शन',
    city: 'Ahmedabad',
  },
];
