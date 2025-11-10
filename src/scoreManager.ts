import { GameStats } from './types.js';
import * as fs from 'fs';
import * as path from 'path';

/**
 * 分数管理器类 - 管理当前分数和历史最高分
 */
export class ScoreManager {
  private stats: GameStats;
  private scoreFilePath: string;
  private readonly POINTS_PER_FOOD = 10;
  private readonly BONUS_MULTIPLIER = 1.5;

  constructor() {
    this.stats = {
      score: 0,
      highScore: 0,
      foodEaten: 0
    };
    
    this.scoreFilePath = path.join(process.cwd(), 'game_highscore.json');
    this.loadHighScore();
  }

  /**
   * 获取当前游戏统计信息
   */
  getStats(): GameStats {
    return { ...this.stats };
  }

  /**
   * 增加分数（吃到食物时调用）
   */
  addScore(snakeLength: number): void {
    this.stats.foodEaten++;
    
    // 基础分数
    let points = this.POINTS_PER_FOOD;
    
    // 长度奖励：蛇越长，得分越高
    if (snakeLength > 5) {
      points = Math.floor(points * (1 + (snakeLength - 5) * 0.1));
    }
    
    // 连续进食奖励
    if (this.stats.foodEaten % 5 === 0) {
      points = Math.floor(points * this.BONUS_MULTIPLIER);
    }
    
    this.stats.score += points;
    
    // 更新最高分
    if (this.stats.score > this.stats.highScore) {
      this.stats.highScore = this.stats.score;
    }
  }

  /**
   * 重置当前游戏分数（保留最高分）
   */
  resetCurrentScore(): void {
    this.stats.score = 0;
    this.stats.foodEaten = 0;
  }

  /**
   * 游戏结束时保存最高分
   */
  saveHighScore(): void {
    if (this.stats.score > this.getStoredHighScore()) {
      this.saveHighScoreToFile();
    }
  }

  /**
   * 获取当前分数
   */
  getCurrentScore(): number {
    return this.stats.score;
  }

  /**
   * 获取最高分
   */
  getHighScore(): number {
    return this.stats.highScore;
  }

  /**
   * 获取吃掉的食物数量
   */
  getFoodEaten(): number {
    return this.stats.foodEaten;
  }

  /**
   * 计算当前等级（基于分数）
   */
  getCurrentLevel(): number {
    return Math.floor(this.stats.score / 100) + 1;
  }

  /**
   * 获取下一级别所需分数
   */
  getScoreToNextLevel(): number {
    const currentLevel = this.getCurrentLevel();
    const nextLevelScore = currentLevel * 100;
    return nextLevelScore - this.stats.score;
  }

  /**
   * 从文件加载最高分
   */
  private loadHighScore(): void {
    try {
      if (fs.existsSync(this.scoreFilePath)) {
        const data = fs.readFileSync(this.scoreFilePath, 'utf8');
        const savedData = JSON.parse(data);
        this.stats.highScore = savedData.highScore || 0;
      }
    } catch (error) {
      console.warn('无法加载最高分记录，使用默认值');
      this.stats.highScore = 0;
    }
  }

  /**
   * 保存最高分到文件
   */
  private saveHighScoreToFile(): void {
    try {
      const saveData = {
        highScore: this.stats.highScore,
        lastUpdated: new Date().toISOString()
      };
      
      fs.writeFileSync(this.scoreFilePath, JSON.stringify(saveData, null, 2));
    } catch (error) {
      console.warn('无法保存最高分记录:', error);
    }
  }

  /**
   * 获取存储的最高分
   */
  private getStoredHighScore(): number {
    try {
      if (fs.existsSync(this.scoreFilePath)) {
        const data = fs.readFileSync(this.scoreFilePath, 'utf8');
        const savedData = JSON.parse(data);
        return savedData.highScore || 0;
      }
    } catch (error) {
      // 忽略错误，返回0
    }
    return 0;
  }

  /**
   * 清除所有分数记录（用于重置游戏）
   */
  clearAllScores(): void {
    this.stats = {
      score: 0,
      highScore: 0,
      foodEaten: 0
    };
    
    try {
      if (fs.existsSync(this.scoreFilePath)) {
        fs.unlinkSync(this.scoreFilePath);
      }
    } catch (error) {
      console.warn('无法删除分数文件:', error);
    }
  }

  /**
   * 格式化分数显示
   */
  formatScore(score: number): string {
    return score.toString().padStart(6, '0');
  }
}