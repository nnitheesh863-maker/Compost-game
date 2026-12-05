export class GameLoop {
  constructor(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.running = false;
    this.paused = false;
    this.rafId = null;
    this.lastTime = 0;
    this._tick = this._loop.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._tick);
  }

  setPaused(paused) {
    this.paused = paused;
    if (!paused) {
      this.lastTime = performance.now();
    }
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _loop(now) {
    if (!this.running) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);

    if (!this.paused) {
      this.updateFn(dt);
    }
    this.renderFn(dt);
    this.rafId = requestAnimationFrame(this._tick);
  }
}
