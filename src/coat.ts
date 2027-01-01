/** The living state of a coat: where it is knotted and which way it was last brushed. No drawing here, so it can be tested. */
export class Coat {
  readonly count: number;
  /** 0 smooth, 1 fully matted. */
  readonly knot: Float32Array;
  /** Brushed direction (xyz) and how much it overrides the natural lie (w). */
  readonly dyn: Float32Array;
  readonly knots: number;
  private readonly region: Uint8Array;
  /** How matted each point starts out, 0 to 1. */
  private readonly start: Float32Array;
  private readonly sizes: number[];
  private readonly cleared = new Set<number>();

  constructor(region: Uint8Array, start: Float32Array) {
    this.region = region; this.start = start;
    this.count = region.length;
    this.knot = new Float32Array(this.count);
    this.dyn = new Float32Array(this.count * 4);
    this.knots = region.reduce((a, b) => Math.max(a, b), 0);
    this.sizes = Array(this.knots + 1).fill(0);
    region.forEach((r, v) => { this.sizes[r] += start[v]; });
    this.reset();
  }

  reset() {
    this.knot.set(this.start);
    this.dyn.fill(0);
    this.cleared.clear();
  }

  get left() { return this.knots - this.cleared.size; }

  /**
   * One brush movement at `hit`, moving along `dir` for `travel` units.
   * Returns how much matting came out and which knots that finished.
   */
  brush(at: Float32Array, hit: ArrayLike<number>, dir: ArrayLike<number>, travel: number, radius: number) {
    let removed = 0;
    const touched = new Set<number>(), r2 = radius * radius;
    for (let v = 0; v < this.count; v++) {
      const dx = at[v * 3] - hit[0], dy = at[v * 3 + 1] - hit[1], dz = at[v * 3 + 2] - hit[2], d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > r2) continue;
      const near = (1 - d2 / r2) ** 1.2, turn = Math.min(1, travel * 9 * near), o = v * 4;
      for (let k = 0; k < 3; k++) this.dyn[o + k] += (dir[k] - this.dyn[o + k]) * turn;
      this.dyn[o + 3] += (1 - this.dyn[o + 3]) * turn;
      if (this.knot[v] > 0) {
        const out = Math.min(this.knot[v], travel * 1.7 * near + 0.002);
        this.knot[v] -= out; removed += out;
        touched.add(this.region[v]);
      }
    }
    const done: number[] = [];
    // Some matting sits where no brush can reach, such as inside an ear, so most of a knot counts as all of it.
    for (const r of touched) if (!this.cleared.has(r) && this.remaining(r) < 0.28) {
      this.cleared.add(r); done.push(r);
      for (let v = 0; v < this.count; v++) if (this.region[v] === r) this.knot[v] = Math.min(this.knot[v], 0.001);
    }
    return { removed, done };
  }

  /** Share of a knot still matted, 0 to 1. */
  remaining(r: number) {
    let sum = 0;
    for (let v = 0; v < this.count; v++) if (this.region[v] === r) sum += this.knot[v];
    return sum / this.sizes[r];
  }

  /** Brushed fur slowly settles back towards its natural lie. */
  settle(dt: number) {
    const keep = Math.exp(-dt / 5);
    for (let o = 3; o < this.dyn.length; o += 4) this.dyn[o] *= keep;
  }
}
