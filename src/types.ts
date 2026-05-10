export interface Car {
  id: string;
  name: string;
  speed: number;
  acceleration: number;
  durability: number;
  color: string;
  unlockCost: number;
  unlocked: boolean;
}

export interface GameState {
  coins: number;
  highScore: number;
  unlockedCars: string[];
  currentCarId: string;
}

export interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  type: 'car' | 'coin' | 'pothole';
}
