import { Position, Direction } from './types.js';

/**
 * 蛇类 - 管理蛇的位置、移动和状态
 */
export class Snake {
  private body: Position[];
  private direction: Direction;
  private nextDirection: Direction;
  private hasGrown: boolean;

  constructor(initialPosition: Position, initialLength: number = 3) {
    this.body = [];
    this.direction = Direction.RIGHT;
    this.nextDirection = Direction.RIGHT;
    this.hasGrown = false;

    // 初始化蛇身
    for (let i = 0; i < initialLength; i++) {
      this.body.push({
        x: initialPosition.x - i,
        y: initialPosition.y
      });
    }
  }

  /**
   * 获取蛇头位置
   */
  getHead(): Position {
    return this.body[0];
  }

  /**
   * 获取整个蛇身
   */
  getBody(): Position[] {
    return [...this.body];
  }

  /**
   * 获取当前移动方向
   */
  getDirection(): Direction {
    return this.direction;
  }

  /**
   * 改变移动方向
   */
  changeDirection(newDirection: Direction): void {
    // 防止蛇直接掉头
    if (this.isOppositeDirection(newDirection, this.direction)) {
      return;
    }
    this.nextDirection = newDirection;
  }

  /**
   * 移动蛇
   */
  move(): void {
    // 应用方向变化
    this.direction = this.nextDirection;

    const head = this.getHead();
    const newHead = this.getNextPosition(head, this.direction);

    // 添加新头部
    this.body.unshift(newHead);

    // 如果没有生长，移除尾部
    if (!this.hasGrown) {
      this.body.pop();
    } else {
      this.hasGrown = false;
    }
  }

  /**
   * 蛇生长（吃到食物时调用）
   */
  grow(): void {
    this.hasGrown = true;
  }

  /**
   * 检查是否撞到自己
   */
  checkSelfCollision(): boolean {
    const head = this.getHead();
    const body = this.body.slice(1); // 排除头部

    return body.some(segment => 
      segment.x === head.x && segment.y === head.y
    );
  }

  /**
   * 检查是否撞到墙壁
   */
  checkWallCollision(boardWidth: number, boardHeight: number): boolean {
    const head = this.getHead();
    
    return head.x < 0 || 
           head.x >= boardWidth || 
           head.y < 0 || 
           head.y >= boardHeight;
  }

  /**
   * 检查头部是否在指定位置
   */
  checkHeadPosition(position: Position): boolean {
    const head = this.getHead();
    return head.x === position.x && head.y === position.y;
  }

  /**
   * 检查身体是否占据指定位置
   */
  checkBodyPosition(position: Position): boolean {
    return this.body.some(segment => 
      segment.x === position.x && segment.y === position.y
    );
  }

  /**
   * 获取下一个位置
   */
  private getNextPosition(currentPos: Position, direction: Direction): Position {
    const newPos = { ...currentPos };

    switch (direction) {
      case Direction.UP:
        newPos.y -= 1;
        break;
      case Direction.DOWN:
        newPos.y += 1;
        break;
      case Direction.LEFT:
        newPos.x -= 1;
        break;
      case Direction.RIGHT:
        newPos.x += 1;
        break;
    }

    return newPos;
  }

  /**
   * 检查两个方向是否相反
   */
  private isOppositeDirection(dir1: Direction, dir2: Direction): boolean {
    const opposites = {
      [Direction.UP]: Direction.DOWN,
      [Direction.DOWN]: Direction.UP,
      [Direction.LEFT]: Direction.RIGHT,
      [Direction.RIGHT]: Direction.LEFT
    };

    return opposites[dir1] === dir2;
  }

  /**
   * 重置蛇的状态
   */
  reset(initialPosition: Position, initialLength: number = 3): void {
    this.body = [];
    this.direction = Direction.RIGHT;
    this.nextDirection = Direction.RIGHT;
    this.hasGrown = false;

    for (let i = 0; i < initialLength; i++) {
      this.body.push({
        x: initialPosition.x - i,
        y: initialPosition.y
      });
    }
  }
}