import gsap from 'gsap';
import { audioManager } from '../services/audio.js';

export function animatePanelIn(el) {
  if (!el) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  el.classList.remove('is-hidden');
  if (reduce) {
    gsap.set(el, { opacity: 1, scale: 1, y: 0 });
    return;
  }
  gsap.fromTo(
    el,
    { opacity: 0, scale: 0.95, y: 12 },
    { opacity: 1, scale: 1, y: 0, duration: 0.26, ease: 'power3.out', clearProps: 'transform' }
  );
}

export function animatePanelOut(el, onDone) {
  if (!el) {
    onDone?.();
    return;
  }
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (reduce) {
    el.classList.add('is-hidden');
    onDone?.();
    return;
  }
  gsap.to(el, {
    opacity: 0,
    scale: 0.96,
    duration: 0.18,
    ease: 'power2.out',
    onComplete: () => {
      el.classList.add('is-hidden');
      gsap.set(el, { clearProps: 'opacity,scale' });
      onDone?.();
    }
  });
}

export class MainMenu {
  constructor(root, callbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.bestScoreEl = root.querySelector('#menu-best-score');
    this.trophyBadgeEl = root.querySelector('#menu-trophy-badge');
    this.soundBtn = root.querySelector('#menu-sound-btn');
    this.leaderboardList = root.querySelector('#menu-leaderboard-list');

    root.querySelector('#btn-play')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onPlay?.();
    });
    root.querySelector('#btn-levels')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onOpenLevels?.();
    });
    root.querySelector('#btn-how-to-play')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onOpenHowToPlay?.();
    });
    root.querySelector('#btn-settings')?.addEventListener('click', () => {
      audioManager.playButton();
      this.callbacks.onOpenSettings?.();
    });
    this.soundBtn?.addEventListener('click', () => {
      const muted = audioManager.toggleMute();
      this.callbacks.onMuteChanged?.(muted);
      this.updateSoundLabel(muted);
    });
  }

  updateStats(progress) {
    if (this.bestScoreEl) {
      this.bestScoreEl.textContent = (progress?.bestScore || 0).toLocaleString();
    }
    if (this.trophyBadgeEl) {
      this.trophyBadgeEl.classList.toggle('is-hidden', !progress?.trophyEarned);
    }
  }

  updateLeaderboard(entries = []) {
    if (!this.leaderboardList) return;
    if (!entries.length) {
      this.leaderboardList.innerHTML = '<li class="lb-empty">Play a level to post your score!</li>';
      return;
    }
    this.leaderboardList.innerHTML = entries
      .slice(0, 5)
      .map(
        (e, i) => `
        <li class="lb-row">
          <span class="lb-rank">#${i + 1}</span>
          <span class="lb-name">${escapeHtml(e.playerName || 'Guardian')}</span>
          <span class="lb-lvl">Lv ${e.levelNumber}</span>
          <span class="lb-score">${Number(e.score || 0).toLocaleString()}</span>
        </li>`
      )
      .join('');
  }

  updateSoundLabel(muted) {
    if (this.soundBtn) {
      this.soundBtn.textContent = muted ? 'Sound: Off' : 'Sound: On';
      this.soundBtn.setAttribute('aria-pressed', String(!muted));
    }
  }

  show() {
    animatePanelIn(this.root);
    this.root.querySelector('#btn-play')?.focus();
  }

  hide(cb) {
    animatePanelOut(this.root, cb);
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
