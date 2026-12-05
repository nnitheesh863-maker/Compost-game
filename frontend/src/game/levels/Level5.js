import { BaseLevel } from './BaseLevel.js';
import { PALETTE } from '../config/gameConfig.js';
import { CompostBin } from '../entities/CompostBin.js';
import { Obstacle } from '../entities/Obstacle.js';

export class Level5 extends BaseLevel {
  createConveyors() {
    return [
      { lane: 0, startX: 140, endX: 1140, y: 180, speed: this.config.conveyorSpeed || 105 },
      { lane: 1, startX: 140, endX: 1140, y: 268, speed: -(this.config.conveyorSpeed || 105) * 0.85 }
    ];
  }

  createBins() {
    const cx = 640;
    const cy = 505;
    return [
      new CompostBin({
        id: 'bin-green-slide',
        category: 'green',
        x: 240,
        y: 540,
        width: 146,
        height: 132,
        motion: { type: 'slide', rangeX: 70, rangeY: 35, speed: 0.9, phase: 0 }
      }),
      new CompostBin({
        id: 'bin-brown-orbit',
        category: 'brown',
        x: cx,
        y: cy,
        width: 146,
        height: 132,
        motion: { type: 'orbit', cx, cy, rx: 195, ry: 85, speed: 0.62, phase: 0 }
      }),
      new CompostBin({
        id: 'bin-finished-orbit',
        category: 'finished',
        x: cx,
        y: cy,
        width: 146,
        height: 132,
        motion: { type: 'orbit', cx, cy, rx: 195, ry: 85, speed: 0.62, phase: Math.PI }
      }),
      new CompostBin({
        id: 'bin-green-express',
        category: 'green',
        x: 1040,
        y: 540,
        width: 146,
        height: 132,
        motion: { type: 'slide', rangeX: 70, rangeY: 35, speed: 0.9, phase: Math.PI }
      })
    ];
  }

  createObstacles() {
    return [
      new Obstacle({ id: 'sanctuary-gate-1', x: 380, y: 365, width: 130, height: 32, cycleDuration: 5.8, phase: 0 }),
      new Obstacle({ id: 'sanctuary-gate-2', x: 640, y: 365, width: 130, height: 32, cycleDuration: 5.8, phase: 2.0 }),
      new Obstacle({ id: 'sanctuary-gate-3', x: 900, y: 365, width: 130, height: 32, cycleDuration: 5.8, phase: 4.0 })
    ];
  }

  renderEnvironmentProps(ctx, sortingSystem) {
    // Sanctuary golden ring & central living crystal emblem
    ctx.save();
    ctx.translate(640, 505);
    ctx.strokeStyle = 'rgba(242, 198, 109, 0.5)';
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 195, 85, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.rotate(-this.platformAngle * 1.2);
    ctx.fillStyle = PALETTE.harvestGold;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    super.renderEnvironmentProps(ctx, sortingSystem);
  }
}
