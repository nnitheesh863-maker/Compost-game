import { LEVELS } from '../game/config/levelConfig.js';
import { audioManager } from '../services/audio.js';
import { animatePanelIn, animatePanelOut } from './MainMenu.js';

export class LevelSelection {
  constructor(root, callbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.gridEl = root.querySelector('#levels-grid');
    root.querySelector('#btn-levels-back')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onBack?.();
    });
  }

  render(progress, levels = LEVELS) {
    if (!this.gridEl) return;
    const unlocked = progress?.unlockedLevel || 1;
    const levelStats = progress?.levels || {};

    this.gridEl.innerHTML = levels
      .map((lvl) => {
        const isUnlocked = lvl.number <= unlocked;
        const stat = levelStats[lvl.number] || {};
        const stars = stat.stars || 0;
        const starIcons = [1, 2, 3]
          .map((n) => `<span class="star ${n <= stars ? 'is-earned' : ''}" aria-hidden="true">★</span>`)
          .join('');

        return `
        <button
          type="button"
          class="level-card ${isUnlocked ? '' : 'is-locked'}"
          data-level="${lvl.number}"
          ${isUnlocked ? '' : 'disabled aria-disabled="true"'}
        >
          <div class="level-card-top">
            <span class="level-num">Level ${lvl.number}</span>
            <span class="level-diff diff-${lvl.difficulty.toLowerCase()}">${lvl.difficulty}</span>
          </div>
          <h3 class="level-title">${lvl.title}</h3>
          <p class="level-desc">${lvl.description}</p>
          <div class="level-card-bottom">
            <div class="level-stars" aria-label="${stars} of 3 stars">${starIcons}</div>
            <span class="level-best">${stat.bestScore ? `Best: ${stat.bestScore.toLocaleString()}` : isUnlocked ? 'Ready to Play' : 'Locked'}</span>
          </div>
        </button>`;
      })
      .join('');

    this.gridEl.querySelectorAll('.level-card:not([disabled])').forEach((btn) => {
      btn.addEventListener('click', () => {
        audioManager.playButton();
        const num = Number(btn.dataset.level);
        this.callbacks.onSelectLevel?.(num);
      });
    });
  }

  show(progress, levels) {
    this.render(progress, levels);
    animatePanelIn(this.root);
    this.gridEl?.querySelector('.level-card:not([disabled])')?.focus();
  }

  hide(cb) {
    animatePanelOut(this.root, cb);
  }
}
