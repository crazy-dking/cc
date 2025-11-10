#!/usr/bin/env node

import { Game } from './game.js';
import { GameConfig } from './types.js';

/**
 * 游戏启动入口
 */
class GameLauncher {
  private game: Game | null = null;

  /**
   * 启动游戏
   */
  async launch(): Promise<void> {
    try {
      // 显示启动信息
      this.showStartupBanner();

      // 解析命令行参数
      const config = this.parseCommandLineArgs();

      // 创建游戏实例
      this.game = new Game(config);

      // 检查游戏是否初始化成功
      if (!this.game.isReady()) {
        throw new Error('游戏初始化失败');
      }

      // 设置异常处理
      this.setupErrorHandlers();

      // 显示欢迎界面并等待用户开始游戏
      this.game.showWelcome();

    } catch (error) {
      console.error('启动游戏时发生错误:', error);
      this.handleError(error);
    }
  }

  /**
   * 显示启动横幅
   */
  private showStartupBanner(): void {
    console.log('🐍'.repeat(20));
    console.log('  贪吃蛇游戏 v1.0.0');
    console.log('  Snake Game - Terminal Edition');
    console.log('🐍'.repeat(20));
  }

  /**
   * 解析命令行参数
   */
  private parseCommandLineArgs(): Partial<GameConfig> {
    const args = process.argv.slice(2);
    const config: Partial<GameConfig> = {};

    for (let i = 0; i < args.length; i += 2) {
      const flag = args[i];
      const value = args[i + 1];

      switch (flag) {
        case '--width':
        case '-w':
          const width = parseInt(value, 10);
          if (width >= 10 && width <= 100) {
            config.boardWidth = width;
          } else {
            console.warn('宽度必须在 10-100 之间，使用默认值');
          }
          break;

        case '--height':
        case '-h':
          const height = parseInt(value, 10);
          if (height >= 5 && height <= 50) {
            config.boardHeight = height;
          } else {
            console.warn('高度必须在 5-50 之间，使用默认值');
          }
          break;

        case '--speed':
        case '-s':
          const speed = parseInt(value, 10);
          if (speed >= 50 && speed <= 1000) {
            config.gameSpeed = speed;
          } else {
            console.warn('速度必须在 50-1000ms 之间，使用默认值');
          }
          break;

        case '--help':
          this.showHelp();
          process.exit(0);
          break;

        default:
          if (flag.startsWith('-')) {
            console.warn(`未知参数: ${flag}`);
          }
          break;
      }
    }

    return config;
  }

  /**
   * 显示帮助信息
   */
  private showHelp(): void {
    console.log(`
贪吃蛇游戏 - 使用说明

用法: npm run dev [选项]

选项:
  -w, --width <数值>    游戏板宽度 (10-100, 默认: 30)
  -h, --height <数值>   游戏板高度 (5-50, 默认: 15)
  -s, --speed <数值>    游戏速度毫秒 (50-1000, 默认: 200)
  --help               显示帮助信息

游戏控制:
  ↑ ↓ ← →   控制蛇的移动方向
  空格键     暂停/继续游戏
  Q 键       退出游戏

示例:
  npm run dev                           # 使用默认设置
  npm run dev -- --width 40 --height 20  # 自定义游戏板大小
  npm run dev -- --speed 150            # 自定义游戏速度
`);
  }

  /**
   * 设置错误处理器
   */
  private setupErrorHandlers(): void {
    // 处理未捕获的异常
    process.on('uncaughtException', (error) => {
      console.error('未捕获的异常:', error);
      this.handleError(error);
    });

    // 处理未处理的 Promise 拒绝
    process.on('unhandledRejection', (reason, promise) => {
      console.error('未处理的 Promise 拒绝:', reason);
      this.handleError(reason);
    });

    // 处理进程退出信号
    process.on('SIGINT', () => {
      this.gracefulShutdown('SIGINT');
    });

    process.on('SIGTERM', () => {
      this.gracefulShutdown('SIGTERM');
    });
  }

  /**
   * 优雅关闭
   */
  private gracefulShutdown(signal: string): void {
    console.log(`\n收到信号 ${signal}，正在关闭游戏...`);
    
    if (this.game) {
      this.game.quit();
    } else {
      process.exit(0);
    }
  }

  /**
   * 错误处理
   */
  private handleError(error: any): void {
    console.error('\n游戏发生错误，即将退出...');
    
    // 清理游戏资源
    if (this.game) {
      try {
        this.game.quit();
      } catch (cleanupError) {
        console.error('清理资源时发生错误:', cleanupError);
      }
    }

    // 重置终端状态
    try {
      process.stdin.setRawMode?.(false);
      process.stdin.pause();
    } catch (terminalError) {
      // 忽略终端重置错误
    }

    process.exit(1);
  }
}

/**
 * 主函数 - 程序入口点
 */
async function main(): Promise<void> {
  const launcher = new GameLauncher();
  await launcher.launch();
}

// 如果直接运行此文件，则启动游戏
if (require.main === module) {
  main().catch((error) => {
    console.error('启动失败:', error);
    process.exit(1);
  });
}

export { GameLauncher, main };