import type { Blob, Vec3 } from './types.ts';

/** Distance from any point to a dog's skin: negative inside, positive outside. */
export type Dist = (x: number, y: number, z: number) => number;
export interface Part extends Blob { dist: Dist }

const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const flip = (v: Vec3): Vec3 => [-v[0], v[1], v[2]];

function distance(b: Blob): Dist {
  if (b.b) {
    const [ax, ay, az] = b.a, d = b.b.map((v, i) => v - b.a[i]), dd = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
    const [r0, r1] = b.r;
    return (x, y, z) => {
      const px = x - ax, py = y - ay, pz = z - az, t = clamp((px * d[0] + py * d[1] + pz * d[2]) / dd);
      return Math.hypot(px - d[0] * t, py - d[1] * t, pz - d[2] * t) - (r0 + (r1 - r0) * t);
    };
  }
  const [rx, ry, rz] = b.r as Vec3, [cx, cy, cz] = b.a, [ex, ey, ez] = b.rot ?? [0, 0, 0];
  const sx = Math.sin(-ex), kx = Math.cos(ex), sy = Math.sin(-ey), ky = Math.cos(ey), sz = Math.sin(-ez), kz = Math.cos(ez);
  return (x, y, z) => {
    let px = x - cx, py = y - cy, pz = z - cz, t;
    t = px * kz - py * sz; py = px * sz + py * kz; px = t;
    t = px * ky + pz * sy; pz = -px * sy + pz * ky; px = t;
    t = py * kx - pz * sx; pz = py * sx + pz * kx; py = t;
    const k0 = Math.hypot(px / rx, py / ry, pz / rz), k1 = Math.hypot(px / rx ** 2, py / ry ** 2, pz / rz ** 2);
    return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
  };
}

/** Adds the mirrored copies and a distance function to each blob. */
export function expand(blobs: Blob[]): Part[] {
  return blobs.flatMap(b => {
    const all = [b];
    if (b.mirror) all.push({ ...b, bone: b.bone.replace(/L$/, 'R') as Blob['bone'], a: flip(b.a), b: b.b && flip(b.b), rot: b.rot && [b.rot[0], -b.rot[1], -b.rot[2]], flow: b.flow === 'face' ? b.flow : flip(b.flow) });
    return all.map(p => ({ ...p, dist: distance(p) }));
  });
}

export function fieldOf(parts: Part[]): Dist {
  return (x, y, z) => {
    let d = 1e3;
    for (const p of parts) {
      const e = p.dist(x, y, z), k = p.blend ?? 0.1, h = Math.max(k - Math.abs(d - e), 0) / k;
      d = Math.min(d, e) - h * h * h * k / 6;
    }
    return d;
  };
}

/** Furthest-forward point of the skin at a given x and y, searching back from `z`. */
export function frontOf(field: Dist, x: number, y: number, z: number) {
  for (let i = 0; i < 400; i++, z -= 0.004) if (field(x, y, z) < 0) return z;
  throw new Error(`No skin at x ${x}, y ${y}`);
}
