import { Car } from './types';

export const INITIAL_CARS: Car[] = [
  {
    id: 'starter',
    name: 'Tezkor-01',
    speed: 5,
    acceleration: 0.1,
    durability: 100,
    color: '#3b82f6', // blue-500
    unlockCost: 0,
    unlocked: true,
  },
  {
    id: 'racer',
    name: "G'irrom-X",
    speed: 7,
    acceleration: 0.15,
    durability: 80,
    color: '#ef4444', // red-500
    unlockCost: 100,
    unlocked: false,
  },
  {
    id: 'tank',
    name: 'Baxuv-T',
    speed: 4,
    acceleration: 0.05,
    durability: 200,
    color: '#10b981', // emerald-500
    unlockCost: 250,
    unlocked: false,
  },
  {
    id: 'super',
    name: 'Almos-Z',
    speed: 10,
    acceleration: 0.25,
    durability: 120,
    color: '#f59e0b', // amber-500
    unlockCost: 500,
    unlocked: false,
  },
];

export const LANE_WIDTH = 80;
export const ROAD_WIDTH = LANE_WIDTH * 3;
export const CANVAS_WIDTH = 400;
export const CANVAS_HEIGHT = 600;
