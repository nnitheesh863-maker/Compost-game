import { audioManager } from '../services/audio.js';
import { animatePanelIn, animatePanelOut } from './MainMenu.js';

export class PauseMenu {
  constructor(root, callbacks) {
    this.root = root;
    this.callbacks = callbacks;

    root.querySelector('#btn-resume')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onResume?.();
    });
    root.querySelector('#btn-pause-restart')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onRestart?.();
    });
    root.querySelector('#btn-pause-settings')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onSettings?.();
    });
    root.querySelector('#btn-pause-menu')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onMainMenu?.();
    });
  }

  show() {
    animatePanelIn(this.root);
    this.root.querySelector('#btn-resume')?.focus();
  }

  hide(cb) {
    animatePanelOut(this.root, cb);
  }
}
