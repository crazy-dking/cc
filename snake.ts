import { Position, Direction } from './types';

export class Snake {
  private body: Position[];
  private direction: Direction;

  constructor() {
    this.body = [{ x: 10, y: 10 }];
    this.direction = Direction.RIGHT;
  }

  move() {
    const head = this.body[0];
    let newHead: Position;

    switch (this.direction) {
      case Direction.UP:
        newHead = { x: head.x, y: head.y - 1 };
        break;
      case Direction.DOWN:
        newHead = { x: head.x, y: head.y + 1 };
        break;
      case Direction.LEFT:
        newHead = { x: head.x - 1, y: head.y };
        break;
      case Direction.RIGHT:
        newHead = { x: head.x + 1, y: head.y };
        break;
    }

    this.body.unshift(newHead);
    this.body.pop();
  }

  changeDirection(newDirection: Direction) {
    this.direction = newDirection;
  }

  grow() {
    const tail = this.body[this.body.length - 1];
    this.body.push({ ...tail });
  }

  getBody(): Position[] {
    return this.body;
  }
}
