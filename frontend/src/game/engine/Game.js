import { PALETTE } from '../config/gameConfig.js';
import { getLevelConfig } from '../config/levelConfig.js';
import { CanvasManager } from './Canvas.js';
import { Camera } from './Camera.js';
import { InputManager } from './InputManager.js';
import { GameLoop } from './GameLoop.js';
import { Player } from '../entities/Player.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { SortingSystem } from '../systems/SortingSystem.js';
import { ScoringSystem } from '../systems/ScoringSystem.js';
import { TimerSystem } from '../systems/TimerSystem.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { AnimationSystem } from '../systems/AnimationSystem.js';
import { Level1 } from '../levels/Level1.js';
import { Level2 } from '../levels/Level2.js';
import { Level3 } from '../levels/Level3.js';
import { Level4 } from '../levels/Level4.js';
import { Level5 } from '../levels/Level5.js';
import { audioManager } from '../../services/audio.js';

const LEVEL_CLASSES = { 1: Level1, 2: Level2, 3: Level3, 4: Level4, 5: Level5 };

export class Game {
  constructor(canvasElement, handlers = {}) {
    this.canvasManager = new CanvasManager(canvasElement);
    this.camera = new Camera();
    this.input = new InputManager(this.canvasManager);
    this.particles = new ParticleSystem();
    this.animations = new AnimationSystem();
    this.coco = new Player(640, 440);

    this.handlers = handlers;
    this.mode = 'menu'; // 'menu' | 'playing' | 'paused' | 'victory' | 'gameover'
    this.currentLevelNum = 1;
    this.levelConfig = getLevelConfig(1);
    this.level = null;
    this.sorting = null;
    this.scoring = null;
    this.timer = null;

    this.draggedItem = null;
    this.hoveredBin = null;
    this.lastEmittedSecond = -1;
    this.lastEcoSync = 0;
    this.unlockedAchievementsSession = new Set();

    this._bindInput();
    this.loop = new GameLoop(this.update.bind(this), this.render.bind(this));
    this.loop.start();
  }

  _bindInput() {
    this.input.setCallbacks({
      onPointerDown: (world) => this._handlePointerDown(world),
      onPointerMove: (world, norm) => this._handlePointerMove(world, norm),
      onPointerUp: (world) => this._handlePointerUp(world),
      onPauseToggle: () => {
        if (this.mode === 'playing') this.pause();
        else if (this.mode === 'paused') this.resume();
      },
      onRestart: () => {
        if (this.mode === 'playing' || this.mode === 'paused') {
          this.startLevel(this.currentLevelNum);
        }
      }
    });
  }

  startLevel(levelNumber) {
    audioManager.unlock();
    this.currentLevelNum = Number(levelNumber);
    this.levelConfig = getLevelConfig(this.currentLevelNum);
    const LevelClass = LEVEL_CLASSES[this.currentLevelNum] || Level1;

    this.level = new LevelClass(this.levelConfig);
    this.level.setup();
    this.sorting = new SortingSystem(this.levelConfig);
    this.scoring = new ScoringSystem(this.levelConfig);
    this.timer = new TimerSystem(this.levelConfig.timeLimit);
    this.coco = new Player(640, 435);
    this.draggedItem = null;
    this.hoveredBin = null;
    this.lastEmittedSecond = -1;
    this.mode = 'playing';
    this.loop.setPaused(false);

    this.animations.triggerTransition(`Level ${this.levelConfig.number}: ${this.levelConfig.title}`);
    this._emitHud(true);
  }

  setMenuMode() {
    this.mode = 'menu';
    this.level = null;
    this.draggedItem = null;
    this.hoveredBin = null;
    this.coco = new Player(640, 505);
    this.loop.setPaused(false);
  }

  pause() {
    if (this.mode !== 'playing') return;
    this.mode = 'paused';
    this.loop.setPaused(true);
    this.handlers.onPause?.();
  }

  resume() {
    if (this.mode !== 'paused') return;
    this.mode = 'playing';
    this.loop.setPaused(false);
    this.handlers.onResume?.();
  }

  _handlePointerDown(world) {
    if (this.mode !== 'playing' || !this.level) return;

    // Pick topmost item under pointer (iterate reverse render order)
    for (let i = this.level.items.length - 1; i >= 0; i--) {
      const item = this.level.items[i];
      if (CollisionSystem.pointInCircle(world.x, world.y, item.x, item.y, item.radius + 10)) {
        this.draggedItem = item;
        item.startDrag(world.x, world.y);
        // Bring dragged item to front
        this.level.items.splice(i, 1);
        this.level.items.push(item);

        this.coco.moveToward(world.x, Math.min(500, world.y + 70));
        this.coco.setCarrying(true);
        audioManager.playPickup();
        break;
      }
    }
  }

  _handlePointerMove(world, norm) {
    this.camera.setPointerNormalized(norm.normX, norm.normY);
    if (this.mode !== 'playing' || !this.level) return;

    if (this.draggedItem) {
      this.draggedItem.dragTo(world.x, world.y);
      this.coco.moveToward(world.x, Math.min(500, world.y + 70));
      this.hoveredBin = CollisionSystem.findHoveredBin(world.x, world.y, this.level.bins);

      // Gentle obstacle deflection feedback while dragging
      const hitObs = CollisionSystem.hitsObstacle(
        this.draggedItem.x,
        this.draggedItem.y,
        this.draggedItem.radius * 0.75,
        this.level.obstacles
      );
      if (hitObs) {
        this.camera.shake(4, 0.14);
        this.animations.addFloatingText(hitObs.x, hitObs.y - 32, 'Vine Blocked! Route around', PALETTE.organicOrange, 16);
        this.draggedItem.returnToHome(this.draggedItem.homeX, this.draggedItem.homeY, false);
        this.draggedItem = null;
        this.hoveredBin = null;
        this.coco.setCarrying(false);
        audioManager.playIncorrect();
      }
      return;
    }

    for (const item of this.level.items) {
      item.hovered = CollisionSystem.pointInCircle(world.x, world.y, item.x, item.y, item.radius + 6);
    }
  }

  _handlePointerUp(world) {
    if (this.mode !== 'playing' || !this.level || !this.draggedItem) return;

    const item = this.draggedItem;
    this.draggedItem = null;
    const dropBin = CollisionSystem.findHoveredBin(item.x, item.y, this.level.bins, 24);
    this.hoveredBin = null;

    if (!dropBin) {
      item.returnToHome(item.x, Math.min(390, Math.max(195, item.y)), false);
      this.coco.setCarrying(false);
      return;
    }

    const result = this.sorting.evaluateDrop(item, dropBin);

    if (result.correct) {
      const idx = this.level.items.indexOf(item);
      if (idx !== -1) this.level.items.splice(idx, 1);

      const scoreInfo = this.scoring.recordCorrect({
        harmonyBonus: result.harmonyBonus,
        bonusPoints: result.bonusPoints
      });

      dropBin.triggerFeedback('correct');
      this.coco.triggerSort();
      if (scoreInfo.combo >= 3 || result.isBonus) {
        this.coco.triggerCelebrate();
      }

      if (result.isBonus && this.levelConfig.timeLimit) {
        this.timer.addBonusTime(6);
      }

      // Visual & Audio juice
      if (dropBin.category === 'finished') {
        this.particles.emitSoilSplash(dropBin.x, dropBin.y - 40);
      } else {
        this.particles.emitBurst(dropBin.x, dropBin.y - 45, 20, [PALETTE.leafGreen, PALETTE.harvestGold, PALETTE.warmCream], 'leaf');
      }

      this.animations.addFloatingText(dropBin.x, dropBin.y - 88, `+${scoreInfo.points}`, PALETTE.harvestGold, 26);
      if (scoreInfo.combo >= 2 && this.levelConfig.allowCombo) {
        this.animations.addFloatingText(dropBin.x, dropBin.y - 118, `x${scoreInfo.multiplier.toFixed(2)} COMBO!`, PALETTE.leafGreen, 18);
        audioManager.playCombo(scoreInfo.combo);
      } else {
        audioManager.playCorrect(scoreInfo.combo);
      }

      this.handlers.onFeedback?.({
        type: 'success',
        title: result.isBonus ? 'Bonus Wonder!' : `Sorted into ${result.categoryName}`,
        message: result.message
      });

      this._checkAchievements(scoreInfo);
      this._emitHud(true);

      // Check victory condition
      if (this.scoring.score >= this.levelConfig.targetScore) {
        this._handleVictory();
      }
    } else {
      // Important rule: Do NOT destroy material on wrong sort! Explain and let player correct it.
      const mistakeInfo = this.scoring.recordMistake();
      dropBin.triggerFeedback('wrong');
      this.coco.triggerConfused();
      this.camera.shake(7, 0.25);
      audioManager.playIncorrect();

      this.particles.emitBurst(dropBin.x, dropBin.y - 40, 10, [PALETTE.organicOrange, PALETTE.warningRed], 'spark');
      this.animations.addFloatingText(dropBin.x, dropBin.y - 88, 'Try Another Bin!', PALETTE.organicOrange, 20);

      // Return item gently to center workbench so player can sort it properly
      item.returnToHome(420 + Math.random() * 440, 265 + Math.random() * 80, true);

      this.handlers.onFeedback?.({
        type: 'warning',
        title: `Not ${dropBin.label}!`,
        message: result.message
      });

      this._emitHud(true);

      if (mistakeInfo.outOfMistakes) {
        this._handleGameOver('Too many sorting mistakes! Review Greens (Nitrogen), Browns (Carbon), and Finished Compost.');
      }
    }
  }

  _checkAchievements(scoreInfo) {
    const unlock = (id, label) => {
      if (this.unlockedAchievementsSession.has(id)) return;
      this.unlockedAchievementsSession.add(id);
      audioManager.playAchievement();
      this.handlers.onAchievement?.({ id, label });
    };

    if (this.scoring.correctCount === 1) {
      unlock('first_sprout', 'First Sprout Sorted');
    }
    if (scoreInfo.combo >= 5) {
      unlock('combo_weaver', '5x Compost Combo!');
    }
    if (this.levelConfig.hasMoistureTemp && this.sorting.isEcoBalanced() && this.scoring.correctCount >= 6) {
      unlock('living_balance', 'Living Compost Harmony');
    }
  }

  _handleVictory() {
    this.mode = 'victory';
    this.coco.triggerWin();
    audioManager.playVictory();
    this.particles.emitVictoryFireworks(340, 260);
    this.particles.emitVictoryFireworks(940, 240);
    this.particles.emitVictoryFireworks(640, 190);

    const timeRemaining = this.timer.remaining;
    const { stars, timeBonus, finalScore } = this.scoring.calculateStars(timeRemaining);
    const accuracy = this.scoring.getAccuracy();

    if (this.scoring.mistakes === 0) {
      this.unlockedAchievementsSession.add('pure_guardian');
    }
    if (this.levelConfig.awardsTrophy) {
      this.unlockedAchievementsSession.add('compost_guardian_trophy');
    }

    this._emitHud(true);
    this.handlers.onVictory?.({
      levelNumber: this.levelConfig.number,
      levelTitle: this.levelConfig.title,
      score: finalScore,
      baseScore: this.scoring.score,
      timeBonus,
      stars,
      accuracy,
      correctCount: this.scoring.correctCount,
      mistakes: this.scoring.mistakes,
      maxCombo: this.scoring.maxCombo,
      completionTime: Math.round(this.timer.elapsed),
      awardsTrophy: Boolean(this.levelConfig.awardsTrophy),
      achievements: Array.from(this.unlockedAchievementsSession)
    });
  }

  _handleGameOver(reason) {
    this.mode = 'gameover';
    this.coco.triggerLose();
    this.camera.shake(10, 0.35);
    audioManager.playGameOver();
    this._emitHud(true);

    this.handlers.onGameOver?.({
      levelNumber: this.levelConfig.number,
      levelTitle: this.levelConfig.title,
      reason,
      score: this.scoring.score,
      targetScore: this.levelConfig.targetScore,
      accuracy: this.scoring.getAccuracy(),
      correctCount: this.scoring.correctCount
    });
  }

  _emitHud(force = false) {
    if (!this.scoring || !this.timer) return;
    const sec = Math.ceil(this.timer.remaining);
    if (!force && sec === this.lastEmittedSecond) return;
    this.lastEmittedSecond = sec;

    this.handlers.onHudUpdate?.({
      levelNumber: this.levelConfig.number,
      levelTitle: this.levelConfig.title,
      objectiveText: this.levelConfig.objectiveText,
      score: this.scoring.score,
      targetScore: this.levelConfig.targetScore,
      progressPct: Math.min(100, Math.round((this.scoring.score / this.levelConfig.targetScore) * 100)),
      combo: this.scoring.combo,
      multiplier: this.scoring.getMultiplier(),
      mistakes: this.scoring.mistakes,
      maxMistakes: this.levelConfig.maxMistakes,
      timeFormatted: this.timer.getFormattedRemaining(),
      timeRemaining: this.timer.remaining,
      timeLimit: this.levelConfig.timeLimit,
      hasMoistureTemp: this.levelConfig.hasMoistureTemp,
      moisture: Math.round(this.sorting.moisture),
      temperature: Math.round(this.sorting.temperature),
      ecoBalanced: this.sorting.isEcoBalanced(),
      balanceHint: this.sorting.getBalanceHint()
    });
  }

  update(dt) {
    this.camera.update(dt);
    this.animations.update(dt);
    this.particles.update(dt);
    this.coco.update(dt);

    if (this.mode === 'playing' && this.level) {
      this.level.update(dt, this.draggedItem, this.hoveredBin);
      this.sorting.update(dt);

      const expired = this.timer.update(dt);
      if (expired) {
        if (this.scoring.score >= this.levelConfig.targetScore) {
          this._handleVictory();
        } else {
          this._handleGameOver(`Time's up! You reached ${this.scoring.score} / ${this.levelConfig.targetScore} points.`);
        }
        return;
      }

      this._emitHud(false);
    }
  }

  render() {
    const ctx = this.canvasManager.ctx;
    const theme = this.levelConfig?.theme || 'meadow';

    this.canvasManager.beginFrame({ x: this.camera.x, y: this.camera.y });

    // Layer 1: Background parallax
    this.animations.drawBackground(ctx, theme, this.camera);

    // Layer 2: Gameplay Stage (conveyors, bins, obstacles, items, Coco)
    if (this.level && this.mode !== 'menu') {
      this.level.renderEnvironmentProps(ctx, this.sorting);

      for (const bin of this.level.bins) {
        bin.render(ctx);
      }
      for (const obs of this.level.obstacles) {
        obs.render(ctx);
      }

      // Draw Coco behind dragged items so dragged item stays clearly visible
      this.coco.render(ctx);

      for (const item of this.level.items) {
        item.render(ctx);
      }
    } else {
      // Menu garden showcase
      this.coco.render(ctx);
    }

    // Layer 3: Particles & Foreground foliage / butterflies / floating scores
    this.particles.render(ctx);
    this.animations.drawForeground(ctx, this.camera);

    this.canvasManager.endFrame();
  }

  destroy() {
    this.loop.stop();
    this.input.destroy();
    this.canvasManager.destroy();
  }
}
