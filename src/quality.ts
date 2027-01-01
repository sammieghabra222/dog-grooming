/** Picks how much fur detail to draw so the game stays smooth on any device. */
export const LEVELS = [
  { layers: 32, pixels: 2 }, { layers: 24, pixels: 2 }, { layers: 20, pixels: 2 }, { layers: 18, pixels: 1.6 },
  { layers: 14, pixels: 1.35 }, { layers: 12, pixels: 1.1 }, { layers: 10, pixels: 0.9 },
];

export class Quality {
  level: number;
  fps = 60;
  /** The fastest this browser draws at all. Some phones hold pages to 30 to save battery. */
  limit = 60;
  private frames = 0; private time = 0; private good = 0; private ceiling = 0;
  private trial: { level: number; fps: number } | null = null;
  private readonly share: number;
  constructor(phone: boolean) { this.level = phone ? 3 : 1; this.share = phone ? 0.7 : 0.87; }
  /** Call once a frame. Returns true when the detail level changed. */
  tick(dt: number): boolean {
    // A long gap means the page was hidden, not that drawing was slow.
    if (dt > 0.5) { this.frames = this.time = 0; return false; }
    this.frames++; this.time += dt;
    if (this.time < 1) return false;
    this.fps = Math.round(this.frames / this.time); this.frames = this.time = 0;
    if (this.fps < this.limit * (this.limit < 45 ? 0.88 : this.share)) {
      this.good = 0;
      this.trial ??= { level: this.level, fps: this.fps };
      if (this.fps > this.trial.fps * 1.12) this.trial = { level: this.level, fps: this.fps };
      // Two cuts that bought no speed mean the browser sets the pace, so give the detail back.
      else if (this.level >= this.trial.level + 2 && this.trial.fps >= 24) {
        this.limit = this.fps; this.level = this.trial.level; this.ceiling = 0; this.trial = null;
        return true;
      }
      if (this.level < LEVELS.length - 1) { this.level++; this.ceiling = this.level; return true; }
      return false;
    }
    this.trial = null;
    if (this.fps > this.limit * 1.2) this.limit = 60;
    // Try more detail after a smooth spell, but never return to a level that was too slow.
    this.good = this.fps >= this.limit * 0.95 ? this.good + 1 : 0;
    if (this.good >= 4 && this.level > this.ceiling) { this.level--; this.good = 0; return true; }
    return false;
  }
}
