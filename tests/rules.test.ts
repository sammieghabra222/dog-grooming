import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRACE, Groom, HURT_TIME, TEMPERS, WARNING, score } from '../src/game/rules.ts';
import type { Event, Step, Temper } from '../src/game/rules.ts';
import { CARE, DOGS_A_DAY, dayOf } from '../src/game/visits.ts';
import { dogs } from '../src/dogs/index.ts';

const start = (temper: Temper = 'easygoing', steps: Step[] = ['brush', 'wash', 'rinse']) => {
  const events: Event[] = [], g = new Groom({ dog: 'golden', temper, steps, time: 100 }, e => events.push(e));
  return { g, events, kinds: () => events.map(e => e.kind) };
};
const blunder = (g: Groom, n: number) => { for (let i = 0; i < n; i++) { g.mistake('Test', 20, 'Test'); g.tick(1.4); } };

test('steps must go in order, and finished tools stay usable', () => {
  const { g } = start();
  assert.equal(g.allows('wash'), false);
  assert.equal(g.wrongTools, 1);
  g.progress('wash', 1); assert.equal(g.current, 'brush', 'a later step cannot finish early');
  g.progress('brush', 1);
  assert.equal(g.current, 'wash');
  assert.ok(g.allows('wash') && g.allows('brush'));
});
test('one slip counts once while the dog is still reacting', () => {
  const { g } = start();
  for (let i = 0; i < 30; i++) g.allows('rinse');
  assert.equal(g.wrongTools, 1);
});
test('clippers on a coat that should not be cut are the worst mistake', () => {
  const a = start().g, b = start().g;
  a.allows('trim'); b.allows('wash');
  assert.ok(a.mood < b.mood);
});
test('easygoing and nervous dogs bark but never bite', () => {
  for (const t of ['easygoing', 'nervous'] as const) { const { g, kinds } = start(t); blunder(g, 20); assert.equal(g.bites, 0); assert.ok(kinds().includes('bark')); }
});
test('grumpy dogs always growl before they bite', () => {
  const { g, kinds } = start('grumpy');
  while (!g.bites) blunder(g, 1);
  const k = kinds(); assert.ok(k.includes('growl') && k.indexOf('growl') < k.indexOf('bite'));
});
test('a bite slows your hands, then wears off', () => {
  const { g } = start('grumpy');
  while (!g.bites) g.mistake('Test', 20, 'Test'), g.bites || g.tick(1.4);
  assert.ok(g.speed < 1 && g.area < 1);
  g.tick(HURT_TIME);
  assert.ok(g.speed === 1 && g.area === 1);
});
const handle = (g: Groom, until: () => boolean, most = 60) => { for (let t = 0; t < most && !until(); t += 0.05) { g.touch(0.05); g.tick(0.05); } };
test('a grumpy dog growls during normal careful work, and bites hands that stay', () => {
  const { g, kinds } = start('grumpy');
  handle(g, () => g.warning > 0);
  assert.ok(g.warning > 0 && !g.mistakes.size, 'no mistake was needed');
  const mood = g.mood; handle(g, () => g.bites > 0, GRACE + 0.2);
  assert.equal(g.bites, 1); assert.ok(g.mood < mood && g.hurt > 0);
  assert.deepEqual(kinds().filter(k => k !== 'mood'), ['growl', 'bite']);
});
test('letting go in time, or a treat, ends the growl without a bite', () => {
  const a = start('grumpy').g; handle(a, () => a.warning > 0);
  a.touch(GRACE * 0.5); a.tick(WARNING); a.touch(0.1);
  assert.equal(a.warning, 0); assert.equal(a.bites, 0);
  const b = start('grumpy').g; handle(b, () => b.warning > 0); b.treat(); b.tick(1.5); b.touch(0.1);
  assert.equal(b.bites, 0);
});
test('other dogs put up with handling', () => {
  for (const t of ['easygoing', 'nervous'] as const) { const { g, kinds } = start(t); handle(g, () => false); assert.ok(!kinds().includes('growl')); }
});
test('treats calm a dog, and run out', () => {
  const { g } = start('grumpy'); blunder(g, 1);
  const before = g.mood; assert.ok(g.treat()); assert.ok(g.mood > before);
  assert.equal(g.treat(), false, 'still chewing');
  g.tick(3); g.treat(); g.tick(3); g.treat(); g.tick(3);
  assert.equal(g.treat(), false, 'none left');
});
test('time running out ends the groom once', () => {
  const { g, kinds } = start(); g.tick(200); g.tick(1);
  assert.equal(kinds().filter(k => k === 'time').length, 1);
});
test('a perfect groom scores 100 and doing nothing scores little', () => {
  const { g } = start(); for (const s of g.visit.steps) g.progress(s, 1); g.mood = 90;
  assert.equal(score(g, 1).total, 100); assert.equal(score(g, 1).paws, 5);
  const half = start().g; assert.ok(score(half, 0.5, 0.9).total > score(half, 0.5).total, 'an unfinished step still earns something');
  const idle = start().g; assert.ok(score(idle, 0).total < 25);
  assert.equal(score(idle, 0).parts.find(p => p.name === 'Time')!.points, 0);
});
test('every dog has care steps, and every day has five different dogs', () => {
  for (const d of dogs) assert.ok(CARE[d.id].steps.length);
  for (let day = 1; day < 30; day++) {
    const v = dayOf(day); assert.ok(v.some(x => x.temper === 'grumpy'), 'a grumpy dog comes every day'); if (day === 1) assert.equal(v[0].temper, 'easygoing', 'the very first dog is easy'); assert.equal(new Set(v.map(x => x.dog)).size, DOGS_A_DAY);
    for (const x of v) {
      assert.ok(x.steps.length && x.time > 0 && dogs.some(d => d.id === x.dog) && x.temper in TEMPERS);
      assert.equal(x.steps.includes('wash'), x.steps.includes('dry'));
      assert.deepEqual(x.steps, CARE[x.dog].steps.filter(s => x.steps.includes(s)), 'kept in the right order');
    }
  }
});
test('every dog is scaled to its real height at the shoulder', () => {
  for (const d of dogs) {
    const back = d.knots.find(k => k.at[0] === 0 && Math.abs(k.at[2]) < 0.35)?.at[1];
    if (back) assert.ok(Math.abs(back * d.scale / d.height - 1.25 / 23) < 0.001, d.name);
  }
  const size = (id: string) => dogs.find(d => d.id === id)!.scale;
  assert.ok(size('rottweiler') > size('shiba') * 1.5);
});
