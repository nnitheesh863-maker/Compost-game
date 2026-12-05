export class TimerSystem {
  constructor(timeLimitSeconds = null) {
    this.timeLimit = timeLimitSeconds;
    this.remaining = timeLimitSeconds ?? 0;
    this.elapsed = 0;
    this.expired = false;
  }

  update(dt) {
    this.elapsed += dt;
    if (this.timeLimit === null) return false;
    this.remaining = Math.max(0, this.remaining - dt);
    if (this.remaining <= 0 && !this.expired) {
      this.expired = true;
      return true;
    }
    return false;
  }

  addBonusTime(seconds) {
    if (this.timeLimit === null) return;
    this.remaining = Math.min(this.timeLimit + 20, this.remaining + seconds);
  }

  getFormattedRemaining() {
    if (this.timeLimit === null) return 'Relaxed';
    const total = Math.ceil(this.remaining);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
