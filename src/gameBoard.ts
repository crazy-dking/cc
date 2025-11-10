import { Position, Symbol, GameStats, GameState } from './types.js';
import { Snake } from './snake.js';
import { Food } from './food.js';

/**
 * 游戏板类 - 负责渲染游戏界面
 */
export class GameBoard {
  private width: number;
  private height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  /**
   * 渲染完整的游戏界面
   */
  render(snake: Snake, food: Food, stats: GameStats, gameState: GameState): void {
    this.clearScreen();
    this.renderHeader(stats, gameState);
    this.renderBoard(snake, food);
    this.renderFooter();
  }

  /**
   * 渲染游戏结束界面
   */
  renderGameOver(stats: GameStats): void {
    this.clearScreen();
    console.log('\n' + '='.repeat(this.width + 4));
    console.log('  🐍 贪吃蛇游戏结束! 🐍');
    console.log('='.repeat(this.width + 4));
    console.log(`  最终得分: ${stats.score}`);
    console.log(`  最高得分: ${stats.highScore}`);
    console.log(`  吃掉食物: ${stats.foodEaten} 个`);
    console.log('='.repeat(this.width + 4));
    console.log('  按任意键重新开始，或按 q 退出');
  }

  /**
   * 渲染欢迎界面
   */
  renderWelcome(): void {
    this.clearScreen();
    console.log('\n' + '='.repeat(this.width + 4));
    console.log('  🐍 欢迎来到贪吃蛇游戏! 🐍');
    console.log('='.repeat(this.width + 4));
    console.log('  控制说明:');
    console.log('    ↑ ↓ ← → : 控制方向');
    console.log('    空格键   : 暂停/继续');
    console.log('    Q 键     : 退出游戏');
    console.log('='.repeat(this.width + 4));
    console.log('  按任意键开始游戏...');
  }

  /**
   * 渲染暂停界面
   */
  renderPaused(): void {
    const pauseMessage = '  ⏸️  游戏已暂停  ⏸️';
    const continueMessage = '  按空格键继续游戏...';
    
    // 在屏幕中央显示暂停信息
    const centerY = Math.floor(this.height / 2);
    const centerX = Math.floor(this.width / 2);
    
    this.setCursorPosition(centerX - Math.floor(pauseMessage.length / 2), centerY);
    console.log(pauseMessage);
    this.setCursorPosition(centerX - Math.floor(continueMessage.length / 2), centerY + 1);
    console.log(continueMessage);
  }

  /**
   * 清屏
   */
  private clearScreen(): void {
    console.clear();
    // 使用 ANSI 转义序列确保清屏
    console.log('\x1b[2J\x1b[H');
  }

  /**
   * 渲染顶部信息
   */
  private renderHeader(stats: GameStats, gameState: GameState): void {
    console.log('┌' + '─'.repeat(this.width + 2) + '┐');
    console.log(`│ 得分: ${stats.score.toString().padStart(4)} | 最高: ${stats.highScore.toString().padStart(4)} | 食物: ${stats.foodEaten.toString().padStart(3)} | ${gameState} │`);
    console.log('├' + '─'.repeat(this.width + 2) + '┤');
  }

  /**
   * 渲染游戏板主体
   */
  private renderBoard(snake: Snake, food: Food): void {
    const snakeBody = snake.getBody();
    const snakeHead = snake.getHead();
    const foodPos = food.getPosition();

    for (let y = 0; y < this.height; y++) {
      let line = '│ ';
      
      for (let x = 0; x < this.width; x++) {
        const currentPos = { x, y };
        
        if (this.isPosition(currentPos, snakeHead)) {
          // 蛇头
          line += Symbol.SNAKE_HEAD;
        } else if (this.isSnakeBody(currentPos, snakeBody.slice(1))) {
          // 蛇身
          line += Symbol.SNAKE_BODY;
        } else if (this.isPosition(currentPos, foodPos)) {
          // 食物
          line += Symbol.FOOD;
        } else {
          // 空白
          line += Symbol.EMPTY;
        }
      }
      
      line += ' │';
      console.log(line);
    }
  }

  /**
   * 渲染底部信息
   */
  private renderFooter(): void {
    console.log('└' + '─'.repeat(this.width + 2) + '┘');
  }

  /**
   * 检查位置是否匹配
   */
  private isPosition(pos1: Position, pos2: Position): boolean {
    return pos1.x === pos2.x && pos1.y === pos2.y;
  }

  /**
   * 检查位置是否在蛇身中
   */
  private isSnakeBody(position: Position, snakeBody: Position[]): boolean {
    return snakeBody.some(segment => this.isPosition(position, segment));
  }

  /**
   * 设置光标位置
   */
  private setCursorPosition(x: number, y: number): void {
    console.log(`\x1b[${y + 1};${x + 1}H`);
  }

  /**
   * 获取板子尺寸
   */
  getDimensions(): { width: number; height: number } {
    return { width: this.width, height: this.height };
  }
}