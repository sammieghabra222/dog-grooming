import * as THREE from 'three';
import type { Step } from './game/rules.ts';
import { buildBrush } from './stage.ts';

const mat = (color: string, roughness = 0.4) => new THREE.MeshStandardMaterial({ color, roughness });
const ball = new THREE.SphereGeometry(1, 28, 20);

/** The tools in your hand. Each works along -Y and its handle runs along +X, like the brush. */
export function buildTools(): Record<Step, THREE.Group> {
  const make = (build: (add: (g: THREE.BufferGeometry, m: THREE.Material, at: [number, number, number], scale?: [number, number, number], rot?: [number, number, number]) => void) => void) => {
    const group = new THREE.Group();
    build((g, m, at, scale = [1, 1, 1], rot = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...at); o.scale.set(...scale); o.rotation.set(...rot); group.add(o); });
    return group;
  };
  const white = mat('#ffffff'), coral = mat('#ff7d6b'), purple = mat('#7a5cd6'), steel = mat('#cfd8df', 0.25), dark = mat('#3a2f45', 0.6), side: [number, number, number] = [0, 0, Math.PI / 2];
  return {
    brush: buildBrush(),
    wash: make(add => {
      add(ball, mat('#ffd25e', 0.95), [0, 0.07, 0], [0.19, 0.075, 0.13]);
      add(ball, mat('#ffe7a3', 0.95), [0, 0.115, 0], [0.15, 0.05, 0.1]);
      for (const [x, z, r] of [[-0.12, 0.06, 0.05], [-0.03, 0.1, 0.06], [0.09, 0.07, 0.045], [0.14, -0.04, 0.05], [-0.15, -0.05, 0.045]]) add(ball, white, [x, 0.03, z], [r, r * 0.8, r]);
    }),
    rinse: make(add => {
      add(new THREE.CylinderGeometry(0.07, 0.14, 0.09, 28), white, [0, 0.3, 0]);
      add(new THREE.CylinderGeometry(0.135, 0.135, 0.02, 28), steel, [0, 0.25, 0]);
      add(new THREE.CapsuleGeometry(0.038, 0.34, 8, 16), coral, [0.24, 0.4, 0], [1, 1, 1], [0, 0, 1.1]);
    }),
    dry: make(add => {
      add(new THREE.CylinderGeometry(0.1, 0.075, 0.26, 28), coral, [0, 0.38, 0]);
      add(new THREE.CylinderGeometry(0.06, 0.085, 0.09, 28), dark, [0, 0.22, 0]);
      add(ball, coral, [0, 0.52, 0], [0.115, 0.1, 0.115]);
      add(new THREE.CapsuleGeometry(0.045, 0.24, 8, 16), white, [0.19, 0.47, 0], [1, 1, 1], side);
    }),
    trim: make(add => {
      add(new THREE.CapsuleGeometry(0.062, 0.24, 8, 20), purple, [0.16, 0.09, 0], [1, 1, 0.9], side);
      add(new THREE.BoxGeometry(0.1, 0.05, 0.14), steel, [-0.06, 0.07, 0]);
      for (let i = -3; i < 4; i++) add(new THREE.BoxGeometry(0.06, 0.016, 0.01), steel, [-0.13, 0.055, i * 0.02]);
      add(new THREE.BoxGeometry(0.07, 0.02, 0.03), white, [0.16, 0.155, 0]);
    }),
    nails: make(add => {
      add(new THREE.TorusGeometry(0.05, 0.014, 10, 24), steel, [-0.03, 0.06, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
      for (const z of [1, -1]) add(new THREE.CapsuleGeometry(0.022, 0.2, 6, 14), coral, [0.15, 0.06, z * 0.045], [1, 1, 1], [0, z * -0.22, Math.PI / 2]);
    }),
    cream: make(add => {
      add(new THREE.CapsuleGeometry(0.075, 0.17, 8, 24), mat('#ffb03a', 0.45), [0.05, 0.24, 0], [1, 1, 0.75], [0, 0, 0.5]);
      add(new THREE.CylinderGeometry(0.045, 0.055, 0.07, 20), white, [-0.03, 0.1, 0], [1, 1, 1], [0, 0, 0.5]);
    }),
  };
}
