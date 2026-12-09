const BEST_KEY = 'vitric-edge-capstan-best';

export class Progression {
  constructor() {
    const saved = Number(window.localStorage.getItem(BEST_KEY));
    this.bestTime = Number.isFinite(saved) && saved > 0 ? saved : null;
  }

  record(time) {
    if (this.bestTime === null || time < this.bestTime) {
      this.bestTime = time;
      window.localStorage.setItem(BEST_KEY, String(time));
    }
  }

  bestTimeText() {
    return this.bestTime === null ? '--' : `${this.bestTime.toFixed(1)}s`;
  }
}
