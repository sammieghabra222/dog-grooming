import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Coat } from '../src/coat.ts';
import { Quality } from '../src/quality.ts';
import { golden } from '../src/dogs/golden.ts';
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
test('detail drops when slow and never climbs back to a slow level', () => {
  const q = new Quality(true), from = q.level, run = (fps: number, s: number) => { for (let i = 0; i < fps * s; i++) q.tick(1 / fps); };
  run(20, 1.2);
  assert.equal(q.level, from + 1);
  run(60, 30);
  assert.equal(q.level, from + 1);
});
test('the golden mesh is closed, in range and matches the saved file', () => {
  const m = sculpt(golden), edges = new Map<string, number>();
  for (let i = 0; i < m.index.length; i += 3) for (let e = 0; e < 3; e++) {
    const a = m.index[i + e], b = m.index[i + (e + 1) % 3], k = `${Math.min(a, b)},${Math.max(a, b)}`;
    edges.set(k, (edges.get(k) ?? 0) + (a < b ? 1 : -1));
  }
  assert.ok([...edges.values()].every(n => n === 0), 'every edge is shared by opposite triangles');
  assert.ok(m.position.every(Number.isFinite) && m.fur.every(f => f > 0 && f < 0.4));
  golden.knots.forEach((_, i) => assert.ok(m.knot.includes(i + 1), `knot ${i + 1} lies on the dog`));
  assert.ok(Buffer.from(pack(m)).equals(readFileSync(new URL('../src/assets/golden.bin', import.meta.url))), 'run npm run dogs');
});
