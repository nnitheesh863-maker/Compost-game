import { audioManager } from '../services/audio.js';

export class HUD {
  constructor(root, callbacks) {
    this.root = root;
    this.callbacks = callbacks;

    this.levelEl = root.querySelector('#hud-level');
    this.objectiveEl = root.querySelector('#hud-objective');
    this.scoreEl = root.querySelector('#hud-score');
    this.progressBarEl = root.querySelector('#hud-progress-fill');
    this.timerEl = root.querySelector('#hud-timer');
    this.comboEl = root.querySelector('#hud-combo');
    this.mistakesEl = root.querySelector('#hud-mistakes');
    this.stagesWrapEl = root.querySelector('#hud-stages');
    this.moistureEl = root.querySelector('#hud-moisture');
    this.tempEl = root.querySelector('#hud-temp');
    this.balanceHintEl = root.querySelector('#hud-balance-hint');

    this.feedbackBannerEl = root.querySelector('#hud-feedback-banner');
    this.feedbackTitleEl = root.querySelector('#hud-feedback-title');
    this.feedbackTextEl = root.querySelector('#hud-feedback-text');
    this.feedbackTimer = null;

    this.lastState = {};

    root.querySelector('#btn-hud-pause')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onPause?.();
    });
  }

  show() {
    this.root.classList.remove('is-hidden');
  }

  hide() {
    this.root.classList.add('is-hidden');
    this.hideFeedback();
  }

  update(state) {
    if (this.lastState.levelNumber !== state.levelNumber || this.lastState.levelTitle !== state.levelTitle) {
      if (this.levelEl) this.levelEl.textContent = `Lv ${state.levelNumber}: ${state.levelTitle}`;
    }
    if (this.lastState.objectiveText !== state.objectiveText && this.objectiveEl) {
      this.objectiveEl.textContent = state.objectiveText;
    }
    if (this.lastState.score !== state.score || this.lastState.targetScore !== state.targetScore) {
      if (this.scoreEl) this.scoreEl.textContent = `${state.score.toLocaleString()} / ${state.targetScore.toLocaleString()}`;
      if (this.progressBarEl) this.progressBarEl.style.transform = `scaleX(${state.progressPct / 100})`;
    }
    if (this.lastState.timeFormatted !== state.timeFormatted && this.timerEl) {
      this.timerEl.textContent = state.timeFormatted;
      const isUrgent = state.timeLimit !== null && state.timeRemaining <= 15;
      this.timerEl.classList.toggle('is-urgent', isUrgent);
    }
    if (this.lastState.combo !== state.combo || this.lastState.multiplier !== state.multiplier) {
      if (this.comboEl) {
        this.comboEl.textContent = state.combo >= 2 ? `${state.combo}x (${state.multiplier.toFixed(2)}×)` : '1.0×';
        this.comboEl.classList.toggle('is-hot', state.combo >= 3);
      }
    }
    if (this.lastState.mistakes !== state.mistakes || this.lastState.maxMistakes !== state.maxMistakes) {
      if (this.mistakesEl) {
        this.mistakesEl.textContent = `${state.mistakes} / ${state.maxMistakes}`;
        this.mistakesEl.classList.toggle('is-urgent', state.maxMistakes - state.mistakes <= 1);
      }
    }

    if (this.stagesWrapEl) {
      this.stagesWrapEl.classList.toggle('is-hidden', !state.hasMoistureTemp);
      if (state.hasMoistureTemp) {
        if (this.moistureEl) this.moistureEl.textContent = `${state.moisture}%`;
        if (this.tempEl) this.tempEl.textContent = `${state.temperature}°C`;
        if (this.balanceHintEl) {
          this.balanceHintEl.textContent = state.balanceHint;
          this.balanceHintEl.classList.toggle('is-balanced', state.ecoBalanced);
        }
      }
    }

    this.lastState = { ...state };
  }

  showFeedback({ type, title, message }) {
    if (!this.feedbackBannerEl) return;
    if (this.feedbackTimer) clearTimeout(this.feedbackTimer);

    this.feedbackBannerEl.classList.remove('is-hidden', 'is-success', 'is-warning', 'is-achievement');
    this.feedbackBannerEl.classList.add(
      type === 'warning' ? 'is-warning' : type === 'achievement' ? 'is-achievement' : 'is-success'
    );
    if (this.feedbackTitleEl) this.feedbackTitleEl.textContent = title;
    if (this.feedbackTextEl) this.feedbackTextEl.textContent = message;

    const duration = type === 'warning' ? 4600 : 2800;
    this.feedbackTimer = window.setTimeout(() => {
      this.hideFeedback();
    }, duration);
  }

  hideFeedback() {
    this.feedbackBannerEl?.classList.add('is-hidden');
  }
}
