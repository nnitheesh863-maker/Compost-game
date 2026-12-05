import { PALETTE } from '../config/gameConfig.js';
import { springValue } from '../systems/AnimationSystem.js';

export class OrganicItem {
  constructor({ id, data, x, y, isBonus = false, onConveyor = false, conveyorLane = 0 }) {
    this.uid = id;
    this.data = data;
    this.isBonus = isBonus;
    this.x = x;
    this.y = y;
    this.homeX = x;
    this.homeY = y;
    this.radius = 34;

    this.onConveyor = onConveyor;
    this.conveyorLane = conveyorLane;

    this.isDragging = false;
    this.returning = false;
    this.bobPhase = Math.random() * Math.PI * 2;
    this.rotation = (Math.random() - 0.5) * 0.28;
    this.scale = 0.82;
    this.scaleVel = 0;
    this.targetScale = 1.0;
    this.shakeTimer = 0;
    this.age = 0;
    this.hovered = false;
  }

  startDrag(px, py) {
    this.isDragging = true;
    this.returning = false;
    this.onConveyor = false;
    this.targetScale = 1.18;
    this.x = px;
    this.y = py;
  }

  dragTo(px, py) {
    if (!this.isDragging) return;
    this.x = Math.max(48, Math.min(1232, px));
    this.y = Math.max(60, Math.min(685, py));
  }

  returnToHome(safeX = this.homeX, safeY = this.homeY, isError = false) {
    this.isDragging = false;
    this.returning = true;
    this.homeX = Math.max(120, Math.min(1160, safeX));
    this.homeY = Math.max(210, Math.min(460, safeY));
    this.targetScale = 1.0;
    if (isError) {
      this.shakeTimer = 0.45;
    }
  }

  update(dt, conveyorSpeed = 0) {
    this.age += dt;
    const s = springValue(this.scale, this.hovered && !this.isDragging ? 1.08 : this.targetScale, this.scaleVel, 260, 18, dt);
    this.scale = s.value;
    this.scaleVel = s.velocity;

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.isDragging) {
      this.rotation *= 0.88;
      return;
    }

    if (this.returning) {
      const dx = this.homeX - this.x;
      const dy = this.homeY - this.y;
      if (Math.hypot(dx, dy) < 4) {
        this.x = this.homeX;
        this.y = this.homeY;
        this.returning = false;
      } else {
        this.x += dx * Math.min(1, dt * 11);
        this.y += dy * Math.min(1, dt * 11);
      }
    } else if (this.onConveyor && conveyorSpeed > 0) {
      this.x += conveyorSpeed * dt;
      this.homeX = this.x;
      if (this.x > 1130) {
        // Loop gently back to belt entry so objects never disappear unfairly
        this.x = 150;
        this.homeX = 150;
      }
    }
  }

  render(ctx) {
    const bob = this.isDragging ? -6 : Math.sin(this.age * 2.8 + this.bobPhase) * 3.5;
    const shakeX = this.shakeTimer > 0 ? Math.sin(this.shakeTimer * 48) * 7 : 0;

    ctx.save();
    // Ground / belt shadow
    ctx.fillStyle = this.isDragging ? 'rgba(14, 49, 35, 0.2)' : 'rgba(14, 49, 35, 0.28)';
    const shadowOffset = this.isDragging ? 26 : 22;
    ctx.beginPath();
    ctx.ellipse(this.x + shakeX, this.y + shadowOffset, 26 * this.scale, 8 * this.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(this.x + shakeX, this.y + bob);
    ctx.rotate(this.rotation + (this.isBonus ? Math.sin(this.age * 3) * 0.1 : 0));
    ctx.scale(this.scale, this.scale);

    // Glow halo for active drag or special bonus
    if (this.isDragging || this.isBonus) {
      ctx.fillStyle = this.isBonus ? 'rgba(242, 198, 109, 0.36)' : 'rgba(255, 249, 235, 0.34)';
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
    }

    // Card-medallion backing for crisp readability over any terrain
    ctx.fillStyle = this.shakeTimer > 0 ? '#FCE2DB' : 'rgba(241, 230, 204, 0.92)';
    ctx.strokeStyle = this.shakeTimer > 0 ? PALETTE.warningRed : PALETTE.forestGreen;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    this._drawMaterialArtwork(ctx, this.data.shape);
    ctx.restore();

    // Hover / Drag label pill
    if (this.isDragging || this.hovered) {
      ctx.save();
      ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
      const label = this.data.name;
      const w = ctx.measureText(label).width + 20;
      const lx = this.x;
      const ly = this.y - 46;
      ctx.fillStyle = PALETTE.forestGreen;
      ctx.beginPath();
      ctx.roundRect(lx - w * 0.5, ly - 13, w, 24, 12);
      ctx.fill();
      ctx.fillStyle = PALETTE.warmCream;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx, ly - 1);
      ctx.restore();
    }
  }

  _drawMaterialArtwork(ctx, shape) {
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    switch (shape) {
      case 'apple': {
        ctx.fillStyle = PALETTE.organicOrange;
        ctx.beginPath();
        ctx.arc(-6, 1, 10, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(6, 1, 10, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.warmCream;
        ctx.beginPath();
        ctx.ellipse(0, 1, 6, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.richSoil;
        ctx.fillRect(-1.5, -16, 3, 7);
        ctx.fillStyle = PALETTE.leafGreen;
        ctx.beginPath();
        ctx.ellipse(6, -13, 6, 3.2, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'carrot': {
        ctx.fillStyle = PALETTE.organicOrange;
        ctx.beginPath();
        ctx.moveTo(-12, 12);
        ctx.lineTo(4, -8);
        ctx.lineTo(11, -1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.leafGreen;
        ctx.beginPath();
        ctx.ellipse(9, -10, 8, 4, -0.8, 0, Math.PI * 2);
        ctx.ellipse(13, -5, 7, 3.5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'banana': {
        ctx.fillStyle = PALETTE.harvestGold;
        ctx.beginPath();
        ctx.moveTo(-14, -6);
        ctx.quadraticCurveTo(0, 18, 16, -4);
        ctx.quadraticCurveTo(2, 7, -14, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'grass': {
        ctx.fillStyle = PALETTE.leafGreen;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 4, 14);
          ctx.quadraticCurveTo(i * 6, -4, i * 7, -15 + Math.abs(i) * 3);
          ctx.lineTo(i * 4 + 3, 14);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'coffee': {
        ctx.fillStyle = PALETTE.darkSoil;
        ctx.beginPath();
        ctx.moveTo(-16, 12);
        ctx.quadraticCurveTo(0, -16, 16, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.harvestGold;
        ctx.beginPath();
        ctx.arc(-5, 4, 2, 0, Math.PI * 2);
        ctx.arc(4, 2, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'eggshell': {
        ctx.fillStyle = PALETTE.softCream;
        ctx.beginPath();
        ctx.moveTo(-14, 2);
        ctx.arc(0, 2, 14, 0, Math.PI);
        ctx.lineTo(-9, -4);
        ctx.lineTo(-2, 3);
        ctx.lineTo(5, -5);
        ctx.lineTo(14, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'herb': {
        ctx.strokeStyle = PALETTE.forestGreen;
        ctx.beginPath();
        ctx.moveTo(-10, 14);
        ctx.quadraticCurveTo(0, 0, 10, -14);
        ctx.stroke();
        ctx.fillStyle = PALETTE.leafGreen;
        ctx.beginPath();
        ctx.ellipse(-4, 2, 7, 4, -0.7, 0, Math.PI * 2);
        ctx.ellipse(5, -5, 7, 4, 0.5, 0, Math.PI * 2);
        ctx.ellipse(10, -13, 6, 3.5, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'leaf': {
        ctx.fillStyle = PALETTE.organicOrange;
        ctx.beginPath();
        ctx.moveTo(-14, 12);
        ctx.quadraticCurveTo(-10, -12, 14, -12);
        ctx.quadraticCurveTo(10, 10, -14, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-16, 14);
        ctx.lineTo(8, -6);
        ctx.stroke();
        break;
      }
      case 'twig': {
        ctx.strokeStyle = PALETTE.richSoil;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-14, 10);
        ctx.lineTo(14, -10);
        ctx.moveTo(-2, 1);
        ctx.lineTo(-8, -11);
        ctx.moveTo(4, -3);
        ctx.lineTo(14, 4);
        ctx.stroke();
        break;
      }
      case 'cardboard': {
        ctx.fillStyle = '#C9986B';
        ctx.beginPath();
        ctx.roundRect(-14, -11, 28, 22, 3);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = PALETTE.richSoil;
        ctx.beginPath();
        ctx.moveTo(-10, -4);
        ctx.lineTo(10, -4);
        ctx.moveTo(-10, 2);
        ctx.lineTo(10, 2);
        ctx.moveTo(-10, 8);
        ctx.lineTo(4, 8);
        ctx.stroke();
        break;
      }
      case 'straw': {
        ctx.strokeStyle = PALETTE.harvestGold;
        ctx.lineWidth = 3.5;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(-14, i * 4 + 4);
          ctx.lineTo(14, -i * 3 - 2);
          ctx.stroke();
        }
        ctx.fillStyle = PALETTE.richSoil;
        ctx.fillRect(-3, -6, 6, 12);
        break;
      }
      case 'pinecone': {
        ctx.fillStyle = PALETTE.richSoil;
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 15, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = PALETTE.harvestGold;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-7, -4);
        ctx.lineTo(7, -2);
        ctx.moveTo(-8, 3);
        ctx.lineTo(8, 5);
        ctx.stroke();
        break;
      }
      case 'compost_mound':
      case 'soil_pot':
      case 'humus_scoop': {
        ctx.fillStyle = PALETTE.darkSoil;
        ctx.beginPath();
        ctx.moveTo(-17, 12);
        ctx.quadraticCurveTo(0, -14, 17, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.leafGreen;
        ctx.beginPath();
        ctx.ellipse(0, -10, 4, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.harvestGold;
        ctx.beginPath();
        ctx.arc(-6, 5, 2, 0, Math.PI * 2);
        ctx.arc(6, 7, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'worm_star':
      case 'dew_gem':
      default: {
        ctx.fillStyle = PALETTE.harvestGold;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const outer = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const inner = outer + Math.PI / 5;
          ctx.lineTo(Math.cos(outer) * 16, Math.sin(outer) * 16);
          ctx.lineTo(Math.cos(inner) * 7, Math.sin(inner) * 7);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
    }
  }
}
