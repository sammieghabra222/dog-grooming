/** Picks how much fur detail to draw so the game stays smooth on any device. */
export const LEVELS = [
  { layers: 32, pixels: 2 }, { layers: 24, pixels: 2 }, { layers: 18, pixels: 2 }, { layers: 16, pixels: 1.5 },
  { layers: 14, pixels: 1.25 }, { layers: 12, pixels: 1 }, { layers: 10, pixels: 0.8 },
];

export class Quality {
  level: number;
  fps = 60;
  private frames = 0; private time = 0; private good = 0; private ceiling = 0;
  private readonly target: number;
  constructor(phone: boolean) { this.level = phone ? 3 : 1; this.target = phone ? 40 : 52; }
  /** Call once a frame. Returns true when the detail level changed. */
  tick(dt: number): boolean {
    // A long gap means the page was hidden, not that drawing was slow.
    if (dt > 0.5) { this.frames = this.time = 0; return false; }
    this.frames++; this.time += dt;
    if (this.time < 1) return false;
    this.fps = Math.round(this.frames / this.time); this.frames = this.time = 0;
    if (this.fps < this.target && this.level < LEVELS.length - 1) {
      this.level++; this.ceiling = this.level; this.good = 0;
      return true;
    }
    // Try more detail after a smooth spell, but never return to a level that was too slow.
    this.good = this.fps >= 57 ? this.good + 1 : 0;
    if (this.good >= 4 && this.level > this.ceiling) { this.level--; this.good = 0; return true; }
    return false;
  }
}
