/** A dog is described as data: a set of soft blobs melted together into one body. */
export type Vec3 = [number, number, number];

export const BONES = [
  'root', 'hips', 'chest', 'head', 'jaw', 'earL', 'earR', 'tail1', 'tail2', 'tail3',
  // Each leg bends at the top, and again at the wrist or hock.
  'armL', 'armR', 'pawL', 'pawR', 'thighL', 'thighR', 'hockL', 'hockR',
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

/** Local adjustments to fur length and colour on top of the blobs. Later spots win. */
export interface Spot {
  at: Vec3;
  /** One radius, or one per axis. */
  radius: number | Vec3;
  /** Width of the fade at the edge: 1 fades from the centre, 0.1 is a crisp marking. */
  edge?: number;
  /** Multiplies the fur length. */
  fur?: number;
  /** Sets the fur length outright. */
  length?: number;
  color?: string;
  /** 0 to 1, how strongly the colour applies. */
  amount?: number;
  flow?: Vec3;
  mirror?: boolean;
}

/** How the hair itself behaves. */
export interface Coat {
  /** 0 stands straight out, 1 lies along the body. */
  lie: number;
  /** 0 straight, 1 tight curls. */
  curl: number;
  shine: number;
  /** 0 even colour, 1 a strong mix of light and dark hairs. */
  grizzle?: number;
  /** Hair fineness; higher is finer. */
  fine: number;
}

export interface Breed {
  id: string;
  /** Breed name. */
  name: string;
  /** This dog's own name. */
  pet: string;
  /** A typical adult: inches at the shoulder, and pounds. */
  height: number; weight: number;
  /** Size in the shop compared with the Golden Retriever's model, worked out from the real height. */
  scale: number;
  cell: number;
  bones: Record<BoneName, Vec3>;
  eye: Vec3;
  eyeRadius: number;
  /** Eye colour. */
  iris: string;
  /** Eyelid colour, matching the fur around the eye. */
  lid: string;
  nose: { at: Vec3; size: Vec3 };
  mouth: { at: Vec3; size: Vec3 };
  tongue: { at: Vec3; size: number };
  coat: Coat;
  blobs: Blob[];
  spots: Spot[];
  /** Where knots form, on the surface nearest each point. */
  knots: { at: Vec3; radius: number }[];
  /** What the brush clears: one, and several. */
  mess: [string, string];
  /** Ground position of the front and back paws, for shadows. */
  feet: [x: number, front: number, back: number];
  bow?: { at: Vec3; color: string };
}
