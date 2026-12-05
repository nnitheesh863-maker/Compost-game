import { GAME_CONFIG } from '../config/gameConfig.js';

export class CanvasManager {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d', { alpha: false });
    this.logicalWidth = GAME_CONFIG.referenceWidth;
    this.logicalHeight = GAME_CONFIG.referenceHeight;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.dpr = 1;
    this.cssWidth = this.logicalWidth;
    this.cssHeight = this.logicalHeight;

    this._onResize = this.resize.bind(this);
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  resize() {
    const parent = this.canvas.parentElement;
    const rect = parent
      ? parent.getBoundingClientRect()
      : { width: window.innerWidth, height: window.innerHeight };

    this.cssWidth = Math.max(320, Math.floor(rect.width));
    this.cssHeight = Math.max(240, Math.floor(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.maxDpr);

    this.canvas.width = Math.round(this.cssWidth * this.dpr);
    this.canvas.height = Math.round(this.cssHeight * this.dpr);
    this.canvas.style.width = `${this.cssWidth}px`;
    this.canvas.style.height = `${this.cssHeight}px`;

    const scaleX = this.cssWidth / this.logicalWidth;
    const scaleY = this.cssHeight / this.logicalHeight;
    this.scale = Math.min(scaleX, scaleY);
    this.offsetX = (this.cssWidth - this.logicalWidth * this.scale) * 0.5;
    this.offsetY = (this.cssHeight - this.logicalHeight * this.scale) * 0.5;
  }

  beginFrame(cameraOffset = { x: 0, y: 0 }) {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#0E3123';
    ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);

    ctx.translate(
      this.offsetX + cameraOffset.x * this.scale,
      this.offsetY + cameraOffset.y * this.scale
    );
    ctx.scale(this.scale, this.scale);

    // Clip to logical stage so parallax bleed never leaks past the stage frame
    ctx.beginPath();
    ctx.rect(0, 0, this.logicalWidth, this.logicalHeight);
    ctx.clip();
  }

  endFrame() {
    this.ctx.restore();
  }

  clientToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    return {
      x: (localX - this.offsetX) / this.scale,
      y: (localY - this.offsetY) / this.scale
    };
  }

  destroy() {
    window.removeEventListener('resize', this._onResize);
  }
}
