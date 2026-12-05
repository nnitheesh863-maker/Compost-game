import { PALETTE } from '../config/gameConfig.js';

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.ambientTimer = 0;
  }

  emitBurst(x, y, count = 18, palette = [PALETTE.leafGreen, PALETTE.harvestGold, PALETTE.warmCream], kind = 'spark') {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 75 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 65,
        gravity: kind === 'soil' ? 380 : 220,
        size: 4 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 0.9,
        color: palette[i % palette.length],
        kind
      });
    }
  }

  emitVictoryFireworks(x, y) {
    const colors = [PALETTE.leafGreen, PALETTE.harvestGold, PALETTE.organicOrange, PALETTE.warmCream];
    this.emitBurst(x, y, 26, colors, 'leaf');
    this.emitBurst(x, y, 16, [PALETTE.harvestGold, PALETTE.warmCream], 'flower');
  }

  emitSoilSplash(x, y) {
    this.emitBurst(x, y, 14, [PALETTE.richSoil, PALETTE.darkSoil, PALETTE.harvestGold], 'soil');
  }

  update(dt) {
    this.ambientTimer += dt;
    if (this.ambientTimer >= 0.35 && this.particles.length < 130) {
      this.ambientTimer = 0;
      // Floating golden pollen mote or falling garden leaf
      const isLeaf = Math.random() < 0.32;
      this.particles.push({
        x: Math.random() * 1280,
        y: isLeaf ? -12 : 120 + Math.random() * 440,
        vx: isLeaf ? 22 + Math.random() * 24 : (Math.random() - 0.5) * 18,
        vy: isLeaf ? 34 + Math.random() * 22 : -8 - Math.random() * 14,
        gravity: 0,
        size: isLeaf ? 6 + Math.random() * 4 : 2.2 + Math.random() * 2.3,
        rotation: Math.random() * Math.PI * 2,
        vRot: isLeaf ? (Math.random() - 0.5) * 2.5 : 0,
        life: isLeaf ? 9.0 : 4.2,
        maxLife: isLeaf ? 9.0 : 4.2,
        color: isLeaf ? (Math.random() < 0.5 ? PALETTE.leafGreen : PALETTE.organicOrange) : PALETTE.harvestGold,
        kind: isLeaf ? 'ambient_leaf' : 'pollen'
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0 || p.y > 760) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRot * dt;
      if (p.kind === 'ambient_leaf') {
        p.x += Math.sin(p.life * 2.6) * 18 * dt;
      }
    }
  }

  render(ctx) {
    for (const p of this.particles) {
      const alpha = Math.min(1, p.life / (p.maxLife * 0.45));
      ctx.save();
      ctx.globalAlpha = p.kind === 'pollen' ? alpha * 0.55 : alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.kind === 'leaf' || p.kind === 'ambient_leaf') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.25, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.forestGreen;
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (p.kind === 'flower') {
        for (let k = 0; k < 5; k++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(p.size * 0.5, 0, p.size * 0.45, p.size * 0.28, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = PALETTE.forestGreen;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
