import { GameState, GameConfig, Direction } from './types.js';
import { Snake } from './snake.js';
import { Food } from './food.js';
import { GameBoard } from './gameBoard.js';
import { InputHandler } from './inputHandler.js';
import { ScoreManager } from './scoreManager.js';

/**
 * 游戏主控制器类 - 协调所有游戏组件
 */
export class Game {
  private snake: Snake;
  private food: Food;
  private gameBoard: GameBoard;
  private inputHandler: InputHandler;
  private scoreManager: ScoreManager;
  private config: GameConfig;
  private gameState: GameState;
  private gameLoop: NodeJS.Timeout | null;
  private isInitialized: boolean;

  constructor(config?: Partial<GameConfig>) {
    // 默认配置
    this.config = {
      boardWidth: 30,
      boardHeight: 15,
      gameSpeed: 200,
      initialSnakeLength: 3,
      ...config
    };

    this.gameState = GameState.GAME_OVER;
    this.gameLoop = null;
    this.isInitialized = false;

    this.initializeGame();
  }

  /**
   * 初始化游戏组件
   */
  private initializeGame(): void {
    try {
      // 初始化游戏组件
      this.gameBoard = new GameBoard(this.config.boardWidth, this.config.boardHeight);
      this.inputHandler = new InputHandler();
      this.scoreManager = new ScoreManager();
      
      // 初始化蛇和食物
      const initialPosition = {
        x: Math.floor(this.config.boardWidth / 2),
        y: Math.floor(this.config.boardHeight / 2)
      };
      
      this.snake = new Snake(initialPosition, this.config.initialSnakeLength);
      this.food = new Food(this.config.boardWidth, this.config.boardHeight);
      this.food.generateNew(this.snake);

      // 设置输入事件处理
      this.setupInputHandlers();
      
      this.isInitialized = true;
    } catch (error) {
      console.error('游戏初始化失败:', error);
      this.cleanup();
    }
  }

  /**
   * 设置输入处理器
   */
  private setupInputHandlers(): void {
    // 方向控制
    this.inputHandler.onDirectionChange((direction: Direction) => {
      if (this.gameState === GameState.PLAYING) {
        this.snake.changeDirection(direction);
      }
    });

    // 暂停/继续
    this.inputHandler.onPause(() => {
      this.togglePause();
    });

    // 退出游戏
    this.inputHandler.onQuit(() => {
      this.quit();
    });

    // 任意键处理（开始游戏、重新开始）
    this.inputHandler.onAnyKey(() => {
      if (this.gameState === GameState.GAME_OVER) {
        this.startNewGame();
      }
    });
  }

  /**
   * 开始新游戏
   */
  startNewGame(): void {
    if (!this.isInitialized) {
      console.error('游戏未正确初始化');
      return;
    }

    // 重置游戏状态
    this.scoreManager.resetCurrentScore();
    
    const initialPosition = {
      x: Math.floor(this.config.boardWidth / 2),
      y: Math.floor(this.config.boardHeight / 2)
    };
    
    this.snake.reset(initialPosition, this.config.initialSnakeLength);
    this.food.reset(this.snake);
    
    // 开始游戏
    this.gameState = GameState.PLAYING;
    this.startGameLoop();
    this.inputHandler.startListening();
  }

  /**
   * 显示欢迎界面
   */
  showWelcome(): void {
    if (this.gameBoard) {
      this.gameBoard.renderWelcome();
      this.inputHandler.startListening();
    }
  }

  /**
   * 暂停/继续游戏
   */
  private togglePause(): void {
    if (this.gameState === GameState.PLAYING) {
      this.gameState = GameState.PAUSED;
      this.stopGameLoop();
      if (this.gameBoard) {
        this.gameBoard.renderPaused();
      }
    } else if (this.gameState === GameState.PAUSED) {
      this.gameState = GameState.PLAYING;
      this.startGameLoop();
    }
  }

  /**
   * 开始游戏循环
   */
  private startGameLoop(): void {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
    }

    this.gameLoop = setInterval(() => {
      this.updateGame();
    }, this.config.gameSpeed);
  }

  /**
   * 停止游戏循环
   */
  private stopGameLoop(): void {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
  }

  /**
   * 更新游戏状态
   */
  private updateGame(): void {
    if (this.gameState !== GameState.PLAYING) {
      return;
    }

    // 移动蛇
    this.snake.move();

    // 检查碰撞
    if (this.checkCollisions()) {
      this.gameOver();
      return;
    }

    // 检查是否吃到食物
    if (this.food.isEaten(this.snake)) {
      this.snake.grow();
      this.scoreManager.addScore(this.snake.getBody().length);
      this.food.generateNew(this.snake);
      
      // 随着分数增加，游戏速度稍微提升
      this.adjustGameSpeed();
    }

    // 渲染游戏画面
    this.render();
  }

  /**
   * 检查碰撞
   */
  private checkCollisions(): boolean {
    return this.snake.checkWallCollision(this.config.boardWidth, this.config.boardHeight) ||
           this.snake.checkSelfCollision();
  }

  /**
   * 调整游戏速度
   */
  private adjustGameSpeed(): void {
    const level = this.scoreManager.getCurrentLevel();
    const newSpeed = Math.max(50, this.config.gameSpeed - (level - 1) * 10);
    
    if (newSpeed !== this.config.gameSpeed) {
      this.config.gameSpeed = newSpeed;
      
      // 重启游戏循环以应用新速度
      if (this.gameState === GameState.PLAYING) {
        this.startGameLoop();
      }
    }
  }

  /**
   * 渲染游戏界面
   */
  private render(): void {
    if (this.gameBoard && this.gameState === GameState.PLAYING) {
      this.gameBoard.render(
        this.snake,
        this.food,
        this.scoreManager.getStats(),
        this.gameState
      );
    }
  }

  /**
   * 游戏结束
   */
  private gameOver(): void {
    this.gameState = GameState.GAME_OVER;
    this.stopGameLoop();
    this.scoreManager.saveHighScore();
    
    if (this.gameBoard) {
      this.gameBoard.renderGameOver(this.scoreManager.getStats());
    }
  }

  /**
   * 退出游戏
   */
  quit(): void {
    this.cleanup();
    console.log('\n感谢游玩贪吃蛇游戏！再见！👋\n');
    process.exit(0);
  }

  /**
   * 清理资源
   */
  private cleanup(): void {
    this.stopGameLoop();
    
    if (this.inputHandler) {
      this.inputHandler.cleanup();
    }
    
    if (this.gameState === GameState.PLAYING || this.gameState === GameState.PAUSED) {
      this.scoreManager?.saveHighScore();
    }
  }

  /**
   * 获取游戏状态
   */
  getGameState(): GameState {
    return this.gameState;
  }

  /**
   * 获取游戏配置
   */
  getConfig(): GameConfig {
    return { ...this.config };
  }

  /**
   * 检查游戏是否已初始化
   */
  isReady(): boolean {
    return this.isInitialized;
  }
}