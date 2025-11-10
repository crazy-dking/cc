import { Position } from './types.js';
import { Snake } from './snake.js';

/**
 * 食物类 - 管理食物的生成和位置
 */
export class Food {
  private position: Position;
  private boardWidth: number;
  private boardHeight: number;

  constructor(boardWidth: number, boardHeight: number) {
    this.boardWidth = boardWidth;
    this.boardHeight = boardHeight;
    this.position = { x: 0, y: 0 };
  }

  /**
   * 获取食物当前位置
   */
  getPosition(): Position {
    return { ...this.position };
  }

  /**
   * 生成新的食物位置
   * 确保不与蛇身重叠
   */
  generateNew(snake: Snake): void {
    let newPosition: Position;
    let attempts = 0;
    const maxAttempts = this.boardWidth * this.boardHeight;

    do {
      newPosition = this.getRandomPosition();
      attempts++;
      
      // 防止无限循环
      if (attempts >= maxAttempts) {
        console.warn('无法找到合适的食物位置');
        break;
      }
    } while (snake.checkBodyPosition(newPosition));

    this.position = newPosition;
  }

  /**
   * 检查食物是否被蛇吃掉
   */
  isEaten(snake: Snake): boolean {
    return snake.checkHeadPosition(this.position);
  }

  /**
   * 获取随机位置
   */
  private getRandomPosition(): Position {
    return {
      x: Math.floor(Math.random() * this.boardWidth),
      y: Math.floor(Math.random() * this.boardHeight)
    };
  }

  /**
   * 重置食物（游戏重新开始时使用）
   */
  reset(snake: Snake): void {
    this.generateNew(snake);
  }
}