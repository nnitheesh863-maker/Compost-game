import { PALETTE } from '../config/gameConfig.js';

export const Easing = {
  linear: (t) => t,
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
  easeOutBack: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2
};

export function springValue(current, target, velocity, stiffness = 220, damping = 18, dt = 0.016) {
  const force = (target - current) * stiffness;
  const accel = force - velocity * damping;
  const nextVel = velocity + accel * dt;
  const nextVal = current + nextVel * dt;
  return { value: nextVal, velocity: nextVel };
}

export class AnimationSystem {
  constructor() {
    this.time = 0;
    this.clouds = [
      { x: 140, y: 88, scale: 1.0, speed: 9 },
      { x: 560, y: 62, scale: 0.78, speed: 6 },
      { x: 980, y: 102, scale: 1.12, speed: 11 }
    ];
    this.butterflies = [
      { x: 220, y: 210, phase: 0.2, speed: 34, color: PALETTE.harvestGold },
      { x: 890, y: 170, phase: 2.1, speed: 28, color: PALETTE.organicOrange },
      { x: 1080, y: 260, phase: 4.0, speed: 32, color: PALETTE.leafGreen }
    ];
    this.grassBlades = Array.from({ length: 42 }, (_, i) => ({
      x: (i / 41) * 1280 + ((i % 3) - 1) * 8,
      h: 22 + (i % 5) * 7,
      phase: i * 0.65,
      hasFlower: i % 7 === 0,
      flowerColor: i % 14 === 0 ? PALETTE.harvestGold : PALETTE.warmCream
    }));
    this.floatingTexts = [];
    this.transitionAlpha = 0;
    this.transitionLabel = '';
  }

  triggerTransition(label = '') {
    this.transitionAlpha = 1;
    this.transitionLabel = label;
  }

  addFloatingText(x, y, text, color = PALETTE.harvestGold, size = 24) {
    this.floatingTexts.push({
      x,
      y,
      startY: y,
      text,
      color,
      size,
      age: 0,
      duration: 1.05
    });
  }

  update(dt) {
    this.time += dt;
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x > 1420) cloud.x = -160;
    }
    for (const b of this.butterflies) {
      b.x += Math.cos(this.time * 0.7 + b.phase) * b.speed * dt;
      b.y += Math.sin(this.time * 1.9 + b.phase) * 20 * dt;
      if (b.x < 40) b.x = 1240;
      if (b.x > 1240) b.x = 40;
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.age += dt;
      const p = Math.min(1, ft.age / ft.duration);
      ft.y = ft.startY - Easing.easeOutCubic(p) * 58;
      if (ft.age >= ft.duration) {
        this.floatingTexts.splice(i, 1);
      }
    }
    if (this.transitionAlpha > 0) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 1.8);
    }
  }

  drawBackground(ctx, theme, camera) {
    const pFar = camera.getParallaxOffset(0.18);
    const pMid = camera.getParallaxOffset(0.36);

    // Sky gradient tailored slightly per level theme within the cohesive palette
    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    if (theme === 'clockwork' || theme === 'sanctuary') {
      sky.addColorStop(0, '#E8D9B5');
      sky.addColorStop(0.55, PALETTE.warmCream);
      sky.addColorStop(1, '#B8D49E');
    } else if (theme === 'greenhouse') {
      sky.addColorStop(0, '#F6ECD4');
      sky.addColorStop(0.55, '#DDE8C6');
      sky.addColorStop(1, '#9CC87C');
    } else {
      sky.addColorStop(0, '#FAF1DA');
      sky.addColorStop(0.5, PALETTE.warmCream);
      sky.addColorStop(1, '#A9D08C');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);

    // Warm sun & volumetric light beams from top-left
    ctx.save();
    const sunGrad = ctx.createRadialGradient(170 + pFar.x, 105 + pFar.y, 14, 170 + pFar.x, 105 + pFar.y, 210);
    sunGrad.addColorStop(0, 'rgba(242, 198, 109, 0.72)');
    sunGrad.addColorStop(0.45, 'rgba(242, 198, 109, 0.22)');
    sunGrad.addColorStop(1, 'rgba(242, 198, 109, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, 620, 420);

    // Sunbeams
    ctx.fillStyle = 'rgba(255, 249, 235, 0.14)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(110 + i * 95 + pFar.x, 0);
      ctx.lineTo(185 + i * 95 + pFar.x, 0);
      ctx.lineTo(430 + i * 160 + pFar.x, 720);
      ctx.lineTo(290 + i * 160 + pFar.x, 720);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Clouds
    for (const c of this.clouds) {
      this._drawCloud(ctx, c.x + pFar.x, c.y + pFar.y, c.scale);
    }

    // Far rolling hills
    ctx.save();
    ctx.translate(pFar.x, pFar.y);
    ctx.fillStyle = '#9BC27D';
    ctx.beginPath();
    ctx.moveTo(-40, 390);
    ctx.bezierCurveTo(220, 310, 440, 385, 700, 345);
    ctx.bezierCurveTo(960, 305, 1140, 360, 1320, 330);
    ctx.lineTo(1320, 720);
    ctx.lineTo(-40, 720);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Mid-ground trees, greenhouse arches, or workshop fence depending on theme
    ctx.save();
    ctx.translate(pMid.x, pMid.y);
    ctx.fillStyle = '#78B957';
    ctx.beginPath();
    ctx.moveTo(-40, 430);
    ctx.bezierCurveTo(260, 375, 510, 435, 780, 395);
    ctx.bezierCurveTo(1020, 360, 1180, 415, 1320, 390);
    ctx.lineTo(1320, 720);
    ctx.lineTo(-40, 720);
    ctx.closePath();
    ctx.fill();

    // Stylized distant tree canopies
    const treePositions = [95, 235, 1030, 1175];
    for (const tx of treePositions) {
      this._drawBackgroundTree(ctx, tx, 385, theme);
    }

    if (theme === 'greenhouse' || theme === 'sanctuary') {
      this._drawGreenhouseSilhouette(ctx, 640, 378);
    } else if (theme === 'clockwork') {
      this._drawClockworkGearsBackdrop(ctx, 640, 340);
    } else if (theme === 'workshop') {
      this._drawWorkshopPergola(ctx);
    }
    ctx.restore();

    // 2.5D Garden / Workbench floor plane
    const floorGrad = ctx.createLinearGradient(0, 410, 0, 720);
    if (theme === 'workshop') {
      floorGrad.addColorStop(0, '#A7724F');
      floorGrad.addColorStop(0.35, PALETTE.richSoil);
      floorGrad.addColorStop(1, '#5D3722');
    } else {
      floorGrad.addColorStop(0, '#629E47');
      floorGrad.addColorStop(0.22, '#4A8239');
      floorGrad.addColorStop(1, '#265336');
    }
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 415, 1280, 305);

    // Rich garden pathway / compost bed ellipse in playfield center
    ctx.save();
    ctx.fillStyle = 'rgba(140, 87, 56, 0.38)';
    ctx.beginPath();
    ctx.ellipse(640, 565, 560, 135, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(241, 230, 204, 0.22)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  drawForeground(ctx, camera) {
    const pFore = camera.getParallaxOffset(0.75);
    ctx.save();

    // Butterflies
    for (const b of this.butterflies) {
      this._drawButterfly(ctx, b.x + pFore.x * 0.5, b.y + pFore.y * 0.5, b.color, b.phase);
    }

    // Swaying meadow grass and wildflowers along bottom frame
    ctx.translate(pFore.x * 0.4, 0);
    for (const blade of this.grassBlades) {
      const sway = Math.sin(this.time * 2.1 + blade.phase) * 5;
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(blade.x, 724);
      ctx.quadraticCurveTo(blade.x + sway * 0.5, 720 - blade.h * 0.55, blade.x + sway, 720 - blade.h);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.leafGreen;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (blade.hasFlower) {
        ctx.fillStyle = blade.flowerColor;
        ctx.beginPath();
        ctx.arc(blade.x + sway, 720 - blade.h, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.organicOrange;
        ctx.beginPath();
        ctx.arc(blade.x + sway, 720 - blade.h, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating score numbers & feedback text
    for (const ft of this.floatingTexts) {
      const p = ft.age / ft.duration;
      const alpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
      const scale = p < 0.2 ? 0.8 + Easing.easeOutBack(p / 0.2) * 0.25 : 1.0;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(ft.x, ft.y);
      ctx.scale(scale, scale);
      ctx.font = `800 ${ft.size}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = PALETTE.forestGreen;
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }

    // Level transition curtain fade
    if (this.transitionAlpha > 0) {
      ctx.fillStyle = `rgba(23, 76, 54, ${this.transitionAlpha * 0.85})`;
      ctx.fillRect(0, 0, 1280, 720);
      if (this.transitionLabel) {
        ctx.globalAlpha = this.transitionAlpha;
        ctx.font = '800 38px "Fraunces", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.warmCream;
        ctx.fillText(this.transitionLabel, 640, 360);
      }
    }
    ctx.restore();
  }

  _drawCloud(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(255, 249, 235, 0.78)';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.arc(26, -8, 30, 0, Math.PI * 2);
    ctx.arc(58, 0, 24, 0, Math.PI * 2);
    ctx.arc(28, 10, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawBackgroundTree(ctx, x, y, theme) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = PALETTE.richSoil;
    ctx.fillRect(-10, -10, 20, 56);
    const canopyColor = theme === 'clockwork' ? '#58974B' : '#4C8B45';
    ctx.fillStyle = canopyColor;
    ctx.beginPath();
    ctx.arc(0, -34, 44, 0, Math.PI * 2);
    ctx.arc(-28, -16, 30, 0, Math.PI * 2);
    ctx.arc(28, -16, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 198, 109, 0.25)';
    ctx.beginPath();
    ctx.arc(-10, -44, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawGreenhouseSilhouette(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(241, 230, 204, 0.35)';
    ctx.strokeStyle = 'rgba(23, 76, 54, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-160, 45);
    ctx.lineTo(-160, -35);
    ctx.quadraticCurveTo(0, -110, 160, -35);
    ctx.lineTo(160, 45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (let gx = -90; gx <= 90; gx += 60) {
      ctx.beginPath();
      ctx.moveTo(gx, 45);
      ctx.lineTo(gx, -58);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawClockworkGearsBackdrop(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.22;
    this._drawGear(ctx, -140, -10, 54, this.time * 0.35, PALETTE.richSoil);
    this._drawGear(ctx, 130, -25, 42, -this.time * 0.45, PALETTE.harvestGold);
    ctx.restore();
  }

  _drawGear(ctx, gx, gy, radius, angle, color) {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-7, -radius, 14, radius * 0.35);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.warmCream;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawWorkshopPergola(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(140, 87, 56, 0.36)';
    ctx.fillRect(150, 360, 18, 65);
    ctx.fillRect(1112, 360, 18, 65);
    ctx.fillRect(130, 345, 1020, 16);
    ctx.restore();
  }

  _drawButterfly(ctx, x, y, color, phase) {
    const flap = Math.abs(Math.sin(this.time * 10 + phase));
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = PALETTE.forestGreen;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-6 * flap, -3, 7 * flap + 1.5, 5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(6 * flap, -3, 7 * flap + 1.5, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.forestGreen;
    ctx.fillRect(-1.2, -6, 2.4, 11);
    ctx.restore();
  }
}
