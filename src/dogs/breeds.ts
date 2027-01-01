import { dog } from './anatomy.ts';

// Each dog below was shaped by comparing it with photos of adults of the breed.

export const beagle = dog({
  id: 'beagle', name: 'Beagle', pet: 'Scout', scale: 0.74, mess: ['patch of loose fur', 'patches of loose fur'],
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
  id: 'corgi', name: 'Pembroke Welsh Corgi', pet: 'Waffles', scale: 0.74,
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
  id: 'husky', name: 'Siberian Husky', pet: 'Juno', scale: 0.97,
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
  id: 'poodle', name: 'Standard Poodle', pet: 'Coco', scale: 1,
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
  id: 'yorkie', name: 'Yorkshire Terrier', pet: 'Pixie', scale: 0.6,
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
  id: 'pomeranian', name: 'Pomeranian', pet: 'Mango', scale: 0.58, coveredBack: true,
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
  id: 'schnauzer', name: 'Miniature Schnauzer', pet: 'Otto', scale: 0.66,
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
  id: 'bichon', name: 'Bichon Frise', pet: 'Mochi', scale: 0.62,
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
  id: 'xolo', name: 'Xoloitzcuintli', pet: 'Luna', scale: 0.84,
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
