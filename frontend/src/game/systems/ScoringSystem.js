import { GAME_CONFIG } from '../config/gameConfig.js';

export class ScoringSystem {
  constructor(levelConfig) {
    this.levelConfig = levelConfig;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.correctCount = 0;
    this.incorrectCount = 0;
    this.mistakes = 0;
    this.totalAttempts = 0;
  }

  getMultiplier() {
    if (!this.levelConfig.allowCombo) return 1;
    return Math.min(
      GAME_CONFIG.maxComboMultiplier,
      1 + Math.max(0, this.combo - 1) * GAME_CONFIG.comboStep
    );
  }

  recordCorrect({ harmonyBonus = false, bonusPoints = 0 } = {}) {
    this.correctCount += 1;
    this.totalAttempts += 1;
    this.combo += 1;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    const mult = this.getMultiplier();
    const base = bonusPoints > 0 ? bonusPoints : GAME_CONFIG.basePointsPerSort;
    const harmonyMult = harmonyBonus ? 1.25 : 1.0;
    const points = Math.round(base * mult * harmonyMult);
    this.score += points;

    return {
      points,
      multiplier: mult,
      combo: this.combo,
      harmonyBonus
    };
  }

  recordMistake() {
    this.incorrectCount += 1;
    this.mistakes += 1;
    this.totalAttempts += 1;
    this.combo = 0;
    this.score = Math.max(0, this.score - GAME_CONFIG.mistakePenaltyPoints);
    return {
      mistakes: this.mistakes,
      maxMistakes: this.levelConfig.maxMistakes,
      outOfMistakes: this.mistakes >= this.levelConfig.maxMistakes
    };
  }

  getAccuracy() {
    if (this.totalAttempts === 0) return 100;
    return Math.round((this.correctCount / this.totalAttempts) * 100);
  }

  calculateStars(timeRemaining = 0) {
    const timeBonus = this.levelConfig.timeLimit ? Math.round(Math.max(0, timeRemaining) * 5) : 0;
    const finalScore = this.score + timeBonus;
    const [t1, t2, t3] = this.levelConfig.starThresholds;
    let stars = 0;
    if (finalScore >= t3) stars = 3;
    else if (finalScore >= t2) stars = 2;
    else if (this.score >= t1 || finalScore >= t1) stars = 1;
    return { stars: Math.max(1, stars), timeBonus, finalScore };
  }
}
