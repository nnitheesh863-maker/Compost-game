export class InputManager {
  constructor(canvasManager) {
    this.canvasManager = canvasManager;
    this.canvas = canvasManager.canvas;
    this.activePointerId = null;
    this.pointerPos = { x: 640, y: 360 };
    this.isDown = false;

    this.callbacks = {
      onPointerDown: null,
      onPointerMove: null,
      onPointerUp: null,
      onPauseToggle: null,
      onRestart: null
    };

    this._handlePointerDown = this._onPointerDown.bind(this);
    this._handlePointerMove = this._onPointerMove.bind(this);
    this._handlePointerUp = this._onPointerUp.bind(this);
    this._handleKeyDown = this._onKeyDown.bind(this);

    this.canvas.addEventListener('pointerdown', this._handlePointerDown);
    window.addEventListener('pointermove', this._handlePointerMove);
    window.addEventListener('pointerup', this._handlePointerUp);
    window.addEventListener('pointercancel', this._handlePointerUp);
    window.addEventListener('keydown', this._handleKeyDown);
  }

  setCallbacks(callbacks) {
    Object.assign(this.callbacks, callbacks);
  }

  _onPointerDown(e) {
    if (this.activePointerId !== null) return;
    e.preventDefault();
    this.activePointerId = e.pointerId;
    this.isDown = true;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    const world = this.canvasManager.clientToWorld(e.clientX, e.clientY);
    this.pointerPos = world;
    this.callbacks.onPointerDown?.(world, e);
  }

  _onPointerMove(e) {
    const world = this.canvasManager.clientToWorld(e.clientX, e.clientY);
    this.pointerPos = world;
    const normX = (world.x / this.canvasManager.logicalWidth) * 2 - 1;
    const normY = (world.y / this.canvasManager.logicalHeight) * 2 - 1;
    this.callbacks.onPointerMove?.(world, { normX, normY }, e.pointerId === this.activePointerId);
  }

  _onPointerUp(e) {
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
    const world = this.canvasManager.clientToWorld(e.clientX, e.clientY);
    this.pointerPos = world;
    this.isDown = false;
    this.activePointerId = null;
    try {
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic events
    }
    this.callbacks.onPointerUp?.(world, e);
  }

  _onKeyDown(e) {
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      this.callbacks.onPauseToggle?.();
    } else if (e.key === 'r' || e.key === 'R') {
      this.callbacks.onRestart?.();
    }
  }

  destroy() {
    this.canvas.removeEventListener('pointerdown', this._handlePointerDown);
    window.removeEventListener('pointermove', this._handlePointerMove);
    window.removeEventListener('pointerup', this._handlePointerUp);
    window.removeEventListener('pointercancel', this._handlePointerUp);
    window.removeEventListener('keydown', this._handleKeyDown);
  }
}
