import { LEVELS } from '../game/config/levelConfig.js';
import { audioManager } from '../services/audio.js';
import { animatePanelIn, animatePanelOut } from './MainMenu.js';

export class VictoryScreen {
  constructor(root, callbacks) {
    this.root = root;
    this.callbacks = callbacks;

    this.titleEl = root.querySelector('#victory-subtitle');
    this.starsEl = root.querySelector('#victory-stars');
    this.scoreEl = root.querySelector('#victory-score');
    this.accuracyEl = root.querySelector('#victory-accuracy');
    this.timeBonusEl = root.querySelector('#victory-time-bonus');
    this.sortedEl = root.querySelector('#victory-sorted');
    this.trophyCardEl = root.querySelector('#victory-trophy-card');
    this.nextBtn = root.querySelector('#btn-next-level');

    this.nextBtn?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onNextLevel?.();
    });
    root.querySelector('#btn-victory-replay')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onReplay?.();
    });
    root.querySelector('#btn-victory-menu')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onMainMenu?.();
    });
  }

  show(result) {
    if (this.titleEl) {
      this.titleEl.textContent = `Level ${result.levelNumber}: ${result.levelTitle} Complete!`;
    }
    if (this.starsEl) {
      this.starsEl.innerHTML = [1, 2, 3]
        .map((n) => `<span class="victory-star ${n <= result.stars ? 'is-earned' : ''}" aria-hidden="true">★</span>`)
        .join('');
      this.starsEl.setAttribute('aria-label', `${result.stars} out of 3 stars`);
    }
    if (this.scoreEl) this.scoreEl.textContent = result.score.toLocaleString();
    if (this.accuracyEl) this.accuracyEl.textContent = `${result.accuracy}%`;
    if (this.timeBonusEl) this.timeBonusEl.textContent = `+${result.timeBonus}`;
    if (this.sortedEl) this.sortedEl.textContent = String(result.correctCount);

    if (this.trophyCardEl) {
      this.trophyCardEl.classList.toggle('is-hidden', !result.awardsTrophy);
    }

    const hasNext = result.levelNumber < LEVELS.length;
    if (this.nextBtn) {
      this.nextBtn.classList.toggle('is-hidden', !hasNext);
    }

    animatePanelIn(this.root);
    (hasNext ? this.nextBtn : this.root.querySelector('#btn-victory-replay'))?.focus();
  }

  hide(cb) {
    animatePanelOut(this.root, cb);
  }
}
