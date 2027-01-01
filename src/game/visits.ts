import type { Step, Temper, Visit } from './rules.ts';

/** Everything each breed's coat needs, in the right order. */
export const CARE: Record<string, { steps: Step[]; why: string }> = {
  golden: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Thick double coat. Brush before the bath, and never clip it.' },
  beagle: { steps: ['brush', 'wash', 'rinse', 'dry'], why: 'Short coat that sheds. A quick brush and a bath.' },
  corgi: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Double coat that sheds a lot. Never clip it.' },
  husky: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Heavy double coat. Brush it well, and never clip it.' },
  poodle: { steps: ['brush', 'wash', 'rinse', 'dry', 'trim', 'nails'], why: 'Curls never stop growing. Dry fully before the haircut.' },
  yorkie: { steps: ['brush', 'wash', 'rinse', 'dry', 'trim'], why: 'Long silky hair. Brush gently, then tidy the ends.' },
  pomeranian: { steps: ['brush', 'wash', 'rinse', 'dry'], why: 'Fluffy double coat. Never clip it.' },
  schnauzer: { steps: ['brush', 'wash', 'rinse', 'dry', 'trim', 'nails'], why: 'Wiry coat with a beard to keep neat.' },
  bichon: { steps: ['brush', 'wash', 'rinse', 'dry', 'trim'], why: 'Soft curls that knot easily. Finish with a round trim.' },
  collie: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Long double coat that mats behind the legs. Never clip it.' },
  aussie: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Thick double coat that sheds all year. Never clip it.' },
  doberman: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Short, sleek coat. Quick to brush, and nails grow fast.' },
  rottweiler: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Short double coat that sheds. Dry it right down to the skin.' },
  shiba: { steps: ['brush', 'wash', 'rinse', 'dry'], why: 'Plush double coat that blows out twice a year. Never clip it.' },
  dachshund: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Smooth, short coat. Little legs mean nails need regular clipping.' },
  longhair: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Silky coat that knots on the ears and belly. Never clip it.' },
  shepherd: { steps: ['brush', 'wash', 'rinse', 'dry', 'nails'], why: 'Dense double coat, famous for shedding. Never clip it.' },
  xolo: { steps: ['wash', 'rinse', 'dry', 'cream', 'nails'], why: 'No fur at all. Bare skin needs sunscreen.' },
};

/** Seconds an unhurried groomer needs for each step. */
const TAKES: Record<Step, number> = { brush: 30, wash: 20, rinse: 20, dry: 20, trim: 22, nails: 20, cream: 18 };
export const DOGS_A_DAY = 5;

const visit = (dog: string, temper: Temper, steps: Step[], slack: number): Visit =>
  ({ dog, temper, steps, time: Math.round((10 + steps.reduce((t, s) => t + TAKES[s], 0)) * slack / 5) * 5 });

/** The first day teaches one or two new tools with each dog, and then what a growl means. */
const FIRST: [string, Step[], Temper?][] = [
  ['golden', ['brush']],
  ['beagle', ['wash', 'rinse', 'dry']],
  ['corgi', ['brush', 'nails']],
  ['bichon', ['brush', 'trim'], 'grumpy'],
  ['husky', ['brush', 'wash', 'rinse', 'dry']],
];

export function dayOf(day: number, random = Math.random): Visit[] {
  if (day <= 1) return FIRST.map(([dog, steps, temper = 'easygoing']) => visit(dog, temper, steps, 2.2));
  const pool = Object.keys(CARE), slack = Math.max(1.1, 1.8 - day * 0.1), out: Visit[] = [];
  for (let i = 0; i < DOGS_A_DAY; i++) {
    const dog = pool.splice(Math.floor(random() * pool.length), 1)[0], { steps } = CARE[dog], roll = random();
    const temper: Temper = roll < Math.min(0.4, 0.1 * day) ? 'grumpy' : roll < Math.min(0.7, 0.2 + 0.15 * day) ? 'nervous' : 'easygoing';
    // Early days ask for less. A bath always comes with its rinse and dry.
    const skip = new Set<Step>();
    if (day < 4 && steps.length > 4) skip.add(steps.at(-1)!);
    if (day < 3 && i < 2 && steps.includes('brush')) for (const s of ['wash', 'rinse', 'dry'] as const) skip.add(s);
    out.push(visit(dog, temper, steps.filter(s => !skip.has(s)), slack));
  }
  // There is always one dog to be careful with.
  if (!out.some(v => v.temper === 'grumpy')) out[Math.min(out.length - 1, 1 + Math.floor(random() * (out.length - 1)))].temper = 'grumpy';
  return out;
}
