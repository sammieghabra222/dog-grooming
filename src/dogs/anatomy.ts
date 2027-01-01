import type { Blob, BoneName, Breed, Coat, Spot, Vec3 } from './types.ts';
import { expand, fieldOf, flip, frontOf } from './field.ts';

/** The measurements that set one breed apart. Everything else is shared dog anatomy. */
export interface Plan {
  id: string; name: string; pet: string;
  /** A typical adult: inches at the shoulder, and pounds. */
  height: number; weight: number;
  coat: Coat; mess?: [string, string];
  /** Ground to the bottom of the chest. */
  legs: number;
  /** Chest depth, half width, and how much the belly tucks up. */
  depth: number; width: number; tuck?: number;
  /** Front of the chest and back of the rump, along the body. */
  front: number; back: number;
  /** Leg thickness, and how far apart the paws stand (half). */
  bone?: number; stance?: number; paw?: number;
  /** Neck thickness. */
  neck?: number;
  head: {
    at: Vec3; size: number;
    /** Skull width, height and length, relative to a Golden Retriever's. */
    skull?: Vec3;
    /** Muzzle length, thickness, and depth of the lips. */
    muzzle: number; thick?: number; lips?: number;
    cheeks?: number; brow?: number;
    eye: number; eyeX?: number; eyeY?: number; nose?: number;
  };
  ears: {
    kind: 'drop' | 'prick' | 'fold';
    /** Position beside the head centre, before scaling by head size. */
    at: [number, number, number]; length: number; width: number; tilt?: number; inner?: string;
  };
  /** Three joints and a tip, as steps from the base of the tail. */
  tail: { at?: [number, number]; path: [Vec3, Vec3, Vec3]; thick: number; pom?: number };
  fur: { body: number; under?: number; rump?: number; chest: number; neck: number; head: number; muzzle: number; leg: number; foot: number; ear: number; tail: [number, number, number] };
  color: { body: string; chest: string; neck: string; head: string; muzzle: string; leg: string; foot: string; ear: string; tail: [string, string, string]; lid: string; iris: string };
  flow?: { body?: Vec3; neck?: Vec3; head?: Vec3 };
  spots: (at: Landmarks) => Spot[];
  knots?: boolean;
  /** Set when a tail over the back hides the spot where a knot would sit. */
  coveredBack?: boolean;
  bow?: string;
}

/** Useful places on the finished body, for markings. */
export interface Landmarks {
  top: number; belly: number; width: number; front: number; back: number;
  eye: Vec3; nose: Vec3; head: Vec3; size: number; footX: number; frontZ: number; backZ: number;
  tail: [Vec3, Vec3, Vec3, Vec3];
  /** A place on the head, given in head-sized steps from its centre. */
  on(x: number, y: number, z: number): Vec3;
}

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Both sides of the leg joints, from the left side's. */
export function legs(arm: Vec3, paw: Vec3, thigh: Vec3, hock: Vec3) {
  return { armL: arm, armR: flip(arm), pawL: paw, pawR: flip(paw), thighL: thigh, thighR: flip(thigh), hockL: hock, hockR: flip(hock) };
}

/** World units per inch: the Golden Retriever's model is 1.25 high at the shoulder, and a real one is 23 inches. */
const INCH = 1.25 / 23;

export function dog(p: Plan): Breed {
  const { legs: L, depth: D, width: W, front: F, back: B, fur, color } = p, top = L + D, tuck = p.tuck ?? 0.05, k = p.bone ?? 1, w = p.paw ?? 1, X = p.stance ?? W * 0.72;
  const bodyFlow = p.flow?.body ?? [0, -0.45, -0.9], neckFlow = p.flow?.neck ?? [0, -0.95, -0.35], headFlow = p.flow?.head ?? 'face';
  const fz = F - 0.38, bz = B + 0.12, len = F - B, blobs: Blob[] = [];
  const put = (bone: BoneName, a: Vec3, r: Blob['r'], blend: number, f: number, c: string, flow: Blob['flow'], more: Partial<Blob> = {}) => { blobs.push({ bone, a, r, blend, fur: f, color: c, flow, ...more }); };
  const both = { mirror: true };

  // Trunk
  put('chest', [0, L + D * 0.52, F - len * 0.28], [W, D * 0.5, len * 0.27], 0.1, fur.body, color.body, bodyFlow, { under: fur.under });
  put('hips', [0, L + D * 0.54 + tuck * 0.5, (F + B) / 2 - len * 0.06], [W * 0.94, D * 0.44, len * 0.29], 0.14, fur.body, color.body, bodyFlow, { under: fur.under });
  put('hips', [0, top - D * 0.4, B + len * 0.2], [W * 0.88, D * 0.38, len * 0.2], 0.14, fur.rump ?? fur.body, color.body, bodyFlow);
  put('chest', [0, L + D * 0.5, F - 0.16], [W * 0.7, D * 0.42, 0.15], 0.12, fur.chest, color.chest, [0, -1, 0.05]);

  // Neck
  const [, hy, hz] = p.head.at, s = p.head.size, n = p.neck ?? 1, mid: Vec3 = [0, (top + hy) / 2 - 0.03, (F + hz) / 2 - 0.1];
  put('chest', [0, top - D * 0.28, F - 0.24], [W * 0.9 * n, 0.2 * n], 0.14, fur.neck, color.neck, neckFlow, { b: mid });
  put('head', mid, [0.2 * n, 0.17 * n * s], 0.1, fur.neck, color.neck, neckFlow, { b: [0, hy - 0.14 * s, hz - 0.03] });

  // Front legs
  put('chest', [X, L + D * 0.38, fz], [W * 0.46, D * 0.42, 0.18], 0.1, fur.body, color.body, [0, -1, -0.35], both);
  put('armL', [X, L + 0.05, fz - 0.01], [0.1 * k, 0.07 * k], 0.08, fur.leg, color.leg, [0, -1, -0.4], { b: [X, Math.min(0.21, L * 0.6), fz + 0.03], ...both });
  put('pawL', [X, Math.min(0.21, L * 0.6), fz + 0.03], [0.07 * k, 0.07 * k], 0.04, fur.leg, color.leg, [0, -1, 0], { b: [X, 0.09, fz + 0.06], ...both });
  // Back legs
  const hock: Vec3 = [X, Math.min(0.35, L * 0.56), B + 0.06];
  put('hips', [X * 0.96, L + D * 0.28, bz + 0.1], [W * 0.5, D * 0.34 + 0.08, 0.2], 0.1, fur.rump ?? fur.body, color.body, [0, -1, -0.45], both);
  put('thighL', [X, L + 0.02, bz + 0.12], [0.12 * k, 0.058 * k], 0.08, fur.leg, color.leg, [0, -1, -0.45], { b: hock, ...both });
  put('hockL', hock, [0.057 * k, 0.057 * k], 0.04, fur.leg, color.leg, [0, -1, -0.3], { b: [X, 0.09, B + 0.1], ...both });
  for (const [paw, z] of [['pawL', fz + 0.1], ['hockL', B + 0.15]] as const) {
    put(paw, [X, 0.068 * w, z], [0.086 * k * w, 0.065 * w, 0.11 * w], 0.05, fur.foot, color.foot, [0, -0.4, 0.7], both);
    for (const [x, d, r] of [[-0.031, 0.1, 0.034], [0.031, 0.1, 0.034], [-0.077, 0.05, 0.03], [0.077, 0.05, 0.03]])
      put(paw, [X + x * k * w, 0.052 * w, z + d * w], [r * k * w, 0.048 * w, 0.05 * w], 0.016, fur.foot, color.foot, [0, -0.4, 0.7], both);
  }

  // Head, in head-sized steps from the centre of the skull
  const h = p.head, sk = h.skull ?? [1, 1, 1], t = h.thick ?? 1, lips = h.lips ?? 1, m = h.muzzle, mz = 0.24 * sk[2];
  const on = (x: number, y: number, z: number): Vec3 => [x * s, hy + y * s, hz + z * s];
  const R = (...r: number[]) => r.map(v => v * s) as Vec3;
  put('head', on(0, 0, 0), R(0.23 * sk[0], 0.19 * sk[1], 0.245 * sk[2]), 0.08, fur.head, color.head, headFlow);
  put('head', on(0.09 * sk[0], 0.08 * sk[1], 0.115 * sk[2]), R(0.1 * sk[0], 0.07 * (h.brow ?? 1), 0.095), 0.07, fur.head, color.head, headFlow, both);
  put('head', on(0.105 * sk[0], -0.11, 0.06), R(0.115 * (h.cheeks ?? 1) * sk[0], 0.13, 0.17), 0.07, fur.head, color.head, headFlow, both);
  put('head', on(0, -0.09, mz), [0.122 * t * s, 0.098 * t * s], 0.06, fur.muzzle, color.muzzle, 'face', { b: on(0, -0.1, mz + m) });
  put('head', on(0.05 * t, -0.1 - 0.055 * t, mz + m * 0.5), R(0.066 * t, 0.09 * t * lips, 0.07 + m * 0.56), 0.045, fur.muzzle, color.muzzle, 'face', both);
  const lip = -0.1 - 0.133 * (t * 0.6 + 0.4) * (0.5 + lips / 2);
  put('jaw', on(0, lip - 0.032, mz - 0.04), [0.073 * t * s, 0.045 * t * s], 0.03, fur.muzzle, color.muzzle, [0, -0.5, -0.8], { b: on(0, lip - 0.064, mz + m * 0.78) });

  // Ears
  const e = p.ears, el = e.length * s, ew = e.width * s, tilt = e.tilt ?? 0.25, base = on(...e.at);
  for (const [bone, sign] of [['earL', 1], ['earR', -1]] as const) {
    const ear = (x: number, y: number, z: number, r: Vec3, rot: Vec3, blend: number, flow: Vec3) =>
      put(bone, [sign * (base[0] + x), base[1] + y, base[2] + z], r, blend, fur.ear, color.ear, [sign * flow[0], flow[1], flow[2]], { rot: [rot[0], sign * rot[1], sign * rot[2]] });
    if (e.kind === 'drop') {
      ear(0.02, -el * 0.22, 0, [0.036, el * 0.3, ew], [0.2, 0.12, 0.3], 0.035, [0.1, -1, 0.1]);
      ear(0.055, -el * 0.62, 0.03, [0.034, el * 0.4, ew * 0.78], [-0.12, 0.12, 0.08], 0.05, [0, -1, 0]);
    } else {
      // Upright ears are stacked plates that narrow towards the tip
      const sx = Math.sin(tilt), cy = Math.cos(tilt), rot: Vec3 = [-0.12, 0.35, -tilt];
      ear(sx * el * 0.15, cy * el * 0.15, 0, [ew, el * 0.34, 0.045], rot, 0.05, [0.2, 1, 0]);
      ear(sx * el * 0.45, cy * el * 0.45, -0.005, [ew * 0.74, el * 0.32, 0.034], rot, 0.03, [0.2, 1, 0]);
      if (e.kind === 'prick') ear(sx * el * 0.72, cy * el * 0.72, -0.01, [ew * 0.44, el * 0.28, 0.028], rot, 0.03, [0.2, 1, 0]);
      else {
        // The tip folds forward and hangs
        const ty = cy * el * 0.72;
        ear(sx * el * 0.66, ty, 0.035, [ew * 0.78, 0.034, 0.06], [0.3, 0.35, -tilt], 0.05, [0.2, 0, 1]);
        ear(sx * el * 0.74, ty - el * 0.24, 0.07, [ew * 0.62, el * 0.3, 0.04], [-0.25, 0.35, -tilt * 0.6], 0.05, [0.1, -1, 0.3]);
      }
    }
  }

  // Tail
  const t0: Vec3 = [0, top - (p.tail.at?.[0] ?? 0.13), B + (p.tail.at?.[1] ?? 0.08)], t1 = add(t0, p.tail.path[0]), t2 = add(t1, p.tail.path[1]), t3 = add(t2, p.tail.path[2]), tr = p.tail.thick;
  const along = (a: Vec3, b: Vec3): Vec3 => [b[0] - a[0], b[1] - a[1] - 0.05, b[2] - a[2]];
  put('tail1', t0, [tr, tr * 0.8], 0.07, fur.tail[0], color.tail[0], along(t0, t1), { b: t1 });
  put('tail2', t1, [tr * 0.78, tr * 0.62], 0.04, fur.tail[1], color.tail[1], along(t1, t2), { b: t2 });
  put('tail3', t2, [tr * 0.6, tr * 0.4], 0.04, fur.tail[2], color.tail[2], along(t2, t3), { b: t3 });

  if (p.tail.pom) put('tail3', t3, [p.tail.pom, p.tail.pom, p.tail.pom], 0.03, fur.tail[2], color.tail[2], [0, 1, -0.3]);

  // The face sits on whatever skin the blobs made
  const field = fieldOf(expand(blobs)), eyeXY = on((h.eyeX ?? 0.113) * sk[0], h.eyeY ?? 0.007, 0), r = h.eye * s, far = hz + s;
  const eye: Vec3 = [eyeXY[0], eyeXY[1], frontOf(field, eyeXY[0], eyeXY[1], far) - r * 0.42];
  const ns = (h.nose ?? 1) * s, ny = hy - (0.1 - 0.05 * t) * s, nose: Vec3 = [0, ny, frontOf(field, 0, ny, far) - 0.012 * ns];
  const at: Landmarks = { top, belly: L, width: W, front: F, back: B, eye, nose, head: p.head.at, size: s, footX: X, frontZ: fz, backZ: B + 0.1, tail: [t0, t1, t2, t3], on };
  const side = W + fur.body * 0.2, cy = L + D * 0.55;
  const knots = p.knots === false ? [] : [
    { at: [0, L + D * 0.5, F] as Vec3, radius: 0.17 },
    { at: [side, cy + 0.04, F - 0.45] as Vec3, radius: 0.18 },
    { at: [side, cy - 0.06, B + 0.25] as Vec3, radius: 0.17 },
    { at: [-side, cy - 0.04, F - 0.55] as Vec3, radius: 0.18 },
    { at: [-side, cy + 0.06, B + 0.32] as Vec3, radius: 0.17 },
    ...(p.coveredBack ? [] : [{ at: [0, top, (F + B) / 2 - 0.1] as Vec3, radius: 0.17 }]),
  ];
  return {
    id: p.id, name: p.name, pet: p.pet, height: p.height, weight: p.weight, scale: p.height * INCH / top, cell: 0.0235, coat: p.coat, mess: p.mess ?? ['knot', 'knots'],
    bones: {
      root: [0, 0, 0], hips: [0, top - D * 0.5, B + 0.35], chest: [0, top - D * 0.5, F - 0.55], head: [0, mid[1] - 0.05, mid[2]], jaw: on(0, lip + 0.02, mz - 0.1),
      earL: base, earR: [-base[0], base[1], base[2]], tail1: t0, tail2: t1, tail3: t2,
      ...legs([X, L + 0.06, fz - 0.01], [X, Math.min(0.21, L * 0.6), fz + 0.03], [X, L + D * 0.2, bz + 0.1], hock),
    },
    eye, eyeRadius: r, iris: color.iris, lid: color.lid,
    nose: { at: nose, size: [0.066 * ns, 0.05 * ns, 0.05 * ns] },
    mouth: { at: on(0, lip, mz + m * 0.36), size: [0.108 * t * s, 0.036 * s, (0.1 + m * 0.5) * s] },
    tongue: { at: on(0, lip + 0.024, mz + m * 0.34), size: 0.8 * s * Math.min(1, 0.55 + m * 2) },
    blobs,
    spots: [
      ...p.spots(at),
      { at: [eye[0], eye[1], eye[2] + r * 0.5], radius: r * 2, fur: 0.3, mirror: true },
      { at: nose, radius: 0.09 * ns, fur: 0.3 },
      { at: on(0, lip, mz + m * 0.6), radius: 0.1 * s, fur: 0.25 },
      ...(e.inner ? [{ at: add(base, [Math.sin(tilt) * el * 0.4, Math.cos(tilt) * el * 0.38, 0.05]) as Vec3, radius: [ew * 0.62, el * 0.46, 0.045] as Vec3, edge: 0.5, color: e.inner, fur: 0.35, mirror: true }] : []),
    ],
    knots, feet: [X, fz + 0.1, B + 0.15],
    bow: p.bow ? { at: on(0, 0.19 * sk[1] + 0.05, 0.06), color: p.bow } : undefined,
  };
}
