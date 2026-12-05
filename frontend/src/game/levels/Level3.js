import { BaseLevel } from './BaseLevel.js';
import { PALETTE, GAME_CONFIG } from '../config/gameConfig.js';
import { CompostBin } from '../entities/CompostBin.js';

export class Level3 extends BaseLevel {
  createConveyors() {
    return [
      { lane: 0, startX: 160, endX: 1120, y: 215, speed: this.config.conveyorSpeed || 76 }
    ];
  }

  createBins() {
    return [
      new CompostBin({ id: 'bin-green', category: 'green', x: 235, y: 545 }),
      new CompostBin({ id: 'bin-brown', category: 'brown', x: 1045, y: 545 }),
      new CompostBin({ id: 'bin-finished', category: 'finished', x: 640, y: 585 })
    ];
  }

  renderEnvironmentProps(ctx, sortingSystem) {
    super.renderEnvironmentProps(ctx, sortingSystem);

    // Living Compost Decomposition Mound in center-midground
    const balanced = sortingSystem?.isEcoBalanced();
    const moisture = Math.round(sortingSystem?.moisture ?? 52);
    const temp = Math.round(sortingSystem?.temperature ?? 54);

    ctx.save();
    ctx.translate(640, 385);

    // Glow aura when in Eco-Harmony
    ctx.fillStyle = balanced ? 'rgba(120, 185, 87, 0.25)' : 'rgba(229, 139, 82, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 150, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich compost mound
    ctx.fillStyle = PALETTE.richSoil;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-110, 26);
    ctx.quadraticCurveTo(0, -56, 110, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sprouting clover & steam wisps
    ctx.fillStyle = PALETTE.leafGreen;
    ctx.beginPath();
    ctx.ellipse(-6, -16, 6, 11, -0.35, 0, Math.PI * 2);
    ctx.ellipse(6, -16, 6, 11, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Diegetic Moisture & Temperature Dial Bar
    ctx.fillStyle = PALETTE.forestGreen;
    ctx.beginPath();
    ctx.roundRect(-145, 32, 290, 34, 17);
    ctx.fill();

    ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const [mMin, mMax] = GAME_CONFIG.optimalMoistureRange;
    const [tMin, tMax] = GAME_CONFIG.optimalTempRange;
    const mOk = moisture >= mMin && moisture <= mMax;
    const tOk = temp >= tMin && temp <= tMax;

    ctx.fillStyle = mOk ? PALETTE.leafGreen : PALETTE.organicOrange;
    ctx.fillText(`Moisture ${moisture}%`, -68, 49);
    ctx.fillStyle = PALETTE.warmCream;
    ctx.fillText('•', 0, 49);
    ctx.fillStyle = tOk ? PALETTE.harvestGold : PALETTE.organicOrange;
    ctx.fillText(`Heat ${temp}°C`, 68, 49);
    ctx.restore();
  }
}
