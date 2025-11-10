/**
 * 游戏相关的类型定义
 */

/** 位置坐标 */
export interface Position {
  x: number;
  y: number;
}

/** 移动方向枚举 */
export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT'
}

/** 游戏状态枚举 */
export enum GameState {
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  PAUSED = 'PAUSED'
}

/** 游戏配置接口 */
export interface GameConfig {
  boardWidth: number;
  boardHeight: number;
  gameSpeed: number;
  initialSnakeLength: number;
}

/** 游戏统计信息 */
export interface GameStats {
  score: number;
  highScore: number;
  foodEaten: number;
}

/** 键盘按键映射 */
export enum Key {
  UP = '\u001b[A',
  DOWN = '\u001b[B',
  RIGHT = '\u001b[C',
  LEFT = '\u001b[D',
  SPACE = ' ',
  Q = 'q',
  ESC = '\u001b'
}

/** 渲染符号 */
export enum Symbol {
  SNAKE_HEAD = '●',
  SNAKE_BODY = '○',
  FOOD = '★',
  WALL = '█',
  EMPTY = ' '
}