import { Direction, Key } from './types.js';
import * as readline from 'readline';

/**
 * 输入处理器类 - 处理键盘输入事件
 */
export class InputHandler {
  private callbacks: Map<string, () => void>;
  private isListening: boolean;

  constructor() {
    this.callbacks = new Map();
    this.isListening = false;
    this.setupInput();
  }

  /**
   * 注册方向键回调
   */
  onDirectionChange(callback: (direction: Direction) => void): void {
    this.callbacks.set('direction-up', () => callback(Direction.UP));
    this.callbacks.set('direction-down', () => callback(Direction.DOWN));
    this.callbacks.set('direction-left', () => callback(Direction.LEFT));
    this.callbacks.set('direction-right', () => callback(Direction.RIGHT));
  }

  /**
   * 注册暂停/继续回调
   */
  onPause(callback: () => void): void {
    this.callbacks.set('pause', callback);
  }

  /**
   * 注册退出回调
   */
  onQuit(callback: () => void): void {
    this.callbacks.set('quit', callback);
  }

  /**
   * 注册任意键回调（用于开始游戏等）
   */
  onAnyKey(callback: () => void): void {
    this.callbacks.set('any-key', callback);
  }

  /**
   * 开始监听键盘输入
   */
  startListening(): void {
    if (!this.isListening) {
      this.isListening = true;
      process.stdin.setRawMode(true);
      process.stdin.resume();
      process.stdin.setEncoding('utf8');
      process.stdin.on('data', this.handleKeyPress.bind(this));
    }
  }

  /**
   * 停止监听键盘输入
   */
  stopListening(): void {
    if (this.isListening) {
      this.isListening = false;
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdin.removeAllListeners('data');
    }
  }

  /**
   * 清理资源
   */
  cleanup(): void {
    this.stopListening();
    this.callbacks.clear();
  }

  /**
   * 处理按键事件
   */
  private handleKeyPress(data: string): void {
    // 处理退出键
    if (data === Key.Q || data === '\u0003') { // Ctrl+C
      this.executeCallback('quit');
      return;
    }

    // 处理暂停键
    if (data === Key.SPACE) {
      this.executeCallback('pause');
      return;
    }

    // 处理方向键
    switch (data) {
      case Key.UP:
        this.executeCallback('direction-up');
        break;
      case Key.DOWN:
        this.executeCallback('direction-down');
        break;
      case Key.LEFT:
        this.executeCallback('direction-left');
        break;
      case Key.RIGHT:
        this.executeCallback('direction-right');
        break;
      default:
        // 任意其他键
        this.executeCallback('any-key');
        break;
    }
  }

  /**
   * 执行回调函数
   */
  private executeCallback(callbackName: string): void {
    const callback = this.callbacks.get(callbackName);
    if (callback) {
      try {
        callback();
      } catch (error) {
        console.error('输入回调执行出错:', error);
      }
    }
  }

  /**
   * 设置终端输入模式
   */
  private setupInput(): void {
    // 确保程序退出时恢复终端设置
    process.on('exit', () => {
      this.cleanup();
    });

    process.on('SIGINT', () => {
      this.cleanup();
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      this.cleanup();
      process.exit(0);
    });
  }

  /**
   * 检查是否正在监听
   */
  isActive(): boolean {
    return this.isListening;
  }
}