import { audioManager } from '../services/audio.js';
import { animatePanelIn, animatePanelOut } from './MainMenu.js';

export class GameOverScreen {
  constructor(root, callbacks) {
    this.root = root;
    this.callbacks = callbacks;

    this.reasonEl = root.querySelector('#gameover-reason');
    this.scoreEl = root.querySelector('#gameover-score');
    this.accuracyEl = root.querySelector('#gameover-accuracy');

    root.querySelector('#btn-gameover-retry')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onRetry?.();
    });
    root.querySelector('#btn-gameover-menu')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onMainMenu?.();
    });
  }

  show(data) {
    if (this.reasonEl) this.reasonEl.textContent = data.reason;
    if (this.scoreEl) this.scoreEl.textContent = `${data.score.toLocaleString()} / ${data.targetScore.toLocaleString()}`;
    if (this.accuracyEl) this.accuracyEl.textContent = `${data.accuracy}%`;

    animatePanelIn(this.root);
    this.root.querySelector('#btn-gameover-retry')?.focus();
  }

  hide(cb) {
    animatePanelOut(this.root, cb);
  }
}
