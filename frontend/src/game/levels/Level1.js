import { BaseLevel } from './BaseLevel.js';
import { PALETTE } from '../config/gameConfig.js';
import { CompostBin } from '../entities/CompostBin.js';

export class Level1 extends BaseLevel {
  createBins() {
    return [
      new CompostBin({ id: 'bin-green', category: 'green', x: 270, y: 565 }),
      new CompostBin({ id: 'bin-brown', category: 'brown', x: 640, y: 565 }),
      new CompostBin({ id: 'bin-finished', category: 'finished', x: 1010, y: 565 })
    ];
  }

  renderEnvironmentProps(ctx) {
    super.renderEnvironmentProps(ctx);
    // Sunlit stone garden pads where materials rest gently in Level 1
    ctx.save();
    for (const px of [310, 640, 970]) {
      ctx.fillStyle = 'rgba(241, 230, 204, 0.25)';
      ctx.strokeStyle = 'rgba(23, 76, 54, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(px, 310, 125, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Friendly tutorial banner on the garden stage
    ctx.fillStyle = 'rgba(23, 76, 54, 0.82)';
    ctx.beginPath();
    ctx.roundRect(355, 118, 570, 42, 21);
    ctx.fill();
    ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = PALETTE.warmCream;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Drag organic materials into Green (Nitrogen), Brown (Carbon), or Finished Compost!', 640, 139);
    ctx.restore();
  }
}
