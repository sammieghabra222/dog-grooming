import { dog } from './anatomy.ts';
import type { Plan } from './anatomy.ts';
import type { Spot } from './types.ts';

// Each dog below was shaped by comparing it with photos of adults of the breed.

export const beagle = dog({
  id: 'beagle', name: 'Beagle', pet: 'Scout', height: 14, weight: 24, mess: ['patch of loose fur', 'patches of loose fur'],
  coat: { lie: 1.1, curl: 0, shine: 1, fine: 1.2 },
  legs: 0.5, depth: 0.54, width: 0.245, front: 0.68, back: -0.72, bone: 1.05,
  head: { at: [0, 1.38, 0.62], size: 1, skull: [0.98, 1.05, 1], muzzle: 0.2, thick: 0.95, lips: 1.1, eye: 0.058, eyeX: 0.108 },
  ears: { kind: 'drop', at: [0.215, 0.05, -0.02], length: 0.47, width: 0.15 },
  tail: { at: [0.1, 0.06], path: [[0, 0.16, -0.12], [0, 0.2, -0.06], [0, 0.2, 0.02]], thick: 0.06 },
  fur: { body: 0.034, chest: 0.04, neck: 0.036, head: 0.018, muzzle: 0.01, leg: 0.024, foot: 0.016, ear: 0.018, tail: [0.035, 0.035, 0.035] },
  color: { body: '#efe8dc', chest: '#f4eee4', neck: '#efe8dc', head: '#b9743a', muzzle: '#f2ece2', leg: '#f4eee4', foot: '#f4eee4', ear: '#a9652f', tail: ['#33261f', '#33261f', '#f4eee4'], lid: '#a9652f', iris: '#5a2f14' },
  spots: o => [
    { at: [0, o.top + 0.02, -0.12], radius: [0.42, 0.36, 0.5], edge: 0.16, color: '#33261f' },
    { at: [0, o.top, 0.42], radius: [0.34, 0.3, 0.2], edge: 0.3, color: '#b06e38' },
    { at: [0, o.top - 0.12, -0.66], radius: [0.42, 0.34, 0.24], edge: 0.3, color: '#b06e38' },
    { at: [0, o.head[1] - 0.16, o.head[2] - 0.22], radius: [0.3, 0.2, 0.2], edge: 0.4, color: '#b9743a' },
    { at: o.on(0, 0.14, 0.24), radius: [0.03, 0.24, 0.2], edge: 0.5, color: '#f4eee4' },
  ],
});

export const corgi = dog({
  id: 'corgi', name: 'Pembroke Welsh Corgi', pet: 'Waffles', height: 11, weight: 28,
  coat: { lie: 0.95, curl: 0, shine: 0.8, fine: 1.05 },
  legs: 0.27, depth: 0.52, width: 0.27, tuck: 0, front: 0.74, back: -0.84, bone: 1.1, stance: 0.18,
  head: { at: [0, 1.13, 0.76], size: 1.02, skull: [1.05, 0.95, 1], muzzle: 0.19, thick: 0.84, lips: 0.85, cheeks: 1.15, eye: 0.055, eyeX: 0.118 },
  ears: { kind: 'prick', at: [0.165, 0.1, -0.05], length: 0.31, width: 0.12, tilt: 0.3, inner: '#e9b9a3' },
  tail: { at: [0.14, 0.05], path: [[0, 0.01, -0.05], [0, 0.01, -0.03], [0, 0.01, -0.02]], thick: 0.08 },
  fur: { body: 0.085, under: 1.4, rump: 0.13, chest: 0.13, neck: 0.12, head: 0.03, muzzle: 0.01, leg: 0.045, foot: 0.02, ear: 0.022, tail: [0.11, 0.11, 0.11] },
  color: { body: '#cf8440', chest: '#f6efe4', neck: '#d08a48', head: '#cc813c', muzzle: '#f6efe4', leg: '#f4ece0', foot: '#f6efe4', ear: '#c27835', tail: ['#d89a5c', '#d89a5c', '#e0aa70'], lid: '#c27835', iris: '#4a2612' },
  spots: o => [
    { at: [0, 0.2, 0], radius: [0.4, 0.22, 0.9], edge: 0.4, color: '#f4ece0' },
    { at: [0.16, 0.5, -0.9], radius: [0.16, 0.22, 0.16], color: '#f0dcc0', amount: 0.8, mirror: true },
    { at: [0, o.top - 0.16, o.front], radius: [0.3, 0.42, 0.24], edge: 0.35, color: '#f6efe4' },
    { at: o.on(0, 0.13, 0.22), radius: [0.032, 0.22, 0.2], edge: 0.5, color: '#f6efe4' },
    { at: o.on(0.12, -0.16, 0.2), radius: [0.12, 0.1, 0.16], edge: 0.5, color: '#f6efe4', mirror: true },
  ],
});

export const husky = dog({
  id: 'husky', name: 'Siberian Husky', pet: 'Juno', height: 22, weight: 50,
  coat: { lie: 0.85, curl: 0, shine: 0.7, fine: 1, grizzle: 0.3 },
  legs: 0.6, depth: 0.56, width: 0.26, front: 0.7, back: -0.76, bone: 1,
  head: { at: [0, 1.57, 0.66], size: 1, skull: [1, 0.97, 1], muzzle: 0.22, thick: 0.86, lips: 0.85, cheeks: 1.05, eye: 0.053, eyeX: 0.114, eyeY: 0.012 },
  ears: { kind: 'prick', at: [0.13, 0.12, -0.05], length: 0.24, width: 0.095, tilt: 0.16, inner: '#e6d8d2' },
  tail: { at: [0.1, 0.07], path: [[0, 0.17, -0.18], [0, 0.22, -0.06], [0, 0.17, 0.14]], thick: 0.075 },
  fur: { body: 0.1, under: 1.3, chest: 0.14, neck: 0.15, head: 0.032, muzzle: 0.012, leg: 0.045, foot: 0.022, ear: 0.03, tail: [0.13, 0.17, 0.17] },
  color: { body: '#4b4d55', chest: '#eeeef0', neck: '#55575f', head: '#3f4047', muzzle: '#f0f0f1', leg: '#eeeeef', foot: '#f2f2f2', ear: '#36373d', tail: ['#4b4d55', '#55575f', '#e4e4e7'], lid: '#2c2c31', iris: '#7fc4ee' },
  spots: o => [
    { at: [0, o.belly - 0.02, 0], radius: [0.5, 0.34, 0.95], edge: 0.35, color: '#eeeef0' },
    { at: [0.24, 0.72, o.back + 0.14], radius: [0.16, 0.3, 0.2], edge: 0.5, color: '#dcdce0', mirror: true },
    { at: [0, o.top - 0.16, o.front + 0.02], radius: [0.27, 0.45, 0.3], edge: 0.35, color: '#eeeef0' },
    { at: o.on(0, -0.2, 0.1), radius: [0.32, 0.17, 0.34], edge: 0.35, color: '#f0f0f1' },
    { at: o.on(0.105, -0.03, 0.24), radius: [0.1, 0.085, 0.16], edge: 0.35, color: '#f0f0f1', mirror: true },
    { at: o.on(0.075, 0.095, 0.24), radius: [0.045, 0.04, 0.1], edge: 0.5, color: '#f0f0f1', mirror: true },
    { at: o.on(0, 0.1, 0.25), radius: [0.016, 0.16, 0.14], edge: 0.6, color: '#d8d8dc' },
  ],
});

export const poodle = dog({
  id: 'poodle', name: 'Standard Poodle', pet: 'Coco', height: 22, weight: 55,
  coat: { lie: 0.15, curl: 1, shine: 0.35, fine: 0.95 },
  legs: 0.7, depth: 0.48, width: 0.2, tuck: 0.09, front: 0.58, back: -0.62, bone: 0.85, stance: 0.16, neck: 0.82,
  head: { at: [0, 1.66, 0.56], size: 0.95, skull: [0.85, 0.95, 1], muzzle: 0.29, thick: 0.7, lips: 0.75, cheeks: 0.85, brow: 0.8, eye: 0.055, eyeX: 0.122 },
  ears: { kind: 'drop', at: [0.2, 0.0, -0.05], length: 0.38, width: 0.11 },
  tail: { at: [0.08, 0.05], path: [[0, 0.17, -0.07], [0, 0.14, -0.05], [0, 0.05, -0.02]], thick: 0.05, pom: 0.075 },
  fur: { body: 0.075, chest: 0.09, neck: 0.1, head: 0.15, muzzle: 0.008, leg: 0.1, foot: 0.014, ear: 0.13, tail: [0.02, 0.06, 0.19] },
  color: { body: '#7a4c34', chest: '#7e5038', neck: '#7a4c34', head: '#80523a', muzzle: '#8a5f48', leg: '#7c4e36', foot: '#80563f', ear: '#6c412b', tail: ['#7a4c34', '#7a4c34', '#80523a'], lid: '#7a4f38', iris: '#6b3a18' },
  flow: { head: [0, 1, 0], body: [0, -0.3, -0.9] },
  spots: o => [
    { at: o.on(0, 0.2, -0.02), radius: 0.32, length: 0.27 },
    { at: o.on(0, -0.1, 0.36), radius: [0.17, 0.16, 0.26], edge: 0.35, length: 0.008 },
    { at: o.on(0.1, -0.04, 0.2), radius: [0.12, 0.09, 0.14], edge: 0.5, length: 0.012, mirror: true },
  ],
});

export const yorkie = dog({
  id: 'yorkie', name: 'Yorkshire Terrier', pet: 'Pixie', height: 8, weight: 7,
  coat: { lie: 1.15, curl: 0, shine: 2.6, fine: 1.1 },
  legs: 0.31, depth: 0.46, width: 0.22, tuck: 0, front: 0.5, back: -0.5, bone: 0.85, stance: 0.155, paw: 0.85,
  head: { at: [0, 1.07, 0.48], size: 1.02, skull: [0.95, 1, 0.95], muzzle: 0.09, thick: 0.72, lips: 0.8, eye: 0.06, eyeX: 0.105 },
  ears: { kind: 'prick', at: [0.15, 0.1, -0.04], length: 0.25, width: 0.085, tilt: 0.4, inner: '#e0a98c' },
  tail: { at: [0.08, 0.05], path: [[0, 0.15, -0.09], [0, 0.13, -0.05], [0, 0.08, -0.03]], thick: 0.05 },
  fur: { body: 0.4, rump: 0.4, chest: 0.4, neck: 0.32, head: 0.07, muzzle: 0.085, leg: 0.12, foot: 0.035, ear: 0.03, tail: [0.16, 0.24, 0.26] },
  color: { body: '#5c626d', chest: '#c58c50', neck: '#b98047', head: '#cb9356', muzzle: '#b97b40', leg: '#c48d52', foot: '#c99660', ear: '#a96d36', tail: ['#4d525c', '#4d525c', '#454a54'], lid: '#a8703c', iris: '#3d2011' },
  flow: { body: [0, -1, -0.12], neck: [0, -1, -0.1], head: [0, -1, -0.15] },
  spots: o => [
    // Long silky falls from the parting, cheeks and beard
    { at: o.on(0.2, -0.05, 0.02), radius: [0.17, 0.26, 0.24], length: 0.34, flow: [0.25, -1, 0], color: '#d39c60', mirror: true },
    { at: [0, 0.6, o.front], radius: [0.34, 0.55, 0.3], edge: 0.4, color: '#cb9356' },
    { at: o.on(0, -0.2, 0.34), radius: [0.16, 0.1, 0.16], length: 0.2, flow: [0, -1, 0.15] },
    { at: o.on(0.06, -0.12, 0.34), radius: [0.1, 0.07, 0.14], length: 0.16, flow: [0.5, -1, 0], mirror: true },
    { at: o.on(0, 0.2, 0.06), radius: [0.13, 0.1, 0.16], length: 0.09, flow: [0, 0.9, -0.5], color: '#d6a266' },
    { at: o.on(0, 0.0, 0.3), radius: [0.06, 0.1, 0.14], length: 0.02 },
  ],
  bow: '#e8425f',
});

export const pomeranian = dog({
  id: 'pomeranian', name: 'Pomeranian', pet: 'Mango', height: 8, weight: 6, coveredBack: true,
  coat: { lie: 0.3, curl: 0.12, shine: 0.6, fine: 1.1 },
  legs: 0.36, depth: 0.48, width: 0.28, tuck: 0, front: 0.42, back: -0.4, bone: 0.72, stance: 0.15, paw: 0.8,
  head: { at: [0, 1.06, 0.42], size: 1, skull: [1, 1, 0.95], muzzle: 0.085, thick: 0.66, lips: 0.8, cheeks: 1.05, eye: 0.058, eyeX: 0.108, nose: 0.85 },
  ears: { kind: 'prick', at: [0.13, 0.12, -0.05], length: 0.19, width: 0.075, tilt: 0.3, inner: '#eab48c' },
  tail: { at: [0.06, 0.08], path: [[0, 0.16, -0.05], [0, 0.13, 0.12], [0, 0.02, 0.16]], thick: 0.06 },
  fur: { body: 0.3, chest: 0.38, neck: 0.38, head: 0.09, muzzle: 0.012, leg: 0.05, foot: 0.02, ear: 0.035, tail: [0.34, 0.4, 0.4] },
  color: { body: '#d98a42', chest: '#eebf86', neck: '#de9148', head: '#dc8f47', muzzle: '#e9b67c', leg: '#e2a264', foot: '#ecc08c', ear: '#c97a34', tail: ['#e0a05c', '#eec390', '#f2d0a2'], lid: '#c98140', iris: '#3a1d10' },
  flow: { body: [0, -0.25, -1], neck: [0, -0.2, -0.6] },
  spots: o => [
    { at: o.on(0.2, -0.1, -0.02), radius: [0.17, 0.28, 0.22], length: 0.3, mirror: true },
    { at: o.on(0, -0.08, 0.3), radius: [0.13, 0.11, 0.16], length: 0.014 },
    { at: o.on(0.09, 0.0, 0.24), radius: [0.1, 0.09, 0.1], length: 0.03, mirror: true },
    { at: [0, 0.4, 0.1], radius: [0.3, 0.16, 0.5], color: '#f0cb9a', amount: 0.8 },
  ],
});

export const schnauzer = dog({
  id: 'schnauzer', name: 'Miniature Schnauzer', pet: 'Otto', height: 13, weight: 16,
  coat: { lie: 0.75, curl: 0.35, shine: 0.4, fine: 1.1, grizzle: 0.7 },
  legs: 0.52, depth: 0.5, width: 0.22, front: 0.58, back: -0.6, bone: 0.95, stance: 0.165, neck: 0.85,
  head: { at: [0, 1.42, 0.58], size: 1, skull: [0.88, 0.88, 1.02], muzzle: 0.22, thick: 0.86, lips: 0.95, cheeks: 0.9, eye: 0.053, eyeX: 0.115 },
  ears: { kind: 'fold', at: [0.14, 0.1, -0.04], length: 0.25, width: 0.105, tilt: 0.3 },
  tail: { at: [0.07, 0.05], path: [[0, 0.16, -0.05], [0, 0.12, -0.02], [0, 0.08, 0]], thick: 0.055 },
  fur: { body: 0.035, chest: 0.05, neck: 0.04, head: 0.022, muzzle: 0.03, leg: 0.125, foot: 0.05, ear: 0.016, tail: [0.035, 0.035, 0.035] },
  color: { body: '#5d5d62', chest: '#8f8f92', neck: '#5d5d62', head: '#57575c', muzzle: '#d9d8d4', leg: '#c9c8c5', foot: '#dddcd8', ear: '#45454a', tail: ['#4f4f54', '#4f4f54', '#4f4f54'], lid: '#4a4a4f', iris: '#3a2214' },
  spots: o => [
    { at: [0, o.belly, 0], radius: [0.4, 0.14, 0.6], edge: 0.6, color: '#bdbcb9', length: 0.1, flow: [0, -1, 0] },
    { at: o.on(0.105, -0.05, 0.2), radius: [0.09, 0.05, 0.12], edge: 0.6, color: '#c9c8c5', mirror: true },
    // Beard and moustache
    { at: o.on(0, -0.24, 0.36), radius: [0.17, 0.12, 0.24], edge: 0.4, length: 0.26, color: '#e8e7e3', flow: [0, -1, 0.1] },
    { at: o.on(0.09, -0.15, 0.36), radius: [0.08, 0.1, 0.22], edge: 0.5, length: 0.22, color: '#e8e7e3', flow: [0.45, -1, 0.1], mirror: true },
    // Eyebrows
    { at: o.on(0.095, 0.08, 0.23), radius: [0.075, 0.045, 0.1], edge: 0.4, length: 0.2, color: '#e8e7e3', flow: [0.5, -0.35, 1], mirror: true },
  ],
});

export const bichon = dog({
  id: 'bichon', name: 'Bichon Frise', pet: 'Mochi', height: 10.5, weight: 15,
  coat: { lie: 0.06, curl: 0.85, shine: 0.3, fine: 1 },
  legs: 0.42, depth: 0.46, width: 0.24, tuck: 0, front: 0.5, back: -0.5, bone: 0.95, stance: 0.17, paw: 0.85,
  head: { at: [0, 1.15, 0.47], size: 1.05, skull: [1, 1, 1], muzzle: 0.09, thick: 0.76, lips: 0.9, eye: 0.062, eyeX: 0.108, nose: 1.05 },
  ears: { kind: 'drop', at: [0.2, 0.02, -0.04], length: 0.28, width: 0.1 },
  tail: { at: [0.06, 0.06], path: [[0, 0.18, -0.06], [0, 0.14, 0.08], [0, 0.03, 0.14]], thick: 0.055 },
  fur: { body: 0.13, chest: 0.14, neck: 0.17, head: 0.24, muzzle: 0.035, leg: 0.13, foot: 0.06, ear: 0.22, tail: [0.16, 0.28, 0.3] },
  color: { body: '#f6f3ee', chest: '#f8f5f0', neck: '#f6f3ee', head: '#f9f6f1', muzzle: '#f9f6f1', leg: '#f6f3ee', foot: '#f7f4ef', ear: '#f5f0e8', tail: ['#f6f3ee', '#f8f5f0', '#f9f6f1'], lid: '#d9d0c4', iris: '#2c1810' },
  flow: { head: [0, 1, -0.2], neck: [0, -0.3, 0], body: [0, -0.3, -0.5] },
  spots: o => [
    { at: o.on(0, -0.07, 0.34), radius: [0.13, 0.13, 0.2], length: 0.03 },
    { at: o.on(0.1, 0.0, 0.26), radius: [0.1, 0.085, 0.13], length: 0.025, mirror: true },
    { at: o.on(0, -0.24, 0.3), radius: [0.17, 0.09, 0.16], length: 0.17 },
  ],
});

export const xolo = dog({
  id: 'xolo', name: 'Xoloitzcuintli', pet: 'Luna', height: 20, weight: 40,
  coat: { lie: 1, curl: 0, shine: 1, fine: 1 }, knots: false,
  legs: 0.66, depth: 0.45, width: 0.19, tuck: 0.1, front: 0.56, back: -0.62, bone: 0.82, stance: 0.15, neck: 0.72,
  head: { at: [0, 1.55, 0.6], size: 0.95, skull: [0.88, 0.88, 1.02], muzzle: 0.25, thick: 0.74, lips: 0.75, cheeks: 0.78, brow: 0.85, eye: 0.053, eyeX: 0.112 },
  ears: { kind: 'prick', at: [0.13, 0.09, -0.06], length: 0.43, width: 0.1, tilt: 0.32, inner: '#a97f7c' },
  tail: { at: [0.1, 0.05], path: [[0, -0.02, -0.17], [0, 0.03, -0.18], [0, 0.11, -0.15]], thick: 0.045 },
  fur: { body: 0.002, chest: 0.002, neck: 0.002, head: 0.002, muzzle: 0.002, leg: 0.002, foot: 0.002, ear: 0.002, tail: [0.002, 0.002, 0.012] },
  color: { body: '#6a5d63', chest: '#796a6e', neck: '#6a5d63', head: '#675a60', muzzle: '#5d5157', leg: '#6a5d63', foot: '#796a6e', ear: '#5f5358', tail: ['#62565b', '#5f5358', '#4a3f43'], lid: '#564a50', iris: '#9a5d22' },
  spots: o => [
    { at: [0, o.belly + 0.02, 0.05], radius: [0.3, 0.2, 0.55], color: '#a58c8b', amount: 0.55 },
    { at: [0, o.top - 0.25, o.front], radius: [0.14, 0.22, 0.16], color: '#b49c99', amount: 0.6 },
    // A little mohawk
    { at: o.on(0, 0.19, 0.0), radius: [0.045, 0.1, 0.17], edge: 0.6, length: 0.1, color: '#2e2528', flow: [0, 1, -0.4] },
  ],
});

export const collie = dog({
  id: 'collie', name: 'Border Collie', pet: 'Pepper', height: 20.5, weight: 42,
  coat: { lie: 1, curl: 0.05, shine: 0.55, fine: 1 },
  legs: 0.6, depth: 0.5, width: 0.235, front: 0.68, back: -0.76, bone: 0.95,
  head: { at: [0, 1.5, 0.64], size: 0.98, skull: [0.95, 0.95, 1], muzzle: 0.23, thick: 0.78, lips: 0.8, cheeks: 0.95, eye: 0.054, eyeX: 0.112 },
  ears: { kind: 'fold', at: [0.15, 0.1, -0.05], length: 0.27, width: 0.1, tilt: 0.42 },
  tail: { at: [0.13, 0.06], path: [[0, -0.12, -0.19], [0, -0.13, -0.16], [0, 0.03, -0.2]], thick: 0.065 },
  fur: { body: 0.11, under: 1.5, rump: 0.13, chest: 0.2, neck: 0.18, head: 0.028, muzzle: 0.01, leg: 0.05, foot: 0.024, ear: 0.05, tail: [0.15, 0.2, 0.2] },
  color: { body: '#26252a', chest: '#f5f3f0', neck: '#f3f1ee', head: '#232227', muzzle: '#f5f3f0', leg: '#f3f1ee', foot: '#f5f3f0', ear: '#1f1e23', tail: ['#26252a', '#2a292e', '#f3f1ee'], lid: '#201f24', iris: '#6b3a17' },
  spots: o => [
    { at: [0.17, 0.62, o.back + 0.16], radius: [0.2, 0.3, 0.3], edge: 0.4, color: '#26252a', mirror: true },
    { at: [0.185, 0.56, o.back + 0.02], radius: 0.16, fur: 2.4, mirror: true },
    { at: [0.17, 0.5, o.frontZ - 0.12], radius: 0.14, fur: 2.2, mirror: true },
    { at: [0, o.top - 0.14, o.front], radius: [0.26, 0.5, 0.26], edge: 0.3, color: '#f5f3f0' },
    { at: o.on(0, 0.08, 0.26), radius: [0.045, 0.26, 0.22], edge: 0.35, color: '#f5f3f0' },
    { at: o.on(0, -0.26, 0.02), radius: [0.26, 0.11, 0.24], edge: 0.4, color: '#f5f3f0' },
  ],
});

// Loose dark patches scattered over a pale coat. The same seed always gives the same dog.
const merle = (o: { top: number; front: number; back: number; width: number }): Spot[] => {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 34 }, (_, i) => {
    const side = i % 2 ? 1 : -1, r = 0.05 + rnd() * 0.075, x = side * (0.06 + rnd() * o.width);
    return { at: [x, o.top + 0.03 - Math.abs(x) * 0.5 - rnd() * 0.26, o.back + 0.06 + rnd() * (o.front - o.back - 0.34)], radius: [r * 1.4, r, r * (1 + rnd() * 0.8)], edge: 0.35, color: rnd() < 0.7 ? '#2a2c33' : '#565c68' } as Spot;
  });
};

export const aussie = dog({
  id: 'aussie', name: 'Australian Shepherd', pet: 'Bandit', height: 21, weight: 55,
  coat: { lie: 0.95, curl: 0.1, shine: 0.9, fine: 1, grizzle: 0.25 },
  legs: 0.57, depth: 0.53, width: 0.25, front: 0.68, back: -0.74, bone: 1.02,
  head: { at: [0, 1.49, 0.64], size: 1, skull: [1, 1, 1], muzzle: 0.21, thick: 0.84, lips: 0.85, eye: 0.054, eyeX: 0.112 },
  ears: { kind: 'drop', at: [0.2, 0.09, -0.02], length: 0.25, width: 0.115 },
  tail: { at: [0.12, 0.06], path: [[0, 0.0, -0.05], [0, -0.01, -0.03], [0, -0.01, -0.02]], thick: 0.075 },
  fur: { body: 0.12, under: 1.5, rump: 0.17, chest: 0.21, neck: 0.19, head: 0.032, muzzle: 0.012, leg: 0.05, foot: 0.024, ear: 0.05, tail: [0.15, 0.15, 0.15] },
  color: { body: '#9aa0ab', chest: '#f5f2ee', neck: '#f2efeb', head: '#3a3c44', muzzle: '#f5f2ee', leg: '#b4713a', foot: '#f5f2ee', ear: '#2b2c33', tail: ['#4a4e58', '#4a4e58', '#4a4e58'], lid: '#2b2b31', iris: '#6fb7e6' },
  spots: o => [
    ...merle(o),
    { at: [0, o.top - 0.16, o.front + 0.02], radius: [0.27, 0.46, 0.27], edge: 0.35, color: '#f5f2ee' },
    { at: [0.19, 0.5, o.back + 0.02], radius: 0.17, fur: 2.2, color: '#b4713a', mirror: true },
    { at: [0.17, 0.48, o.frontZ - 0.12], radius: 0.14, fur: 2, mirror: true },
    { at: [0.17, 0.16, o.frontZ], radius: [0.2, 0.2, 0.3], edge: 0.35, color: '#f5f2ee', mirror: true },
    // Copper cheeks and eyebrows around a white blaze
    { at: o.on(0.17, -0.11, 0.14), radius: [0.13, 0.13, 0.17], edge: 0.5, color: '#b66f35', mirror: true },
    { at: o.on(0.08, 0.1, 0.24), radius: [0.045, 0.036, 0.1], edge: 0.5, color: '#b66f35', mirror: true },
    { at: o.on(0, 0.08, 0.26), radius: [0.036, 0.25, 0.22], edge: 0.4, color: '#f5f2ee' },
    { at: o.on(0, -0.28, 0.04), radius: [0.24, 0.1, 0.24], edge: 0.4, color: '#f5f2ee' },
  ],
});

const RUST = '#b5622a';
export const doberman = dog({
  id: 'doberman', name: 'Doberman', pet: 'Duke', height: 27, weight: 85, mess: ['patch of loose fur', 'patches of loose fur'],
  coat: { lie: 1.15, curl: 0, shine: 1.1, fine: 1.3 },
  legs: 0.74, depth: 0.5, width: 0.215, tuck: 0.11, front: 0.66, back: -0.66, bone: 0.95, stance: 0.165, neck: 0.84,
  head: { at: [0, 1.72, 0.66], size: 0.95, skull: [0.86, 0.88, 1.04], muzzle: 0.3, thick: 0.78, lips: 0.85, cheeks: 0.82, brow: 0.9, eye: 0.05, eyeX: 0.118 },
  ears: { kind: 'prick', at: [0.12, 0.11, -0.06], length: 0.36, width: 0.075, tilt: 0.14, inner: '#5a4038' },
  tail: { at: [0.08, 0.05], path: [[0, 0.1, -0.13], [0, 0.09, -0.11], [0, 0.07, -0.08]], thick: 0.048 },
  fur: { body: 0.018, chest: 0.018, neck: 0.018, head: 0.012, muzzle: 0.008, leg: 0.014, foot: 0.012, ear: 0.01, tail: [0.016, 0.016, 0.016] },
  color: { body: '#232126', chest: '#232126', neck: '#232126', head: '#232126', muzzle: '#232126', leg: '#232126', foot: RUST, ear: '#1d1b20', tail: ['#232126', '#232126', '#232126'], lid: '#1d1b20', iris: '#5d3010' },
  spots: o => [
    { at: [o.footX, 0.2, o.frontZ + 0.04], radius: [0.15, 0.27, 0.22], edge: 0.25, color: RUST, mirror: true },
    { at: [o.footX, 0.2, o.backZ + 0.02], radius: [0.15, 0.25, 0.24], edge: 0.25, color: RUST, mirror: true },
    { at: [0.1, o.belly + 0.17, o.front - 0.03], radius: [0.085, 0.075, 0.14], edge: 0.3, color: RUST, mirror: true },
    { at: o.on(0.09, -0.15, 0.36), radius: [0.075, 0.085, 0.24], edge: 0.35, color: RUST, mirror: true },
    { at: o.on(0, -0.25, 0.2), radius: [0.1, 0.08, 0.24], edge: 0.4, color: RUST },
    { at: o.on(0.08, 0.095, 0.24), radius: [0.03, 0.026, 0.08], edge: 0.4, color: RUST, mirror: true },
  ],
});

export const rottweiler = dog({
  id: 'rottweiler', name: 'Rottweiler', pet: 'Bear', height: 25, weight: 110, mess: ['patch of loose fur', 'patches of loose fur'],
  coat: { lie: 1.1, curl: 0, shine: 0.9, fine: 1.15 },
  legs: 0.54, depth: 0.6, width: 0.3, tuck: 0.02, front: 0.72, back: -0.74, bone: 1.22, paw: 1.08, neck: 1.12,
  head: { at: [0, 1.5, 0.68], size: 1.1, skull: [1.1, 1, 1], muzzle: 0.17, thick: 1.02, lips: 1.15, cheeks: 1.16, brow: 1.1, eye: 0.049, eyeX: 0.108 },
  ears: { kind: 'drop', at: [0.215, 0.1, -0.02], length: 0.23, width: 0.11 },
  tail: { at: [0.09, 0.06], path: [[0, 0.07, -0.15], [0, 0.06, -0.14], [0, 0.07, -0.1]], thick: 0.065 },
  fur: { body: 0.036, chest: 0.04, neck: 0.04, head: 0.02, muzzle: 0.01, leg: 0.026, foot: 0.018, ear: 0.016, tail: [0.035, 0.04, 0.035] },
  color: { body: '#211f22', chest: '#211f22', neck: '#211f22', head: '#211f22', muzzle: '#242125', leg: '#211f22', foot: '#a9602c', ear: '#1b191c', tail: ['#211f22', '#211f22', '#211f22'], lid: '#1b191c', iris: '#4f2a12' },
  spots: o => [
    { at: [o.footX, 0.16, o.frontZ + 0.04], radius: [0.2, 0.24, 0.26], edge: 0.25, color: '#a9602c', mirror: true },
    { at: [o.footX, 0.16, o.backZ + 0.02], radius: [0.2, 0.22, 0.26], edge: 0.25, color: '#a9602c', mirror: true },
    { at: [0.13, o.belly + 0.2, o.front - 0.03], radius: [0.11, 0.085, 0.16], edge: 0.3, color: '#a9602c', mirror: true },
    { at: o.on(0.13, -0.16, 0.26), radius: [0.11, 0.095, 0.2], edge: 0.35, color: '#a9602c', mirror: true },
    { at: o.on(0, -0.3, 0.14), radius: [0.13, 0.08, 0.24], edge: 0.4, color: '#a9602c' },
    { at: o.on(0.085, 0.1, 0.24), radius: [0.036, 0.03, 0.08], edge: 0.4, color: '#b56a33', mirror: true },
  ],
});

export const shiba = dog({
  id: 'shiba', name: 'Shiba Inu', pet: 'Kiko', height: 15, weight: 20, coveredBack: true,
  coat: { lie: 0.8, curl: 0, shine: 0.8, fine: 1.1 },
  legs: 0.53, depth: 0.52, width: 0.25, tuck: 0.05, front: 0.6, back: -0.64, bone: 1, stance: 0.17,
  head: { at: [0, 1.42, 0.58], size: 1.06, skull: [1.05, 0.98, 0.98], muzzle: 0.15, thick: 0.78, lips: 0.78, cheeks: 1.18, eye: 0.047, eyeX: 0.11, eyeY: 0.012 },
  ears: { kind: 'prick', at: [0.14, 0.12, -0.03], length: 0.2, width: 0.09, tilt: 0.24, inner: '#f0d3bb' },
  tail: { at: [0.06, 0.08], path: [[0, 0.2, -0.05], [0, 0.11, 0.17], [0, -0.1, 0.13]], thick: 0.085 },
  fur: { body: 0.075, under: 1.2, rump: 0.09, chest: 0.11, neck: 0.12, head: 0.034, muzzle: 0.012, leg: 0.036, foot: 0.02, ear: 0.026, tail: [0.12, 0.15, 0.15] },
  color: { body: '#cf7d3c', chest: '#f6ead9', neck: '#cf7d3c', head: '#cd7a39', muzzle: '#f4e6d3', leg: '#eccfa9', foot: '#f6ead9', ear: '#c06d30', tail: ['#cf7d3c', '#dc9a5c', '#f2ddc2'], lid: '#a85e2a', iris: '#2f190d' },
  spots: o => [
    { at: [0, o.belly, 0], radius: [0.34, 0.24, 0.8], edge: 0.4, color: '#f6ead9' },
    { at: [0, o.top - 0.2, o.front + 0.02], radius: [0.2, 0.36, 0.22], edge: 0.35, color: '#f6ead9' },
    // Cream cheeks, brows and muzzle with a red bridge
    { at: o.on(0.16, -0.13, 0.12), radius: [0.15, 0.12, 0.2], edge: 0.45, color: '#f6ead9', mirror: true },
    { at: o.on(0, -0.24, 0.08), radius: [0.2, 0.1, 0.26], edge: 0.4, color: '#f6ead9' },
    { at: o.on(0.075, 0.085, 0.24), radius: [0.04, 0.03, 0.09], edge: 0.5, color: '#f6ead9', mirror: true },
    { at: o.on(0, -0.02, 0.32), radius: [0.05, 0.07, 0.16], edge: 0.6, color: '#cf8447' },
  ],
});

// Wiener dogs: the same long, low body in a smooth red coat and a silky black one.
const sausage: Pick<Plan, 'legs' | 'depth' | 'width' | 'tuck' | 'front' | 'back' | 'bone' | 'stance' | 'paw' | 'neck' | 'head' | 'ears' | 'tail'> = {
  legs: 0.2, depth: 0.45, width: 0.225, tuck: 0.04, front: 0.88, back: -1.1, bone: 1, stance: 0.155, paw: 0.95, neck: 0.86,
  head: { at: [0, 1.05, 0.94], size: 0.97, skull: [0.86, 0.88, 1.02], muzzle: 0.27, thick: 0.72, lips: 0.85, cheeks: 0.85, brow: 0.9, eye: 0.054, eyeX: 0.118 },
  ears: { kind: 'drop', at: [0.19, 0.05, -0.03], length: 0.42, width: 0.135 },
  tail: { at: [0.1, 0.06], path: [[0, 0.02, -0.18], [0, 0.04, -0.17], [0, 0.07, -0.14]], thick: 0.052 },
};
export const dachshund = dog({
  ...sausage, id: 'dachshund', name: 'Dachshund', pet: 'Frankie', height: 8.5, weight: 20, mess: ['patch of loose fur', 'patches of loose fur'],
  coat: { lie: 1.15, curl: 0, shine: 1.5, fine: 1.25 },
  fur: { body: 0.022, chest: 0.024, neck: 0.022, head: 0.014, muzzle: 0.009, leg: 0.018, foot: 0.014, ear: 0.014, tail: [0.02, 0.02, 0.02] },
  color: { body: '#a4532a', chest: '#b3622f', neck: '#a4532a', head: '#a4532a', muzzle: '#a85a2f', leg: '#b0602f', foot: '#b46634', ear: '#85401f', tail: ['#9c4d26', '#934722', '#85401f'], lid: '#85401f', iris: '#4a2410' },
  spots: o => [
    { at: [0, o.top, -0.1], radius: [0.3, 0.2, 1], color: '#8a4220', amount: 0.5 },
    { at: [0, o.belly, 0], radius: [0.3, 0.2, 0.9], color: '#c47c49', amount: 0.6 },
  ],
});
const TAN = '#b8692f';
export const longhair = dog({
  ...sausage, id: 'longhair', name: 'Long-haired Dachshund', pet: 'Olive', height: 8.5, weight: 20,
  coat: { lie: 1.1, curl: 0.08, shine: 1, fine: 1.05 },
  fur: { body: 0.06, under: 2.4, rump: 0.075, chest: 0.13, neck: 0.09, head: 0.018, muzzle: 0.009, leg: 0.045, foot: 0.022, ear: 0.13, tail: [0.11, 0.17, 0.18] },
  color: { body: '#272328', chest: '#272328', neck: '#272328', head: '#272328', muzzle: '#272328', leg: TAN, foot: TAN, ear: '#211d22', tail: ['#272328', '#2b272c', '#332d31'], lid: '#1d1a1e', iris: '#4f2a12' },
  spots: o => [
    { at: [0.11, o.belly + 0.16, o.front - 0.03], radius: [0.09, 0.08, 0.16], edge: 0.3, color: TAN, mirror: true },
    { at: o.on(0.09, -0.15, 0.36), radius: [0.08, 0.08, 0.24], edge: 0.35, color: TAN, mirror: true },
    { at: o.on(0, -0.25, 0.2), radius: [0.1, 0.08, 0.24], edge: 0.4, color: TAN },
    { at: o.on(0.08, 0.095, 0.24), radius: [0.032, 0.028, 0.08], edge: 0.4, color: TAN, mirror: true },
  ],
});

export const shepherd = dog({
  id: 'shepherd', name: 'German Shepherd', pet: 'Ranger', height: 24.5, weight: 75,
  coat: { lie: 1, curl: 0, shine: 0.7, fine: 1.05, grizzle: 0.35 },
  legs: 0.62, depth: 0.55, width: 0.25, front: 0.72, back: -0.82, bone: 1.05,
  head: { at: [0, 1.6, 0.7], size: 1, skull: [0.95, 0.94, 1.03], muzzle: 0.27, thick: 0.82, lips: 0.85, cheeks: 0.98, eye: 0.051, eyeX: 0.116 },
  ears: { kind: 'prick', at: [0.135, 0.11, -0.05], length: 0.33, width: 0.115, tilt: 0.18, inner: '#d9b08c' },
  tail: { at: [0.14, 0.06], path: [[0, -0.15, -0.14], [0, -0.17, -0.09], [0, -0.1, -0.13]], thick: 0.075 },
  fur: { body: 0.075, under: 1.3, rump: 0.095, chest: 0.11, neck: 0.12, head: 0.026, muzzle: 0.01, leg: 0.036, foot: 0.02, ear: 0.022, tail: [0.11, 0.15, 0.14] },
  color: { body: '#b87b42', chest: '#c48d55', neck: '#a97040', head: '#a8703c', muzzle: '#2c2624', leg: '#c08850', foot: '#c6925c', ear: '#3a2f2a', tail: ['#332b28', '#8a6038', '#2c2624'], lid: '#4a3426', iris: '#5a2f12' },
  spots: o => [
    { at: [0, o.top + 0.04, -0.12], radius: [0.44, 0.42, 0.74], edge: 0.2, color: '#2a2524' },
    { at: [0, o.top + 0.08, 0.5], radius: [0.24, 0.34, 0.24], edge: 0.5, color: '#2f2927' },
    { at: o.on(0, 0.12, 0.08), radius: [0.11, 0.14, 0.24], edge: 0.7, color: '#4b382b' },
    { at: o.on(0, -0.06, 0.34), radius: [0.16, 0.17, 0.24], edge: 0.4, color: '#2c2624' },
    { at: o.on(0.17, -0.14, 0.04), radius: [0.13, 0.13, 0.18], edge: 0.6, color: '#c08850', mirror: true },
    { at: [0.185, 0.58, o.back + 0.04], radius: 0.16, fur: 1.8, color: '#cf9f6c', mirror: true },
  ],
});
