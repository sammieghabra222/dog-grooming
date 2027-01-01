import type { Breed } from './types.ts';

// Faces +Z, feet on y = 0, roughly two units long.
const GOLD = '#e39c40';
const DEEP = '#c67626';
const CREAM = '#f6cf90';
const PALE = '#fbe3b8';

export const golden: Breed = {
  id: 'golden',
  name: 'Golden Retriever',
  cell: 0.027,
  bones: {
    root: [0, 0, 0],
    hips: [0, 0.75, -0.3],
    chest: [0, 0.8, 0.25],
    head: [0, 1.19, 0.5],
    jaw: [0, 1.37, 0.86],
    earL: [0.34, 1.77, 0.66],
    earR: [-0.34, 1.77, 0.66],
    tail1: [0, 1.02, -0.66],
    tail2: [0, 1.2, -0.92],
    tail3: [0, 1.42, -1.1],
  },
  nose: [0, 1.525, 1.27],
  eye: [0.172, 1.645, 1.035],
  eyeRadius: 0.078,
  blobs: [
    // Trunk
    { bone: 'hips', a: [0, 0.84, -0.32], r: [0.35, 0.34, 0.4], fur: 0.13, color: GOLD, flow: [0, -0.7, -0.7] },
    { bone: 'chest', a: [0, 0.88, 0.2], r: [0.37, 0.39, 0.42], blend: 0.16, fur: 0.13, color: GOLD, flow: [0, -0.7, -0.7] },
    { bone: 'chest', a: [0, 0.92, 0.5], r: [0.3, 0.34, 0.24], blend: 0.12, fur: 0.21, color: CREAM, flow: [0, -1, 0.1] },
    // Neck
    { bone: 'chest', a: [0, 1.08, 0.38], b: [0, 1.2, 0.46], r: [0.29, 0.26], blend: 0.14, fur: 0.17, color: GOLD, flow: [0, -0.9, -0.4] },
    { bone: 'head', a: [0, 1.23, 0.54], b: [0, 1.39, 0.6], r: [0.25, 0.26], blend: 0.12, fur: 0.13, color: GOLD, flow: [0, -0.9, -0.4] },
    // Front legs
    { bone: 'chest', a: [0.2, 0.74, 0.34], r: [0.16, 0.25, 0.19], blend: 0.1, fur: 0.11, color: GOLD, flow: [0, -1, -0.3], mirror: true },
    { bone: 'root', a: [0.21, 0.58, 0.38], b: [0.215, 0.16, 0.41], r: [0.135, 0.11], blend: 0.07, fur: 0.07, color: GOLD, flow: [0, -1, -0.35], mirror: true },
    { bone: 'root', a: [0.215, 0.1, 0.46], r: [0.135, 0.1, 0.16], blend: 0.05, fur: 0.035, color: CREAM, flow: [0, -0.5, 0.6], mirror: true },
    // Back legs
    { bone: 'hips', a: [0.225, 0.64, -0.46], r: [0.175, 0.28, 0.25], blend: 0.1, fur: 0.13, color: GOLD, flow: [0, -1, -0.4], mirror: true },
    { bone: 'root', a: [0.235, 0.42, -0.54], b: [0.235, 0.16, -0.6], r: [0.125, 0.1], blend: 0.08, fur: 0.08, color: GOLD, flow: [0, -1, -0.3], mirror: true },
    { bone: 'root', a: [0.235, 0.095, -0.53], r: [0.13, 0.095, 0.16], blend: 0.05, fur: 0.035, color: CREAM, flow: [0, -0.5, 0.6], mirror: true },
    // Head
    { bone: 'head', a: [0, 1.61, 0.7], r: [0.41, 0.36, 0.37], blend: 0.1, fur: 0.055, color: GOLD, flow: 'face' },
    { bone: 'head', a: [0.19, 1.47, 0.84], r: [0.2, 0.18, 0.2], blend: 0.08, fur: 0.06, color: CREAM, flow: 'face', mirror: true },
    { bone: 'head', a: [0, 1.52, 0.98], b: [0, 1.49, 1.17], r: [0.165, 0.115], blend: 0.1, fur: 0.022, color: CREAM, flow: 'face' },
    { bone: 'head', a: [0.07, 1.435, 1.12], r: [0.105, 0.085, 0.13], blend: 0.04, fur: 0.022, color: PALE, flow: 'face', mirror: true },
    { bone: 'jaw', a: [0, 1.3, 1.01], r: [0.115, 0.05, 0.17], rot: [0.16, 0, 0], blend: 0.02, fur: 0.03, color: PALE, flow: [0, -0.5, -0.8] },
    // Ears
    { bone: 'earL', a: [0.415, 1.64, 0.68], r: [0.06, 0.2, 0.17], rot: [0.1, 0, 0.3], blend: 0.05, fur: 0.07, color: DEEP, flow: [0.1, -1, 0] },
    { bone: 'earL', a: [0.475, 1.43, 0.71], r: [0.05, 0.17, 0.125], rot: [-0.1, 0, 0.12], blend: 0.06, fur: 0.09, color: DEEP, flow: [0.05, -1, 0] },
    { bone: 'earR', a: [-0.415, 1.64, 0.68], r: [0.06, 0.2, 0.17], rot: [0.1, 0, -0.3], blend: 0.05, fur: 0.07, color: DEEP, flow: [-0.1, -1, 0] },
    { bone: 'earR', a: [-0.475, 1.43, 0.71], r: [0.05, 0.17, 0.125], rot: [-0.1, 0, -0.12], blend: 0.06, fur: 0.09, color: DEEP, flow: [-0.05, -1, 0] },
    // Tail
    { bone: 'tail1', a: [0, 1.0, -0.64], b: [0, 1.16, -0.88], r: [0.1, 0.1], blend: 0.07, fur: 0.14, color: GOLD, flow: [0, -0.5, -0.8] },
    { bone: 'tail2', a: [0, 1.19, -0.91], b: [0, 1.36, -1.06], r: [0.1, 0.1], blend: 0.05, fur: 0.18, color: CREAM, flow: [0, -0.3, -0.9] },
    { bone: 'tail3', a: [0, 1.42, -1.09], b: [0, 1.6, -1.14], r: [0.095, 0.055], blend: 0.05, fur: 0.16, color: PALE, flow: [0, 0.3, -0.9] },
  ],
  spots: [
    { at: [0, 1.35, 1.12], radius: 0.15, fur: 0.12 },
    { at: [0.172, 1.66, 1.06], radius: 0.16, fur: 0.25, mirror: true },
    { at: [0, 1.525, 1.27], radius: 0.15, fur: 0.3 },
    { at: [0.16, 1.8, 0.98], radius: 0.1, color: PALE, amount: 0.55, mirror: true },
    { at: [0, 1.69, 1.03], radius: 0.13, color: CREAM, amount: 0.6 },
    { at: [0, 0.48, 0.0], radius: 0.36, fur: 1.25, color: CREAM, amount: 0.9 },
    { at: [0.24, 0.62, -0.74], radius: 0.24, fur: 1.45, color: PALE, amount: 0.9, mirror: true },
    { at: [0.21, 0.42, 0.24], radius: 0.18, fur: 1.9, color: CREAM, amount: 0.9, mirror: true },
    { at: [0, 1.24, -0.2], radius: 0.42, color: DEEP, amount: 0.3 },
  ],
  knots: [
    { at: [0, 0.95, 0.75], radius: 0.19 },
    { at: [0.42, 1.0, 0.15], radius: 0.2 },
    { at: [0.42, 0.75, -0.45], radius: 0.19 },
    { at: [-0.42, 0.85, 0.05], radius: 0.2 },
    { at: [-0.42, 0.95, -0.4], radius: 0.19 },
    { at: [0, 1.3, -0.15], radius: 0.19 },
    { at: [0.54, 1.42, 0.72], radius: 0.14 },
    { at: [0, 1.25, -1.1], radius: 0.18 },
  ],
};
