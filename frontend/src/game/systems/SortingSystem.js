import { COMPOST_CATEGORIES } from '../config/materials.js';
import { GAME_CONFIG } from '../config/gameConfig.js';

export class SortingSystem {
  constructor(levelConfig) {
    this.levelConfig = levelConfig;
    this.moisture = 52;
    this.temperature = 54;
    this.lastSortedCategory = null;
  }

  isEcoBalanced() {
    if (!this.levelConfig.hasMoistureTemp) return true;
    const [mMin, mMax] = GAME_CONFIG.optimalMoistureRange;
    const [tMin, tMax] = GAME_CONFIG.optimalTempRange;
    return (
      this.moisture >= mMin &&
      this.moisture <= mMax &&
      this.temperature >= tMin &&
      this.temperature <= tMax
    );
  }

  getBalanceHint() {
    if (!this.levelConfig.hasMoistureTemp) return '';
    if (this.moisture > GAME_CONFIG.optimalMoistureRange[1]) {
      return 'Pile is getting wet! Add Brown materials (leaves/straw) to absorb moisture.';
    }
    if (this.moisture < GAME_CONFIG.optimalMoistureRange[0]) {
      return 'Pile is getting dry! Add Green materials (fruit/veggies) for moisture.';
    }
    if (this.temperature < GAME_CONFIG.optimalTempRange[0]) {
      return 'Microbes are cooling down—feed Greens to boost composting heat!';
    }
    if (this.temperature > GAME_CONFIG.optimalTempRange[1]) {
      return 'Pile is running hot! Add Browns to aerate and cool it down.';
    }
    return 'Living Compost is in ideal microbial balance (+25% Eco Harmony)!';
  }

  evaluateDrop(item, bin) {
    // Special bonus items work in ANY bin!
    if (item.isBonus) {
      this.moisture = 52;
      this.temperature = 55;
      return {
        correct: true,
        isBonus: true,
        bonusPoints: item.data.bonusPoints,
        harmonyBonus: true,
        message: item.data.fact,
        categoryName: bin.label
      };
    }

    const expectedCategory = item.data.category;
    const isMatch = expectedCategory === bin.category;

    if (isMatch) {
      if (this.levelConfig.hasMoistureTemp) {
        this.moisture = Math.max(15, Math.min(90, this.moisture + (item.data.moistureDelta || 0)));
        this.temperature = Math.max(25, Math.min(80, this.temperature + (item.data.tempDelta || 0)));
      }
      this.lastSortedCategory = bin.category;
      const harmonyBonus = this.levelConfig.hasMoistureTemp && this.isEcoBalanced();

      return {
        correct: true,
        isBonus: false,
        bonusPoints: 0,
        harmonyBonus,
        message: item.data.fact,
        categoryName: COMPOST_CATEGORIES[expectedCategory].name
      };
    }

    const expectedMeta = COMPOST_CATEGORIES[expectedCategory];
    return {
      correct: false,
      isBonus: false,
      expectedCategory,
      message: `${item.data.name} goes in ${expectedMeta.name} (${expectedMeta.subtitle})! ${item.data.fact}`,
      categoryName: expectedMeta.name
    };
  }

  update(dt) {
    if (!this.levelConfig.hasMoistureTemp) return;
    // Gradual natural cooling & drying over time so player actively tends the living pile
    this.moisture = Math.max(20, this.moisture - dt * 0.45);
    this.temperature = Math.max(28, this.temperature - dt * 0.35);
  }
}
