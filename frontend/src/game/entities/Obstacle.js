import { PALETTE } from '../config/gameConfig.js';

export class Obstacle {
  constructor({ id, x, y, width = 128, height = 34, cycleDuration = 7.0, phase = 0, label = 'Thorny Vine Gate' }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.cycleDuration = cycleDuration;
    this.time = phase;
    this.label = label;
    this.active = true;
    this.warning = false;
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  update(dt) {
    this.time += dt;
    const cyclePos = (this.time % this.cycleDuration) / this.cycleDuration;
    // Active for 55% of cycle, warning briefly before closing
    this.active = cyclePos < 0.55;
    this.warning = cyclePos >= 0.85 || (cyclePos >= 0.45 && cyclePos < 0.55);
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (!this.active) {
      // Inactive stone anchors so players know where the gate rises
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = this.warning ? PALETTE.organicOrange : PALETTE.forestGreen;
      ctx.setLineDash([7, 7]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-this.width * 0.5, -this.height * 0.5, this.width, this.height, 14);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Shadow
    ctx.fillStyle = 'rgba(14, 49, 35, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, this.height * 0.55, this.width * 0.48, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mossy timber & bramble barrier
    ctx.fillStyle = this.warning ? PALETTE.organicOrange : PALETTE.richSoil;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-this.width * 0.5, -this.height * 0.5, this.width, this.height, 14);
    ctx.fill();
    ctx.stroke();

    // Vine thorns
    ctx.strokeStyle = PALETTE.leafGreen;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-this.width * 0.42, 0);
    ctx.bezierCurveTo(-this.width * 0.2, -10, this.width * 0.2, 10, this.width * 0.42, 0);
    ctx.stroke();

    ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = PALETTE.warmCream;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BLOCKED', 0, 0);

    ctx.restore();
  }
}
