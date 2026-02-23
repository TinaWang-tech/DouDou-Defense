export type Point = {
  x: number;
  y: number;
};

export type Entity = {
  id: string;
  pos: Point;
};

export type Rocket = Entity & {
  start: Point;
  target: Point;
  speed: number;
  progress: number;
};

export type Missile = Entity & {
  start: Point;
  target: Point;
  speed: number;
  progress: number;
  towerId: 'LEFT' | 'MIDDLE' | 'RIGHT';
};

export type Explosion = Entity & {
  radius: number;
  maxRadius: number;
  life: number; // 0 to 1
  isPlayer: boolean;
};

export type Tower = Entity & {
  id: 'LEFT' | 'MIDDLE' | 'RIGHT';
  missiles: number;
  isDestroyed: boolean;
};

export type City = Entity & {
  isDestroyed: boolean;
};

export type GameState = 'START' | 'PLAYING' | 'WIN' | 'GAMEOVER';

export type Language = 'EN' | 'CN';
