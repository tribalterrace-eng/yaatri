/**
 * Yaatri — deterministic food fixtures.
 * 12 items from the WebP asset pack, and 4 outlets across major stations.
 */

import { demoId, rupees } from '../../domain/shared/primitives';
import type { FoodItem, FoodOutlet } from '../../domain/food/types';

export const FOOD_ITEMS: readonly FoodItem[] = [
  // Main courses
  {
    id: demoId('food', 'veg-thali'),
    name: 'Veg Thali',
    category: 'main',
    veg: true,
    priceP: rupees(180),
    image: 'veg-thali.webp',
  },
  {
    id: demoId('food', 'paneer-butter-masala-rice'),
    name: 'Paneer Butter Masala Rice',
    category: 'main',
    veg: true,
    priceP: rupees(160),
    image: 'paneer-butter-masala-rice.webp',
  },
  {
    id: demoId('food', 'chicken-biryani-raita'),
    name: 'Chicken Biryani Raita',
    category: 'main',
    veg: false,
    priceP: rupees(200),
    image: 'chicken-biryani-raita.webp',
  },

  // Breakfast
  {
    id: demoId('food', 'masala-dosa-sambar-chutney'),
    name: 'Masala Dosa Sambar Chutney',
    category: 'breakfast',
    veg: true,
    priceP: rupees(120),
    image: 'masala-dosa-sambar-chutney.webp',
  },
  {
    id: demoId('food', 'aloo-paratha-curd-pickle'),
    name: 'Aloo Paratha Curd Pickle',
    category: 'breakfast',
    veg: true,
    priceP: rupees(110),
    image: 'aloo-paratha-curd-pickle.webp',
  },
  {
    id: demoId('food', 'poha-peanuts'),
    name: 'Poha Peanuts',
    category: 'breakfast',
    veg: true,
    priceP: rupees(90),
    image: 'poha-peanuts.webp',
  },

  // Snacks
  {
    id: demoId('food', 'veg-sandwich'),
    name: 'Veg Sandwich',
    category: 'snacks',
    veg: true,
    priceP: rupees(80),
    image: 'veg-sandwich.webp',
  },
  {
    id: demoId('food', 'samosa-chutney'),
    name: 'Samosa Chutney',
    category: 'snacks',
    veg: true,
    priceP: rupees(60),
    image: 'samosa-chutney.webp',
  },
  {
    id: demoId('food', 'mix-veg-cutlet'),
    name: 'Mix Veg Cutlet',
    category: 'snacks',
    veg: true,
    priceP: rupees(70),
    image: 'mix-veg-cutlet.webp',
  },

  // Beverages
  {
    id: demoId('food', 'masala-chai'),
    name: 'Masala Chai',
    category: 'beverages',
    veg: true,
    priceP: rupees(20),
    image: 'masala-chai.webp',
  },
  {
    id: demoId('food', 'filter-coffee'),
    name: 'Filter Coffee',
    category: 'beverages',
    veg: true,
    priceP: rupees(30),
    image: 'filter-coffee.webp',
  },

  // Desserts
  {
    id: demoId('food', 'chocolate-pastry'),
    name: 'Chocolate Pastry',
    category: 'desserts',
    veg: true,
    priceP: rupees(70),
    image: 'chocolate-pastry.webp',
  },
];

export const FOOD_OUTLETS: readonly FoodOutlet[] = [
  {
    id: demoId('outlet', 'kota-refreshments'),
    name: 'Kota Refreshments',
    stationCode: 'KOTA',
    items: [
      demoId('food', 'veg-thali'),
      demoId('food', 'paneer-butter-masala-rice'),
      demoId('food', 'chicken-biryani-raita'),
      demoId('food', 'masala-dosa-sambar-chutney'),
      demoId('food', 'samosa-chutney'),
      demoId('food', 'masala-chai'),
      demoId('food', 'filter-coffee'),
    ],
    rating: 4.2,
  },
  {
    id: demoId('outlet', 'ratlam-junction-cafe'),
    name: 'Ratlam Junction Cafe',
    stationCode: 'RTM',
    items: [
      demoId('food', 'paneer-butter-masala-rice'),
      demoId('food', 'aloo-paratha-curd-pickle'),
      demoId('food', 'poha-peanuts'),
      demoId('food', 'veg-sandwich'),
      demoId('food', 'mix-veg-cutlet'),
      demoId('food', 'masala-chai'),
      demoId('food', 'filter-coffee'),
      demoId('food', 'chocolate-pastry'),
    ],
    rating: 4.0,
  },
  {
    id: demoId('outlet', 'vadodara-express-dining'),
    name: 'Vadodara Express Dining',
    stationCode: 'BRC',
    items: [
      demoId('food', 'veg-thali'),
      demoId('food', 'chicken-biryani-raita'),
      demoId('food', 'masala-dosa-sambar-chutney'),
      demoId('food', 'samosa-chutney'),
      demoId('food', 'mix-veg-cutlet'),
      demoId('food', 'masala-chai'),
      demoId('food', 'filter-coffee'),
    ],
    rating: 4.1,
  },
  {
    id: demoId('outlet', 'dadar-platform-kitchen'),
    name: 'Dadar Platform Kitchen',
    stationCode: 'DR',
    items: [
      demoId('food', 'paneer-butter-masala-rice'),
      demoId('food', 'aloo-paratha-curd-pickle'),
      demoId('food', 'poha-peanuts'),
      demoId('food', 'veg-sandwich'),
      demoId('food', 'samosa-chutney'),
      demoId('food', 'masala-chai'),
    ],
    rating: 3.9,
  },
];
