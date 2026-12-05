import { BaseLevel } from './BaseLevel.js';
import { PALETTE } from '../config/gameConfig.js';
import { CompostBin } from '../entities/CompostBin.js';
import { Obstacle } from '../entities/Obstacle.js';

export class Level4 extends BaseLevel {
  createConveyors() {
    return [
      { lane: 0, startX: 160, endX: 1120, y: 205, speed: this.config.conveyorSpeed || 92 }
    ];
  }

  createBins() {
    const cx = 640;
    const cy = 465;
    const rx = 340;
    const ry = 120;
    return [
      new CompostBin({
        id: 'bin-green',
        category: 'green',
        x: cx,
        y: cy,
        width: 152,
        height: 138,
        motion: { type: 'orbit', cx, cy, rx, ry, speed: 0.48, phase: 0 }
      }),
      new CompostBin({
        id: 'bin-brown',
        category: 'brown',
        x: cx,
        y: cy,
        width: 152,
        height: 138,
        motion: { type: 'orbit', cx, cy, rx, ry, speed: 0.48, phase: (Math.PI * 2) / 3 }
      }),
      new CompostBin({
        id: 'bin-finished',
        category: 'finished',
        x: cx,
        y: cy,
        width: 152,
        height: 138,
        motion: { type: 'orbit', cx, cy, rx, ry, speed: 0.48, phase: (Math.PI * 4) / 3 }
      })
    ];
  }

  createObstacles() {
    return [
      new Obstacle({ id: 'vine-left', x: 430, y: 315, width: 135, height: 34, cycleDuration: 6.5, phase: 0 }),
      new Obstacle({ id: 'vine-right', x: 850, y: 315, width: 135, height: 34, cycleDuration: 6.5, phase: 3.25 })
    ];
  }

  renderEnvironmentProps(ctx, sortingSystem) {
    // Rotating clockwork garden ring under the orbiting bins
    ctx.save();
    ctx.translate(640, 465);
    ctx.strokeStyle = 'rgba(242, 198, 109, 0.42)';
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 12]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 340, 120, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotating central botanical gear
    ctx.rotate(this.platformAngle);
    ctx.fillStyle = 'rgba(140, 87, 56, 0.36)';
    ctx.strokeStyle = 'rgba(23, 76, 54, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.fillStyle = PALETTE.harvestGold;
      ctx.beginPath();
      ctx.roundRect(-9, -90, 18, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    super.renderEnvironmentProps(ctx, sortingSystem);
  }
}
