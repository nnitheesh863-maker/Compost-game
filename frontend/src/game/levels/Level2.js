import { BaseLevel } from './BaseLevel.js';
import { PALETTE } from '../config/gameConfig.js';
import { CompostBin } from '../entities/CompostBin.js';

export class Level2 extends BaseLevel {
  createConveyors() {
    return [
      { lane: 0, startX: 130, endX: 1150, y: 270, speed: this.config.conveyorSpeed || 68 }
    ];
  }

  createBins() {
    return [
      new CompostBin({ id: 'bin-green', category: 'green', x: 260, y: 565 }),
      new CompostBin({ id: 'bin-brown', category: 'brown', x: 640, y: 565 }),
      new CompostBin({ id: 'bin-finished', category: 'finished', x: 1020, y: 565 })
    ];
  }

  renderEnvironmentProps(ctx) {
    // Timber workshop workbench planks behind the belt
    ctx.save();
    ctx.fillStyle = 'rgba(140, 87, 56, 0.25)';
    ctx.strokeStyle = 'rgba(23, 76, 54, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(110, 210, 1060, 118, 22);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = PALETTE.forestGreen;
    ctx.textAlign = 'center';
    ctx.fillText('WORKSHOP CONVEYOR • Build combos with accurate consecutive sorts!', 640, 200);
    ctx.restore();

    super.renderEnvironmentProps(ctx);
  }
}
