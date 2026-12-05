class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.volume = 0.7;
    this.ambienceStarted = false;
    this.birdTimer = null;
    this.noiseNode = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.ambienceGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.ambienceGain.gain.value = 0.22;
      this.sfxGain.gain.value = 0.85;
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.ambienceGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.ambienceStarted) {
      this._startAmbience();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  _startAmbience() {
    if (!this.ctx || this.ambienceStarted) return;
    this.ambienceStarted = true;

    // Soft filtered breeze loop
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.5;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.14;

    noise.connect(filter);
    filter.connect(windGain);
    windGain.connect(this.ambienceGain);
    noise.start();
    this.noiseNode = noise;

    // Occasional gentle garden bird chirps
    this.birdTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;
      if (Math.random() < 0.55) this._playBirdChirp();
    }, 3400);
  }

  _playBirdChirp() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [1760, 2093, 2349];
    const base = notes[Math.floor(Math.random() * notes.length)];
    for (let i = 0; i < 2; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.13;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.24, t + 0.08);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(this.ambienceGain);
      osc.start(t);
      osc.stop(t + 0.12);
    }
  }

  playButton() {
    this.unlock();
    this._tone(520, 680, 0.08, 'triangle', 0.15);
  }

  playPickup() {
    this.unlock();
    this._tone(340, 560, 0.11, 'sine', 0.22);
  }

  playCorrect(combo = 1) {
    this.unlock();
    const semitoneBoost = Math.min(8, Math.max(0, combo - 1));
    const root = 523.25 * Math.pow(2, semitoneBoost / 12);
    this._tone(root, root * 1.25, 0.18, 'triangle', 0.24, 0);
    this._tone(root * 1.5, root * 2, 0.22, 'sine', 0.2, 0.07);
  }

  playCombo(combo = 2) {
    this.unlock();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.slice(0, Math.min(4, combo)).forEach((freq, idx) => {
      this._tone(freq, freq, 0.16, 'sine', 0.16, idx * 0.05);
    });
  }

  playIncorrect() {
    this.unlock();
    this._tone(240, 170, 0.22, 'sawtooth', 0.14, 0);
    this._tone(185, 145, 0.2, 'triangle', 0.14, 0.08);
  }

  playAchievement() {
    this.unlock();
    [587.33, 739.99, 880, 1174.66].forEach((freq, idx) => {
      this._tone(freq, freq * 1.02, 0.24, 'triangle', 0.18, idx * 0.07);
    });
  }

  playVictory() {
    this.unlock();
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((freq, idx) => {
      this._tone(freq, freq, 0.32, 'triangle', 0.22, idx * 0.11);
    });
  }

  playGameOver() {
    this.unlock();
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((freq, idx) => {
      this._tone(freq, freq * 0.96, 0.28, 'sine', 0.2, idx * 0.14);
    });
  }

  _tone(startFreq, endFreq, duration, type = 'sine', peakGain = 0.2, delay = 0) {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
}

export const audioManager = new AudioManager();
