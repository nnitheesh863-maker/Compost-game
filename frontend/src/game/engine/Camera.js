export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.shakeIntensity = 0;
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.ambientTime = 0;
    this.pointerNormX = 0;
    this.pointerNormY = 0;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
  }

  setPointerNormalized(nx, ny) {
    this.pointerNormX = Math.max(-1, Math.min(1, nx));
    this.pointerNormY = Math.max(-1, Math.min(1, ny));
  }

  shake(intensity = 8, duration = 0.28) {
    if (this.reducedMotion) return;
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = duration;
    this.shakeTime = duration;
  }

  update(dt) {
    this.ambientTime += dt;
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const decay = this.shakeDuration > 0 ? this.shakeTime / this.shakeDuration : 0;
      const mag = this.shakeIntensity * decay * decay;
      this.x = (Math.random() * 2 - 1) * mag;
      this.y = (Math.random() * 2 - 1) * mag;
      if (this.shakeTime === 0) {
        this.shakeIntensity = 0;
        this.x = 0;
        this.y = 0;
      }
    } else if (!this.reducedMotion) {
      // Gentle living-garden camera drift
      this.x = Math.sin(this.ambientTime * 0.45) * 1.8;
      this.y = Math.cos(this.ambientTime * 0.35) * 1.2;
    }
  }

  getParallaxOffset(depthFactor = 0.2) {
    if (this.reducedMotion) return { x: 0, y: 0 };
    return {
      x: -this.pointerNormX * 14 * depthFactor + this.x * depthFactor,
      y: -this.pointerNormY * 7 * depthFactor + this.y * depthFactor
    };
  }
}
