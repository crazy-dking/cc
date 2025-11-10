export interface Position {
  x: number;
  y: number;
}

export enum Direction {
  UP,
  DOWN,
  LEFT,
  RIGHT
}

export interface GameState {
  snake: Position[];
  food: Position;
  score: number;
  direction: Direction;
}
