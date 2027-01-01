import type { Breed, Spot, Vec3 } from '../src/dogs/types.ts';
import { BONES } from '../src/dogs/types.ts';
import { expand, fieldOf, flip } from '../src/dogs/field.ts';

/** Turns a breed's blobs into a skinned, coloured, fur-ready mesh. */
export interface Sculpt {
  position: Float32Array; normal: Float32Array; comb: Float32Array;
  color: Float32Array; ao: Float32Array; fur: Float32Array; knot: Uint8Array;
  skinIndex: Uint8Array; skinWeight: Float32Array; index: Uint32Array;
}

const norm = (v: Vec3): Vec3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const hex = (s: string): Vec3 => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255) as Vec3;

export function sculpt(breed: Breed): Sculpt {
  const parts = expand(breed.blobs).map(p => ({ ...p, rgb: hex(p.color) })), field = fieldOf(parts);
  const spots: Spot[] = breed.spots.flatMap(s => s.mirror ? [s, { ...s, at: flip(s.at), flow: s.flow && flip(s.flow) }] : [s]);
  const gradient = (x: number, y: number, z: number): Vec3 => {
    const e = 0.004;
    return norm([field(x + e, y, z) - field(x - e, y, z), field(x, y + e, z) - field(x, y - e, z), field(x, y, z + e) - field(x, y, z - e)]);
  };

  // Surface nets: one vertex in every grid cell that the surface passes through.
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of parts) for (const c of [p.a, p.b ?? p.a]) for (let i = 0; i < 3; i++) {
    const r = Math.max(...p.r) + 0.06;
    lo[i] = Math.min(lo[i], c[i] - r); hi[i] = Math.max(hi[i], c[i] + r);
  }
  // Keep the grid symmetric so both sides of the dog match.
  const s = breed.cell;
  hi[0] = Math.ceil(Math.max(hi[0], -lo[0]) / s) * s; lo[0] = -hi[0];
  const n = lo.map((l, i) => Math.round((hi[i] - l) / s) + 1), stepY = n[0], stepZ = n[0] * n[1];
  const grid = new Float32Array(n[0] * n[1] * n[2]);
  for (let z = 0, g = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0];) {
    const d = field(lo[0] + x * s, lo[1] + y * s, lo[2] + z * s);
    // Far from the skin, its distance tells us how many points ahead are on the same side.
    for (let skip = Math.max(1, Math.floor(Math.abs(d) * 0.5 / s)); skip-- && x < n[0]; x++) grid[g++] = d;
  }

  const cell = new Int32Array(grid.length).fill(-1), pos: number[] = [], index: number[] = [];
  const corner = [0, 1, stepY, stepY + 1, stepZ, stepZ + 1, stepZ + stepY, stepZ + stepY + 1];
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) {
    const g = x + y * stepY + z * stepZ;
    let count = 0, sx = 0, sy = 0, sz = 0;
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) {
      const b = a | bit; if (b === a) continue;
      const u = grid[g + corner[a]], v = grid[g + corner[b]];
      if (u < 0 === v < 0) continue;
      const t = u / (u - v);
      sx += (a & 1) + (bit === 1 ? t : 0); sy += (a >> 1 & 1) + (bit === 2 ? t : 0); sz += (a >> 2) + (bit === 4 ? t : 0);
      count++;
    }
    if (count) { cell[g] = pos.length / 3; pos.push(lo[0] + (x + sx / count) * s, lo[1] + (y + sy / count) * s, lo[2] + (z + sz / count) * s); }
  }
  for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) {
    const g = x + y * stepY + z * stepZ;
    for (const [d, u, v] of [[1, stepY, stepZ], [stepY, stepZ, 1], [stepZ, 1, stepY]]) {
      if (grid[g] < 0 === grid[g + d] < 0) continue;
      const q = [cell[g - u - v], cell[g - v], cell[g], cell[g - u]];
      if (grid[g] >= 0) q.reverse();
      index.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
  }

  // Even out the triangles, then pull each vertex back onto the true surface.
  const count = pos.length / 3;
  for (let pass = 0; pass < 4; pass++) {
    const sum = new Float64Array(pos.length), deg = new Uint16Array(count);
    for (let i = 0; i < index.length; i += 3) for (let e = 0; e < 3; e++) {
      const a = index[i + e], b = index[i + (e + 1) % 3];
      for (let k = 0; k < 3; k++) { sum[a * 3 + k] += pos[b * 3 + k]; sum[b * 3 + k] += pos[a * 3 + k]; }
      deg[a]++; deg[b]++;
    }
    for (let v = 0; v < count; v++) {
      const p = [0, 1, 2].map(k => pos[v * 3 + k] * 0.5 + sum[v * 3 + k] / deg[v] * 0.5) as Vec3;
      const g = gradient(...p), d = field(...p);
      for (let k = 0; k < 3; k++) pos[v * 3 + k] = p[k] - g[k] * d;
    }
  }

  const out: Sculpt = {
    position: new Float32Array(pos), normal: new Float32Array(count * 3), comb: new Float32Array(count * 3),
    color: new Float32Array(count * 3), ao: new Float32Array(count), fur: new Float32Array(count), knot: new Uint8Array(count),
    skinIndex: new Uint8Array(count * 4), skinWeight: new Float32Array(count * 4), index: new Uint32Array(index),
  };
  for (let v = 0; v < count; v++) {
    const p = pos.slice(v * 3, v * 3 + 3) as Vec3, nrm = gradient(...p);
    const bones = new Float64Array(BONES.length), rgb: Vec3 = [0, 0, 0], flow: Vec3 = [0, 0, 0];
    let total = 0, fur = 0;
    const d = parts.map(q => q.dist(...p)), near = Math.min(...d);
    parts.forEach((q, i) => {
      const w = Math.exp(-(d[i] - near) / 0.035), soft = Math.exp(-(d[i] - near) / 0.05);
      bones[BONES.indexOf(q.bone)] += soft;
      const f = norm(q.flow === 'face' ? [p[0] - breed.nose.at[0], p[1] - breed.nose.at[1], p[2] - breed.nose.at[2]] : q.flow);
      for (let k = 0; k < 3; k++) { rgb[k] += q.rgb[k] * w; flow[k] += f[k] * w; }
      fur += q.fur * (1 + ((q.under ?? 1) - 1) * smooth(0.25 - nrm[1])) * w; total += w;
    });
    fur /= total;
    for (let k = 0; k < 3; k++) rgb[k] /= total;
    for (const q of spots) {
      const r = typeof q.radius === 'number' ? [q.radius, q.radius, q.radius] : q.radius;
      const far = Math.hypot((p[0] - q.at[0]) / r[0], (p[1] - q.at[1]) / r[1], (p[2] - q.at[2]) / r[2]), t = smooth((1 - far) / (q.edge ?? 0.66));
      if (t <= 0) continue;
      if (q.fur !== undefined) fur *= 1 + (q.fur - 1) * t;
      if (q.length !== undefined) fur += (q.length - fur) * t;
      if (q.flow) { const f = norm(q.flow), l = Math.hypot(...flow) || 1; for (let k = 0; k < 3; k++) flow[k] = flow[k] / l * (1 - t) + f[k] * t; }
      if (q.color) { const c = hex(q.color); for (let k = 0; k < 3; k++) rgb[k] += (c[k] - rgb[k]) * t * (q.amount ?? 1); }
    }
    fur = Math.min(fur, MAX_FUR);
    // Lay the fur flat: keep only the part of the flow that runs along the skin.
    const into = flow[0] * nrm[0] + flow[1] * nrm[1] + flow[2] * nrm[2];
    const comb = norm([flow[0] - nrm[0] * into, flow[1] - nrm[1] * into, flow[2] - nrm[2] * into]);
    // Darken creases by checking how much open space lies above the skin.
    let hidden = 0;
    for (const t of [0.05, 0.12, 0.22, 0.34]) hidden += clamp((t - field(p[0] + nrm[0] * t, p[1] + nrm[1] * t, p[2] + nrm[2] * t)) / t) * 0.3;
    breed.knots.forEach((k, i) => { if (Math.hypot(p[0] - k.at[0], p[1] - k.at[1], p[2] - k.at[2]) < k.radius * 1.15) out.knot[v] = i + 1; });
    out.normal.set(nrm, v * 3); out.comb.set(comb, v * 3); out.color.set(rgb, v * 3);
    out.ao[v] = 1 - clamp(hidden) * 0.75; out.fur[v] = fur;
    const top = [...bones.keys()].sort((a, b) => bones[b] - bones[a]).slice(0, 4), sum = top.reduce((t, b) => t + bones[b], 0);
    top.forEach((b, i) => { out.skinIndex[v * 4 + i] = b; out.skinWeight[v * 4 + i] = bones[b] / sum; });
  }
  return out;
}

/** Largest fur length a file can hold; lengths are stored as a share of it. */
export const MAX_FUR = 0.4;

/** Packs a sculpt as: vertex count, index count, positions, then bytes, then indices. */
export function pack(m: Sculpt): Uint8Array {
  const n = m.ao.length, bytes = new Uint8Array(8 + n * (12 + 5 * 4) + m.index.length * 2), view = new DataView(bytes.buffer);
  if (n > 65535) throw new Error(`Too many vertices: ${n}`);
  view.setUint32(0, n, true); view.setUint32(4, m.index.length, true);
  let at = 8;
  for (const p of m.position) { view.setFloat32(at, p, true); at += 4; }
  const i8 = (x: number) => view.setInt8(at++, Math.round(clamp(x, -1, 1) * 127));
  const u8 = (x: number) => view.setUint8(at++, Math.round(clamp(x) * 255));
  for (let v = 0; v < n; v++) { i8(m.normal[v * 3]); i8(m.normal[v * 3 + 1]); i8(m.normal[v * 3 + 2]); view.setUint8(at++, m.knot[v]); }
  for (let v = 0; v < n; v++) { i8(m.comb[v * 3]); i8(m.comb[v * 3 + 1]); i8(m.comb[v * 3 + 2]); i8(m.fur[v] / MAX_FUR); }
  for (let v = 0; v < n; v++) { for (let k = 0; k < 3; k++) u8(m.color[v * 3 + k]); u8(m.ao[v]); }
  for (const b of m.skinIndex) view.setUint8(at++, b);
  for (const w of m.skinWeight) u8(w);
  for (const i of m.index) { view.setUint16(at, i, true); at += 2; }
  return bytes;
}
