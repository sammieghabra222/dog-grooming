import type { Breed } from './types.ts';
import { legs } from './anatomy.ts';

// Faces +Z, feet on y = 0. Proportions follow photos of adult Golden Retrievers
// (level back, deep chest, long blocky muzzle), with the head about a fifth larger than life.
const GOLD = '#d2954c';
const DEEP = '#b9752f';
const FACE = '#deab6a';
const LIGHT = '#efcd9b';
const CREAM = '#f8e3bf';

export const golden: Breed = {
  id: 'golden',
  name: 'Golden Retriever',
  pet: 'Biscuit',
  height: 23, weight: 65,
  scale: 1,
  cell: 0.0235,
  bones: {
    root: [0, 0, 0],
    hips: [0, 0.85, -0.45],
    chest: [0, 0.85, 0.2],
    head: [0, 1.3, 0.54],
    jaw: [0, 1.475, 0.76],
    earL: [0.215, 1.77, 0.57],
    earR: [-0.215, 1.77, 0.57],
    tail1: [0, 1.1, -0.76],
    tail2: [0, 1.17, -1.0],
    tail3: [0, 1.3, -1.21],
    ...legs([0.185, 0.68, 0.38], [0.185, 0.21, 0.43], [0.19, 0.74, -0.53], [0.195, 0.35, -0.8]),
  },
  eye: [0.113, 1.692, 0.8],
  eyeRadius: 0.052,
  iris: '#5a2c12',
  lid: '#d9a662',
  coat: { lie: 1, curl: 0, shine: 1, fine: 1 },
  mess: ['knot', 'knots'],
  feet: [0.19, 0.5, -0.7],
  nose: { at: [0, 1.63, 1.155], size: [0.066, 0.05, 0.05] },
  mouth: { at: [0, 1.452, 0.92], size: [0.108, 0.036, 0.215] },
  tongue: { at: [0, 1.476, 0.91], size: 0.8 },
  blobs: [
    // Trunk: deep ribs, gently tucked belly, level back
    { bone: 'chest', a: [0, 0.93, 0.32], r: [0.27, 0.33, 0.42], fur: 0.085, under: 1.7, color: GOLD, flow: [0, -0.45, -0.9] },
    { bone: 'hips', a: [0, 0.97, -0.12], r: [0.255, 0.275, 0.46], blend: 0.14, fur: 0.085, under: 1.9, color: GOLD, flow: [0, -0.4, -0.9] },
    { bone: 'hips', a: [0, 1.0, -0.52], r: [0.235, 0.24, 0.32], blend: 0.14, fur: 0.09, color: GOLD, flow: [0, -0.45, -0.9] },
    { bone: 'chest', a: [0, 0.9, 0.62], r: [0.19, 0.27, 0.16], blend: 0.12, fur: 0.15, color: CREAM, flow: [0, -1, 0.05] },
    // Neck with a ruff
    { bone: 'chest', a: [0, 1.06, 0.46], b: [0, 1.25, 0.55], r: [0.27, 0.225], blend: 0.14, fur: 0.13, color: GOLD, flow: [0, -0.95, -0.35] },
    { bone: 'head', a: [0, 1.28, 0.56], b: [0, 1.5, 0.58], r: [0.215, 0.18], blend: 0.1, fur: 0.1, color: GOLD, flow: [0, -0.95, -0.35] },
    // Front legs
    { bone: 'chest', a: [0.19, 0.84, 0.4], r: [0.125, 0.27, 0.19], blend: 0.1, fur: 0.085, color: GOLD, flow: [0, -1, -0.35], mirror: true },
    { bone: 'armL', a: [0.185, 0.66, 0.38], b: [0.185, 0.21, 0.43], r: [0.1, 0.07], blend: 0.08, fur: 0.045, color: FACE, flow: [0, -1, -0.5], mirror: true },
    { bone: 'pawL', a: [0.185, 0.21, 0.43], b: [0.185, 0.09, 0.46], r: [0.07, 0.07], blend: 0.04, fur: 0.03, color: LIGHT, flow: [0, -1, 0], mirror: true },
    { bone: 'pawL', a: [0.185, 0.07, 0.5], r: [0.088, 0.066, 0.11], blend: 0.05, fur: 0.02, color: LIGHT, flow: [0, -0.4, 0.7], mirror: true },
    { bone: 'pawL', a: [0.155, 0.055, 0.6], r: [0.034, 0.05, 0.05], blend: 0.016, fur: 0.014, color: LIGHT, flow: [0, -0.4, 0.7], mirror: true },
    { bone: 'pawL', a: [0.217, 0.055, 0.6], r: [0.034, 0.05, 0.05], blend: 0.016, fur: 0.014, color: LIGHT, flow: [0, -0.4, 0.7], mirror: true },
    { bone: 'pawL', a: [0.108, 0.05, 0.55], r: [0.03, 0.045, 0.05], blend: 0.016, fur: 0.014, color: LIGHT, flow: [0, -0.4, 0.7], mirror: true },
    { bone: 'pawL', a: [0.264, 0.05, 0.55], r: [0.03, 0.045, 0.05], blend: 0.016, fur: 0.014, color: LIGHT, flow: [0, -0.4, 0.7], mirror: true },
    // Back legs: full thigh, angled hock
    { bone: 'hips', a: [0.18, 0.82, -0.53], r: [0.13, 0.3, 0.24], blend: 0.1, fur: 0.085, color: GOLD, flow: [0, -1, -0.45], mirror: true },
    { bone: 'thighL', a: [0.195, 0.62, -0.53], b: [0.195, 0.35, -0.8], r: [0.12, 0.056], blend: 0.08, fur: 0.05, color: FACE, flow: [0, -1, -0.45], mirror: true },
    { bone: 'hockL', a: [0.195, 0.35, -0.8], b: [0.195, 0.09, -0.76], r: [0.055, 0.055], blend: 0.04, fur: 0.035, color: LIGHT, flow: [0, -1, -0.3], mirror: true },
    { bone: 'hockL', a: [0.195, 0.068, -0.71], r: [0.082, 0.064, 0.11], blend: 0.05, fur: 0.02, color: LIGHT, flow: [0, -0.4, 0.7], mirror: true },
    { bone: 'hockL', a: [0.165, 0.052, -0.61], r: [0.034, 0.048, 0.05], blend: 0.016, fur: 0.014, color: LIGHT, flow: [0, -0.4, 0.7], mirror: true },
    { bone: 'hockL', a: [0.226, 0.052, -0.61], r: [0.034, 0.048, 0.05], blend: 0.016, fur: 0.014, color: LIGHT, flow: [0, -0.4, 0.7], mirror: true },
    // Skull: broad and slightly arched, with a clear step down to the muzzle
    { bone: 'head', a: [0, 1.685, 0.6], r: [0.23, 0.19, 0.245], blend: 0.08, fur: 0.026, color: FACE, flow: 'face' },
    { bone: 'head', a: [0.09, 1.765, 0.715], r: [0.1, 0.07, 0.095], blend: 0.07, fur: 0.018, color: FACE, flow: 'face', mirror: true },
    { bone: 'head', a: [0.105, 1.575, 0.66], r: [0.115, 0.13, 0.17], blend: 0.07, fur: 0.034, color: FACE, flow: 'face', mirror: true },
    // Muzzle: long, deep and square-ended
    { bone: 'head', a: [0, 1.595, 0.84], b: [0, 1.585, 1.07], r: [0.122, 0.098], blend: 0.06, fur: 0.01, color: FACE, flow: 'face' },
    { bone: 'head', a: [0.05, 1.53, 0.97], r: [0.066, 0.09, 0.2], blend: 0.045, fur: 0.01, color: LIGHT, flow: 'face', mirror: true },
    { bone: 'jaw', a: [0, 1.42, 0.8], b: [0, 1.383, 1.02], r: [0.073, 0.04], blend: 0.03, fur: 0.016, color: LIGHT, flow: [0, -0.5, -0.8] },
    // Ears: folded, set level with the eyes, lying against the cheek
    { bone: 'earL', a: [0.235, 1.69, 0.58], r: [0.036, 0.1, 0.135], rot: [0.2, 0.12, 0.3], blend: 0.035, fur: 0.03, color: DEEP, flow: [0.1, -1, 0.1] },
    { bone: 'earL', a: [0.27, 1.56, 0.62], r: [0.034, 0.14, 0.1], rot: [-0.12, 0.12, 0.08], blend: 0.05, fur: 0.042, color: DEEP, flow: [0, -1, 0] },
    { bone: 'earR', a: [-0.235, 1.69, 0.58], r: [0.036, 0.1, 0.135], rot: [0.2, -0.12, -0.3], blend: 0.035, fur: 0.03, color: DEEP, flow: [-0.1, -1, 0.1] },
    { bone: 'earR', a: [-0.27, 1.56, 0.62], r: [0.034, 0.14, 0.1], rot: [-0.12, -0.12, -0.08], blend: 0.05, fur: 0.042, color: DEEP, flow: [0, -1, 0] },
    // Tail: thick at the base, carried level with a hanging plume
    { bone: 'tail1', a: [0, 1.1, -0.74], b: [0, 1.16, -0.98], r: [0.08, 0.062], blend: 0.07, fur: 0.1, under: 2, color: GOLD, flow: [0, -0.6, -0.8] },
    { bone: 'tail2', a: [0, 1.165, -1.0], b: [0, 1.285, -1.19], r: [0.06, 0.05], blend: 0.04, fur: 0.15, under: 2.4, color: LIGHT, flow: [0, -0.7, -0.7] },
    { bone: 'tail3', a: [0, 1.3, -1.21], b: [0, 1.45, -1.33], r: [0.048, 0.03], blend: 0.04, fur: 0.16, under: 2, color: CREAM, flow: [0, -0.35, -0.95] },
  ],
  spots: [
    // Short fur and dark skin around the eyes, nose and lips
    { at: [0.118, 1.69, 0.85], radius: 0.1, fur: 0.35, mirror: true },
    { at: [0, 1.61, 1.17], radius: 0.08, fur: 0.4 },
    { at: [0, 1.45, 1.0], radius: 0.12, fur: 0.15 },
    // Paler brows and muzzle, darker back
    { at: [0.085, 1.79, 0.82], radius: 0.07, color: LIGHT, amount: 0.7, mirror: true },
    { at: [0, 1.3, -0.15], radius: 0.6, color: DEEP, amount: 0.35 },
    { at: [0, 1.86, 0.5], radius: 0.22, color: GOLD, amount: 0.5 },
    // Feathering: chest, belly, backs of the legs, breeches
    { at: [0, 0.85, 0.78], radius: 0.34, color: CREAM, amount: 0.7 },
    { at: [0, 0.62, 0.05], radius: 0.34, color: CREAM, amount: 0.8 },
    { at: [0.185, 0.5, 0.28], radius: 0.16, fur: 3, color: CREAM, amount: 0.9, mirror: true },
    { at: [0.185, 0.66, 0.24], radius: 0.16, fur: 1.9, color: CREAM, amount: 0.8, mirror: true },
    { at: [0.17, 0.74, -0.78], radius: 0.22, fur: 2, color: CREAM, amount: 0.9, mirror: true },
    { at: [0.185, 0.5, -0.74], radius: 0.13, fur: 1.9, color: CREAM, amount: 0.7, mirror: true },
  ],
  knots: [
    { at: [0, 0.9, 0.79], radius: 0.18 },
    { at: [0.29, 0.98, 0.25], radius: 0.19 },
    { at: [0.3, 0.8, -0.55], radius: 0.18 },
    { at: [-0.29, 0.9, 0.1], radius: 0.19 },
    { at: [-0.29, 0.98, -0.42], radius: 0.18 },
    { at: [0, 1.25, -0.2], radius: 0.18 },
    { at: [0.3, 1.55, 0.62], radius: 0.13 },
    { at: [0, 1.17, -1.06], radius: 0.17 },
  ],
};
