import { PALETTE } from '../config/gameConfig.js';
import { COMPOST_CATEGORIES } from '../config/materials.js';
import { springValue } from '../systems/AnimationSystem.js';

export class CompostBin {
  constructor({ id, category, x, y, width = 166, height = 148, motion = null }) {
    this.id = id;
    this.category = category;
    this.meta = COMPOST_CATEGORIES[category];
    this.label = this.meta.name;
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.motion = motion; // { type: 'orbit'|'slide', cx, cy, rx, ry, speed, phase }

    this.time = 0;
    this.lidOpen = 0;
    this.scale = 1;
    this.scaleVel = 0;
    this.feedbackState = null; // 'correct' | 'wrong' | null
    this.feedbackTimer = 0;
    this.isHighlighted = false;
    this.isCompatibleHint = false;
  }

  triggerFeedback(type) {
    this.feedbackState = type;
    this.feedbackTimer = 0.55;
    if (type === 'correct') {
      this.scale = 1.14;
    } else {
      this.scale = 0.92;
    }
  }

  update(dt, hovered = false, compatible = false) {
    this.time += dt;
    this.isHighlighted = hovered;
    this.isCompatibleHint = compatible;

    if (this.motion) {
      const t = this.time * this.motion.speed + (this.motion.phase || 0);
      if (this.motion.type === 'orbit') {
        this.x = this.motion.cx + Math.cos(t) * this.motion.rx;
        this.y = this.motion.cy + Math.sin(t) * this.motion.ry;
      } else if (this.motion.type === 'slide') {
        this.x = this.baseX + Math.sin(t) * (this.motion.rangeX || 90);
        this.y = this.baseY + Math.cos(t * 0.8) * (this.motion.rangeY || 0);
      }
    }

    const targetLid = hovered ? 1 : 0;
    this.lidOpen += (targetLid - this.lidOpen) * Math.min(1, dt * 12);

    const targetScale = hovered ? 1.06 : 1.0;
    const s = springValue(this.scale, targetScale, this.scaleVel, 240, 16, dt);
    this.scale = s.value;
    this.scaleVel = s.velocity;

    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
      if (this.feedbackTimer === 0) this.feedbackState = null;
    }
  }

  render(ctx) {
    const wobble = this.feedbackState === 'wrong' ? Math.sin(this.feedbackTimer * 44) * 8 : 0;
    const w = this.width;
    const h = this.height;

    ctx.save();
    // Ambient ground shadow
    ctx.fillStyle = 'rgba(14, 49, 35, 0.34)';
    ctx.beginPath();
    ctx.ellipse(this.x + wobble, this.y + h * 0.48, w * 0.48 * this.scale, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(this.x + wobble, this.y);
    ctx.scale(this.scale, this.scale);

    // Compatible / hovered / feedback aura
    if (this.isHighlighted || this.isCompatibleHint || this.feedbackState) {
      let auraColor = 'rgba(242, 198, 109, 0.35)';
      if (this.feedbackState === 'correct') auraColor = 'rgba(120, 185, 87, 0.55)';
      else if (this.feedbackState === 'wrong') auraColor = 'rgba(212, 91, 71, 0.52)';
      else if (this.isCompatibleHint) auraColor = 'rgba(120, 185, 87, 0.32)';

      ctx.fillStyle = auraColor;
      ctx.beginPath();
      ctx.roundRect(-w * 0.57, -h * 0.54, w * 1.14, h * 1.08, 26);
      ctx.fill();
    }

    // 2.5D Bin body
    const bodyColor = this.meta.color;
    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-w * 0.44, -h * 0.25, w * 0.88, h * 0.72, 16);
    ctx.fill();
    ctx.stroke();

    // Inner recessed wood slats / shading
    ctx.fillStyle = 'rgba(14, 49, 35, 0.16)';
    ctx.beginPath();
    ctx.roundRect(-w * 0.36, -h * 0.14, w * 0.72, h * 0.54, 10);
    ctx.fill();

    // Vertical timber ribs for 2.5D tactile wood feel
    ctx.strokeStyle = 'rgba(23, 76, 54, 0.28)';
    ctx.lineWidth = 2;
    for (const rx of [-w * 0.22, 0, w * 0.22]) {
      ctx.beginPath();
      ctx.moveTo(rx, -h * 0.12);
      ctx.lineTo(rx, h * 0.38);
      ctx.stroke();
    }

    // Hinged animated lid
    ctx.save();
    ctx.translate(-w * 0.46, -h * 0.25);
    ctx.rotate(-this.lidOpen * 0.36);
    ctx.fillStyle = this.category === 'finished' ? PALETTE.harvestGold : PALETTE.forestGreen;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(0, -24, w * 0.92, 26, 10);
    ctx.fill();
    ctx.stroke();

    // Lid handle
    ctx.fillStyle = PALETTE.warmCream;
    ctx.beginPath();
    ctx.roundRect(w * 0.34, -33, w * 0.24, 11, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Category Emblem Medallion
    ctx.fillStyle = PALETTE.warmCream;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, h * 0.08, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    this._drawCategoryIcon(ctx, 0, h * 0.08);

    // Label banner below emblem
    ctx.fillStyle = PALETTE.forestGreen;
    ctx.beginPath();
    ctx.roundRect(-w * 0.42, h * 0.31, w * 0.84, 28, 10);
    ctx.fill();

    ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = PALETTE.warmCream;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.meta.name.toUpperCase(), 0, h * 0.31 + 14);

    // Subtitle pill
    ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = PALETTE.harvestGold;
    ctx.fillText(this.meta.subtitle, 0, -h * 0.44);

    ctx.restore();
  }

  _drawCategoryIcon(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (this.category === 'green') {
      ctx.fillStyle = PALETTE.leafGreen;
      ctx.beginPath();
      ctx.moveTo(-10, 10);
      ctx.quadraticCurveTo(-8, -10, 12, -10);
      ctx.quadraticCurveTo(10, 10, -10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, 10);
      ctx.lineTo(6, -5);
      ctx.stroke();
    } else if (this.category === 'brown') {
      ctx.strokeStyle = PALETTE.richSoil;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(12, -8);
      ctx.moveTo(-1, -1);
      ctx.lineTo(-6, -10);
      ctx.moveTo(4, -3);
      ctx.lineTo(11, 4);
      ctx.stroke();
    } else {
      ctx.fillStyle = PALETTE.richSoil;
      ctx.beginPath();
      ctx.moveTo(-14, 10);
      ctx.quadraticCurveTo(0, -8, 14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.leafGreen;
      ctx.beginPath();
      ctx.ellipse(0, -6, 4, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}
