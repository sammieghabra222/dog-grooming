import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Coat } from '../src/coat.ts';
import { LEVELS, Quality } from '../src/quality.ts';
import { dogs } from '../src/dogs/index.ts';
import { pack, sculpt } from '../tools/sculpt.ts';

// Two knots on a line of points: region 1 near x = 0, region 2 near x = 5.
const at = new Float32Array([0, 0, 0, 0.05, 0, 0, 5, 0, 0]);
const make = () => new Coat(new Uint8Array([1, 1, 2]), new Float32Array([1, 1, 1]));

test('brushing clears only the knot under the brush', () => {
  const coat = make(), done: number[] = [];
  for (let i = 0; i < 20; i++) done.push(...coat.brush(at, [0, 0, 0], [0, -1, 0], 0.1, 0.2).done);
  assert.deepEqual(done, [1]);
  assert.equal(coat.left, 1);
  assert.equal(coat.knot[2], 1);
});
test('brushed fur follows the stroke, then settles', () => {
  const coat = make();
  for (let i = 0; i < 20; i++) coat.brush(at, [0, 0, 0], [0, -1, 0], 0.1, 0.2);
  assert.ok(coat.dyn[1] < -0.9 && coat.dyn[3] > 0.9);
  coat.settle(30);
  assert.ok(coat.dyn[3] < 0.01);
});
test('reset brings every knot back', () => {
  const coat = make();
  for (let i = 0; i < 20; i++) coat.brush(at, [0, 0, 0], [0, -1, 0], 0.1, 0.2);
  coat.reset();
  assert.equal(coat.left, 2);
  assert.equal(coat.knot[0], 1);
});
const play = (q: Quality, fps: (layers: number) => number, seconds: number) => {
  for (let t = 0; t < seconds;) { const dt = 1 / fps(q.level); q.tick(dt); t += dt; }
};
test('detail drops when slow and never climbs back to a slow level', () => {
  const q = new Quality(true), from = q.level;
  play(q, level => level <= from ? 20 : 60, 60);
  assert.equal(q.level, from + 1);
});
test('a browser that only ever draws 30 a second keeps its fur', () => {
  const q = new Quality(true), from = q.level;
  play(q, () => 30, 12);
  assert.ok(q.level <= from, `settled at level ${q.level}`);
});
test('a truly slow device ends at the lightest level', () => {
  const q = new Quality(true);
  play(q, level => 10 + level, 60);
  assert.equal(q.level, LEVELS.length - 1);
});
for (const breed of dogs) test(`${breed.name}: mesh is closed, in range and matches the saved file`, () => {
  const m = sculpt(breed), edges = new Map<number, number>();
  for (let i = 0; i < m.index.length; i += 3) for (let e = 0; e < 3; e++) {
    const a = m.index[i + e], b = m.index[i + (e + 1) % 3], k = Math.min(a, b) * 65536 + Math.max(a, b);
    edges.set(k, (edges.get(k) ?? 0) + (a < b ? 1 : -1));
  }
  assert.ok([...edges.values()].every(n => n === 0), 'every edge is shared by opposite triangles');
  assert.ok(m.position.every(Number.isFinite) && m.fur.every(f => f > 0 && f <= 0.4));
  breed.knots.forEach((_, i) => assert.ok(m.knot.includes(i + 1), `knot ${i + 1} lies on the dog`));
  assert.ok(Buffer.from(pack(m)).equals(readFileSync(new URL(`../public/dogs/${breed.id}.bin`, import.meta.url))), 'run npm run dogs');
});
