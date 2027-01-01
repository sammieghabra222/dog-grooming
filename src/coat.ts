export type Layer = 'dirt' | 'suds' | 'wet' | 'cream';
/** What a dog arrives needing. */
export interface Arrival { knots: boolean; dirt: boolean; grown: boolean }

/** The living state of a coat: knots, dirt, soap, water, length, and which way it was last brushed. No drawing here, so it can be tested. */
export class Coat {
  readonly count: number;
  /** 0 smooth, 1 fully matted. */
  readonly knot: Float32Array;
  /** Brushed direction (xyz) and how much it overrides the natural lie (w). */
  readonly dyn: Float32Array;
  /** Each 0 to 1. */
  readonly dirt: Float32Array; readonly suds: Float32Array; readonly wet: Float32Array; readonly cream: Float32Array;
  /** 1 overgrown, 0 a good length, below 0 cut too short. */
  readonly grow: Float32Array;
  readonly knots: number;
  private readonly region: Uint8Array;
  /** How matted each point starts out, 0 to 1. */
  private readonly start: Float32Array;
  private readonly sizes: number[];
  private readonly cleared = new Set<number>();

  /** Which points count towards covering the dog: 1 where a hand can reach. */
  private readonly reach: Float32Array;
  private readonly muddy: Float32Array;
  private reachable = 0;

  constructor(region: Uint8Array, start: Float32Array, reach = new Float32Array(region.length).fill(1), muddy = reach) {
    this.region = region; this.start = start; this.reach = reach; this.muddy = muddy;
    for (const r of reach) this.reachable += r;
    this.count = region.length;
    this.knot = new Float32Array(this.count);
    this.dyn = new Float32Array(this.count * 4);
    this.dirt = new Float32Array(this.count); this.suds = new Float32Array(this.count); this.wet = new Float32Array(this.count);
    this.cream = new Float32Array(this.count); this.grow = new Float32Array(this.count);
    this.knots = region.reduce((a, b) => Math.max(a, b), 0);
    this.sizes = Array(this.knots + 1).fill(0);
    region.forEach((r, v) => { this.sizes[r] += start[v]; });
    this.reset();
  }

  reset({ knots, dirt, grown }: Arrival = { knots: true, dirt: false, grown: false }) {
    for (const a of [this.dyn, this.suds, this.wet, this.cream, this.knot, this.dirt]) a.fill(0);
    this.cleared.clear();
    if (knots) this.knot.set(this.start); else for (let r = 1; r <= this.knots; r++) this.cleared.add(r);
    if (dirt) this.dirt.set(this.muddy);
    this.grow.fill(grown ? 1 : 0);
  }

  /** Runs `change` on every point near `hit`, with its closeness from 0 to 1. */
  private near(at: Float32Array, hit: ArrayLike<number>, radius: number, change: (v: number, close: number) => void) {
    const r2 = radius * radius;
    for (let v = 0; v < this.count; v++) {
      const dx = at[v * 3] - hit[0], dy = at[v * 3 + 1] - hit[1], dz = at[v * 3 + 2] - hit[2], d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < r2) change(v, Math.min(1, (1 - d2 / r2) * 1.6));
    }
  }
  soap(at: Float32Array, hit: ArrayLike<number>, radius: number, amount: number) {
    this.near(at, hit, radius, (v, c) => {
      this.suds[v] = Math.min(1, this.suds[v] + amount * c); this.wet[v] = Math.max(this.wet[v], this.suds[v] * 0.6);
      this.dirt[v] = Math.max(0, this.dirt[v] - amount * c * 0.8);
    });
  }
  rinse(at: Float32Array, hit: ArrayLike<number>, radius: number, amount: number) {
    this.near(at, hit, radius, (v, c) => { this.suds[v] = Math.max(0, this.suds[v] - amount * c); this.wet[v] = Math.min(1, this.wet[v] + amount * c * 2); });
  }
  dry(at: Float32Array, hit: ArrayLike<number>, radius: number, amount: number) {
    this.near(at, hit, radius, (v, c) => { this.wet[v] = Math.max(0, this.wet[v] - amount * c); });
  }
  rub(at: Float32Array, hit: ArrayLike<number>, radius: number, amount: number) {
    this.near(at, hit, radius, (v, c) => { this.cream[v] = Math.min(1, this.cream[v] + amount * c); });
  }
  /** Cuts fur. Returns how much was cut below a good length. */
  cut(at: Float32Array, hit: ArrayLike<number>, radius: number, amount: number) {
    let over = 0;
    this.near(at, hit, radius, (v, c) => {
      const g = this.grow[v];
      // Clippers stop near the right length, and only bite deeper if held there.
      if (g > 0) this.grow[v] = Math.max(0, g - amount * c);
      else { const cut = Math.min(0.7 + g, amount * c * 0.05); this.grow[v] = g - cut; over += cut; }
    });
    return over;
  }
  /** A wet dog shaking: some of the water everywhere flies off. */
  shake(share: number) { for (let v = 0; v < this.count; v++) this.wet[v] *= 1 - share; }

  /** Average of a layer over the parts of the dog a hand can reach. */
  cover(layer: Layer) {
    let sum = 0; const a = this[layer];
    for (let v = 0; v < this.count; v++) sum += a[v] * this.reach[v];
    return sum / this.reachable;
  }
  /** Average overgrowth left, and average cut too short. */
  trim() {
    let long = 0, short = 0;
    for (let v = 0; v < this.count; v++) { const g = this.grow[v] * this.reach[v]; if (g > 0) long += g; else short -= g; }
    return { long: long / this.reachable, short: short / this.reachable };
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
