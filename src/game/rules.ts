/** The rules of a groom: order of steps, mood, mistakes, bites, clock and score. No drawing here, so it can be tested. */
export const STEPS = {
  brush: { tool: 'Brush', card: 'Brush out', tip: 'Brush over the dark, matted patches. Go slowly over knots.' },
  wash: { tool: 'Shampoo', card: 'Shampoo', tip: 'Rub suds all over, and turn the dog to reach the other side.' },
  rinse: { tool: 'Shower', card: 'Rinse', tip: 'Keep the water in the green zone, and rinse every sud away.' },
  dry: { tool: 'Dryer', card: 'Blow dry', tip: 'Keep the dryer moving. Staying in one place gets too hot.' },
  trim: { tool: 'Clippers', card: 'Trim', tip: 'Sweep over the long fur once. Going back over it cuts too short.' },
  nails: { tool: 'Nail clipper', card: 'Nails', tip: 'Tap a glowing paw, then clip while the marker is in the green.' },
  cream: { tool: 'Sunscreen', card: 'Sunscreen', tip: 'Rub sunscreen over all that bare skin.' },
} as const;
export type Step = keyof typeof STEPS;
export const ALL_STEPS = Object.keys(STEPS) as Step[];

export const TEMPERS = {
  easygoing: { name: 'Easygoing', note: 'Barks when annoyed, but never bites.', start: 78, touchy: 0.8 },
  nervous: { name: 'Nervous', note: 'Gets upset quickly. Be gentle.', start: 64, touchy: 1.35 },
  grumpy: { name: 'Grumpy', note: 'Bites! Let go the moment you hear a growl.', start: 58, touchy: 1.15 },
} as const;
export type Temper = keyof typeof TEMPERS;
export type Mood = 'happy' | 'uneasy' | 'upset' | 'snapping';

export interface Visit { dog: string; temper: Temper; steps: Step[]; time: number }
export type Event = { kind: 'bark' | 'growl' | 'bite'; text: string } | { kind: 'step'; step: Step } | { kind: 'mood'; mood: Mood } | { kind: 'time' | 'calm' };

/** How much of a step is finished (0 to 1), and the share that counts as done. */
export const DONE: Record<Step, number> = { brush: 1, wash: 0.8, rinse: 0.9, dry: 0.86, trim: 0.86, nails: 1, cream: 0.8 };
export const HURT_TIME = 10;
export const TREATS = 3;
/** A growl lasts this long. Hands still on the dog after the first moment get bitten. */
export const WARNING = 2.8, GRACE = 1;
/** Seconds of handling a grumpy dog puts up with between growls. */
const PATIENCE = [11, 19] as const;

export class Groom {
  readonly visit: Visit;
  mood: number;
  left: number;
  bites = 0; treats = TREATS; hurt = 0;
  /** Steps finished, in the order they were finished. */
  readonly done = new Set<Step>();
  /** What went wrong, and how often. */
  readonly mistakes = new Map<string, number>();
  wrongTools = 0;
  over = false;
  private quiet = 0; private chewing = 0; private level: Mood;
  /** Seconds left of the current growl, or 0. */
  warning = 0;
  private patience: number;
  private readonly tell: (e: Event) => void;
  private readonly random: () => number;

  constructor(visit: Visit, tell: (e: Event) => void, random = Math.random) {
    this.visit = visit; this.tell = tell; this.random = random; this.patience = this.wait() * 0.4; this.mood = TEMPERS[visit.temper].start; this.left = visit.time; this.level = this.state;
  }

  get state(): Mood { return this.mood > 62 ? 'happy' : this.mood > 38 ? 'uneasy' : this.mood > 18 ? 'upset' : 'snapping'; }
  /** The step to work on now, or null when the card is complete. */
  get current(): Step | null { return this.visit.steps.find(s => !this.done.has(s)) ?? null; }
  /** Bites make hands slower and clumsier. */
  get speed() { return this.hurt > 0 ? 0.7 : 1; }
  get area() { return this.hurt > 0 ? 0.75 : 1; }

  tick(dt: number) {
    if (this.over) return;
    this.left = Math.max(0, this.left - dt); this.hurt = Math.max(0, this.hurt - dt);
    this.quiet = Math.max(0, this.quiet - dt); this.chewing = Math.max(0, this.chewing - dt);
    if (this.warning > 0 && (this.warning -= dt) <= 0) this.calm();
    // Left in peace, a dog slowly settles.
    if (this.mood < 55) this.feel(dt * 0.9);
    if (!this.left) { this.over = true; this.tell({ kind: 'time' }); }
  }

  /** Checks a tool before it touches the dog. Using one out of turn is a mistake. */
  allows(tool: Step): boolean {
    if (this.over) return false;
    if (tool === this.current || this.done.has(tool)) return true;
    const next = this.current, asked = this.visit.steps.includes(tool);
    if (this.quiet > 0) return false;
    this.wrongTools++;
    if (!asked && tool === 'trim') this.mistake('Used clippers on a coat that should not be cut', 30, 'Not the clippers! This coat should never be cut.');
    else if (!asked) this.mistake(`Used the ${STEPS[tool].tool.toLowerCase()} when the card did not ask for it`, 12, `The card does not ask for the ${STEPS[tool].tool.toLowerCase()}.`);
    else this.mistake('Did a step out of order', 12, `Not yet. ${STEPS[next!].card} comes first.`);
    return false;
  }

  private wait() { return PATIENCE[0] + this.random() * (PATIENCE[1] - PATIENCE[0]); }
  private growl() {
    this.warning = WARNING; this.tell({ kind: 'growl', text: 'Grrr! Let go!' });
  }
  private calm() { this.warning = 0; this.patience = this.wait(); this.feel(8); this.tell({ kind: 'calm' }); }
  private bite() {
    this.warning = 0; this.patience = this.wait(); this.quiet = 1.3;
    this.bites++; this.hurt = HURT_TIME; this.mood = Math.min(30, this.mood); this.level = this.state;
    this.tell({ kind: 'bite', text: `Ouch, a bite! Your hands are slower for ${HURT_TIME} seconds.` });
  }

  /** Call while a tool is on the dog. Grumpy dogs growl now and then, and bite hands that stay. Returns false on a bite. */
  touch(dt: number): boolean {
    if (this.over || this.visit.temper !== 'grumpy') return !this.over;
    if (this.warning > 0) {
      if (this.warning > WARNING - GRACE) return true;
      this.bite(); return false;
    }
    if (this.hurt <= 0 && (this.patience -= dt * (this.mood < 38 ? 1.7 : 1)) <= 0) this.growl();
    return true;
  }

  /** Good work feels nice. */
  soothe(amount: number) { this.feel(amount); }

  mistake(why: string, upset: number, text: string) {
    if (this.over || this.quiet > 0) return;
    this.quiet = 1.3;
    this.mistakes.set(why, (this.mistakes.get(why) ?? 0) + 1);
    const grumpy = this.visit.temper === 'grumpy';
    if (grumpy && (this.warning > 0 || this.state === 'snapping')) return this.bite();
    this.feel(-upset * TEMPERS[this.visit.temper].touchy);
    this.tell({ kind: 'bark', text });
    if (grumpy && this.mood <= 38) this.growl();
  }

  treat() {
    if (this.over || !this.treats || this.chewing > 0) return false;
    this.treats--; this.chewing = 2; this.feel(24);
    if (this.warning > 0) this.calm();
    return true;
  }

  /** Reports how far along a step is. */
  progress(step: Step, amount: number) {
    if (this.done.has(step) || this.current !== step || amount < DONE[step]) return;
    this.done.add(step); this.feel(6); this.tell({ kind: 'step', step });
  }

  private feel(by: number) {
    this.mood = Math.min(100, Math.max(0, this.mood + by));
    if (this.state !== this.level) { this.level = this.state; this.tell({ kind: 'mood', mood: this.level }); }
  }
}

export interface Score { total: number; paws: number; parts: { name: string; points: number; of: number; why: string }[] }

/** `finish` is how clean and even the coat is, and `started` how far the unfinished step got, both 0 to 1. */
export function score(g: Groom, finish: number, started = 0): Score {
  const { steps, time } = g.visit, missed = steps.filter(s => !g.done.has(s)), all = !missed.length;
  const care = Math.max(0, 40 * (g.done.size + (all ? 0 : started * 0.7)) / steps.length - g.wrongTools * 4);
  const mood = Math.max(0, 20 * Math.min(1, g.mood / 75) - g.bites * 8);
  const spare = all ? 10 * Math.min(1, g.left / time / 0.3) : 0;
  const list = missed.map(s => STEPS[s].card.toLowerCase()).join(', ');
  const parts = [
    { name: 'Right care', points: care, of: 40, why: missed.length ? `Not finished: ${list}` : g.wrongTools ? `Wrong tool ${times(g.wrongTools)}` : 'Every step, in order' },
    { name: 'Finish', points: 30 * finish, of: 30, why: finish > 0.95 ? 'Spotless' : finish > 0.75 ? 'A few spots missed' : 'Lots of spots missed' },
    { name: 'Mood', points: mood, of: 20, why: g.bites ? `Bitten ${times(g.bites)}` : g.mood > 62 ? 'Left happy' : 'Left a little cross' },
    { name: 'Time', points: spare, of: 10, why: all ? `${Math.round(g.left)} seconds to spare` : 'Ran out before finishing' },
  ].map(p => ({ ...p, points: Math.round(p.points) }));
  if (!all && g.left > 0) parts[3].why = 'Stopped before the card was done';
  const total = parts.reduce((t, p) => t + p.points, 0);
  return { total, paws: total >= 90 ? 5 : total >= 75 ? 4 : total >= 55 ? 3 : total >= 35 ? 2 : 1, parts };
}
export const times = (n: number) => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
