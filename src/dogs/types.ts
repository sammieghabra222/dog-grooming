/** A dog is described as data: a set of soft blobs melted together into one body. */
export type Vec3 = [number, number, number];

export const BONES = [
  'root', 'hips', 'chest', 'head', 'jaw', 'earL', 'earR', 'tail1', 'tail2', 'tail3',
] as const;
export type BoneName = (typeof BONES)[number];

export interface Blob {
  bone: BoneName;
  /** Ellipsoid centre, or the start of a rounded cone when `b` is given. */
  a: Vec3;
  b?: Vec3;
  /** Ellipsoid radii, or [start radius, end radius] for a rounded cone. */
  r: Vec3 | [number, number];
  /** Ellipsoid rotation in radians (x, then y, then z). */
  rot?: Vec3;
  /** How softly this blob melts into the ones before it. */
  blend?: number;
  fur: number;
  /** Fur length multiplier on skin that faces the ground, for hanging feathers. */
  under?: number;
  color: string;
  /** Direction the fur lies in. 'face' means away from the nose. */
  flow: Vec3 | 'face';
  /** Also add a copy on the dog's other side. */
  mirror?: boolean;
}

/** Local adjustments to fur length and colour on top of the blobs. */
export interface Spot {
  at: Vec3;
  radius: number;
  fur?: number;
  color?: string;
  /** 0 to 1, how strongly the colour applies. */
  amount?: number;
  mirror?: boolean;
}

export interface Breed {
  id: string;
  name: string;
  cell: number;
  bones: Record<BoneName, Vec3>;
  nose: { at: Vec3; size: Vec3 };
  mouth: { at: Vec3; size: Vec3 };
  tongue: { at: Vec3; size: number };
  eye: Vec3;
  eyeRadius: number;
  /** Eyelid colour, matching the fur around the eye. */
  lid: string;
  blobs: Blob[];
  spots: Spot[];
  /** Where knots form, on the surface nearest each point. */
  knots: { at: Vec3; radius: number }[];
}
