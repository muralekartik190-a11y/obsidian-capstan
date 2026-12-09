const BEST_KEY = 'vitric-edge-capstan-best';
const PROGRESS_KEY = 'vitric-edge-progression-v1';

export class Progression {
  constructor(storage = window.localStorage) {
    this.storage = storage;
    this.completedLevels = new Set();
    this.unlockedLevel = 1;
    try {
      const data = JSON.parse(storage.getItem(PROGRESS_KEY) || '{}');
      for (const n of data.completedLevels || []) if (Number.isInteger(n) && n >= 1 && n <= 5) this.completedLevels.add(n);
      // Rebuild unlock state only from a contiguous chain of verified completions.
      while (this.completedLevels.has(this.unlockedLevel) && this.unlockedLevel < 5) this.unlockedLevel++;
    } catch { this.completedLevels.clear(); this.unlockedLevel = 1; }
    const saved = Number(storage.getItem(BEST_KEY));
    this.bestTime = Number.isFinite(saved) && saved > 0 ? saved : null;
  }
  isUnlocked(level) { return Number.isInteger(level) && level >= 1 && level <= this.unlockedLevel; }
  complete(level, time) {
    if (!this.isUnlocked(level) || level < 1 || level > 5) return false;
    this.completedLevels.add(level);
    while (this.completedLevels.has(this.unlockedLevel) && this.unlockedLevel < 5) this.unlockedLevel++;
    this.storage.setItem(PROGRESS_KEY, JSON.stringify({ unlockedLevel: this.unlockedLevel, completedLevels: [...this.completedLevels].sort((a,b)=>a-b) }));
    if (this.bestTime === null || time < this.bestTime) { this.bestTime = time; this.storage.setItem(BEST_KEY, String(time)); }
    return true;
  }
  reset() { this.completedLevels.clear(); this.unlockedLevel=1; this.storage.removeItem(PROGRESS_KEY); this.storage.removeItem(BEST_KEY); this.bestTime=null; }
  bestTimeText() { return this.bestTime === null ? '--' : `${this.bestTime.toFixed(1)}s`; }
}
