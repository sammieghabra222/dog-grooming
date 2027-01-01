import * as THREE from 'three';
import { BONES } from './dogs/types.ts';
import type { BoneName, Breed } from './dogs/types.ts';
import { Coat } from './coat.ts';
import type { Arrival } from './coat.ts';
import { furMaterial } from './furMaterial.ts';

const MAX_FUR = 0.4;
const ease = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

function skin(color: string, roughness = 0.5) { return new THREE.MeshStandardMaterial({ color, roughness }); }

/** Short things a dog does, and how many seconds each lasts. */
const LASTS = { bark: 0.62, snap: 0.55, shake: 1.2, munch: 1.6, lick: 0.9, yawn: 1.9, sneeze: 0.95, sniff: 1.5, scratch: 2.6, bow: 2, stretch: 2.6, tap: 1.5, howl: 2.6, paw: 2.2 };
export type Act = keyof typeof LASTS;
/** Movements that carry on for a while, and can be cut short. */
const LONG: Act[] = ['yawn', 'sniff', 'scratch', 'bow', 'stretch', 'tap', 'howl', 'paw'];

/** Front left, front right, back left, back right: what each leg hangs from, and its two joints. */
const LEGS = [['chest', 'armL', 'pawL'], ['chest', 'armR', 'pawR'], ['hips', 'thighL', 'hockL'], ['hips', 'thighR', 'hockR']] as const;
const at = (b: BoneName) => BONES.indexOf(b);

export class Dog {
  readonly group = new THREE.Group();
  readonly coat: Coat;
  /** Current on-screen shape in the dog's own space, refreshed by `pose`. */
  readonly shape: Float32Array;
  readonly triangles: number;
  /** How far the brush works from its centre. Deep coats spread out, so it covers more there. */
  readonly reach: number;
  /** Where the dog looks, in world space; null to look around idly. */
  look: THREE.Vector3 | null = null;
  /** 0 calm to 1 delighted. */
  joy = 0.25;
  /** Which way the dog leans into a brush: -1 to 1. */
  lean = 0;
  /** Sitting down, for as long as this is set. */
  sitting = false;
  /** A paw held up for the nail clipper, numbered as in `paws`, or -1. */
  give = -1;
  /** 0 to 1: a back leg thumps when a brush finds just the right spot. */
  thump = 0;

  private readonly bones = Object.fromEntries(BONES.map(b => [b, new THREE.Object3D()])) as Record<BoneName, THREE.Object3D>;
  private readonly matrices = BONES.map(() => new THREE.Matrix4());
  private readonly inverse: THREE.Matrix4[];
  private readonly headHome: THREE.Vector3;
  private readonly hipsHome: THREE.Vector3;
  private readonly geometry = new THREE.InstancedBufferGeometry();
  private readonly material: THREE.ShaderMaterial;
  private readonly rest: Float32Array;
  private readonly normal: Int8Array;
  private readonly fur: Float32Array;
  private readonly skinIndex: Uint8Array;
  private readonly skinWeight: Uint8Array;
  private readonly index: Uint16Array;
  private readonly stateBytes: Uint8Array;
  private readonly extraBytes: Int8Array;
  private readonly dynBytes: Int8Array;
  private readonly lids: THREE.Object3D[] = [];
  private readonly underLids: THREE.Object3D[] = [];
  private readonly eyes: THREE.ShaderMaterial[] = [];
  private tongue!: THREE.Object3D;
  private time = 0; private wagPhase = 0; private blinkIn = 1.5; private blink = 0;
  private glance = new THREE.Vector2(); private glanceIn = 2;
  private yaw = 0; private pitch = 0; private tilt = 0; private leaning = 0; private wagging = 0.3;
  private mad = 0; private sit = 0; private bow = 0; private scratch = 0; private howl = 0; private kick = 0;
  private readonly raised = [0, 0, 0, 0];
  private readonly teeth = new THREE.Group();
  private sway = new THREE.Vector3(); private swayV = new THREE.Vector3();

  static async load(breed: Breed, sun: THREE.Vector3) {
    const file = await fetch(`dogs/${breed.id}.bin`);
    if (!file.ok) throw new Error(`Could not load ${breed.id}: ${file.status}`);
    return new Dog(breed, await file.arrayBuffer(), sun);
  }

  readonly breed: Breed;

  private constructor(breed: Breed, file: ArrayBuffer, sun: THREE.Vector3) {
    this.breed = breed;
    const [n, tri] = new Uint32Array(file, 0, 2);
    let at = 8;
    this.rest = new Float32Array(file, at, n * 3); at += n * 12;
    this.normal = new Int8Array(file, at, n * 4); at += n * 4;
    const comb = new Int8Array(file, at, n * 4); at += n * 4;
    const color = new Uint8Array(file, at, n * 4); at += n * 4;
    this.skinIndex = new Uint8Array(file, at, n * 4); at += n * 4;
    this.skinWeight = new Uint8Array(file, at, n * 4); at += n * 4;
    this.index = new Uint16Array(file, at, tri);
    this.triangles = tri / 3;
    this.shape = new Float32Array(n * 3);
    this.fur = Float32Array.from({ length: n }, (_, v) => comb[v * 4 + 3] / 127 * MAX_FUR);
    this.reach = 0.2 + this.fur.reduce((a, b) => a + b, 0) / n * 0.3;
    const region = Uint8Array.from({ length: n }, (_, v) => this.normal[v * 4 + 3]);
    // Knots fade out raggedly at their edges.
    const start = Float32Array.from(region, (r, v) => {
      if (!r) return 0;
      const k = breed.knots[r - 1], [x, y, z] = this.rest.subarray(v * 3, v * 3 + 3);
      const d = Math.hypot(x - k.at[0], y - k.at[1], z - k.at[2]) / k.radius, ragged = Math.sin(x * 31 + z * 19) * Math.sin(y * 29 + z * 23) * 0.16;
      return THREE.MathUtils.smoothstep(1.12 - d + ragged, 0, 0.55);
    });
    // Hands cannot reach the belly, deep creases or soles, so those never count against the player.
    const reach = Float32Array.from(region, (_, v) => this.normal[v * 4 + 1] < -50 || color[v * 4 + 3] < 130 || this.rest[v * 3 + 1] < 0.1 ? 0 : 1);
    const muddy = Float32Array.from(region, (_, v) => {
      const [x, y, z] = this.rest.subarray(v * 3, v * 3 + 3), splash = Math.sin(x * 9 + 1) * Math.sin(z * 7 + 2) + Math.sin(y * 11 + z * 5) * 0.5;
      return THREE.MathUtils.clamp(0.95 - y * 0.95 + splash * 0.5, 0, 1);
    });
    this.coat = new Coat(region, start, reach, muddy);
    this.stateBytes = new Uint8Array(n * 4); this.extraBytes = new Int8Array(n * 4); this.dynBytes = new Int8Array(n * 4);

    // Skeleton
    const parent: Partial<Record<BoneName, BoneName>> = { hips: 'root', chest: 'hips', head: 'chest', jaw: 'head', earL: 'head', earR: 'head', tail1: 'hips', tail2: 'tail1', tail3: 'tail2' };
    for (const b of BONES) {
      const p = parent[b], o = this.bones[b];
      o.position.fromArray(breed.bones[b]);
      if (p) { o.position.sub(new THREE.Vector3(...breed.bones[p])); this.bones[p].add(o); } else this.group.add(o);
    }
    this.headHome = this.bones.head.position.clone(); this.hipsHome = this.bones.hips.position.clone();
    this.inverse = BONES.map(b => new THREE.Matrix4().makeTranslation(-breed.bones[b][0], -breed.bones[b][1], -breed.bones[b][2]));

    // Fur
    const g = this.geometry, packed = new THREE.InterleavedBuffer(this.normal, 4), combs = new THREE.InterleavedBuffer(comb, 4);
    g.setAttribute('position', new THREE.BufferAttribute(this.rest, 3));
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(packed, 3, 0, true));
    g.setAttribute('aComb', new THREE.InterleavedBufferAttribute(combs, 3, 0, true));
    g.setAttribute('aFur', new THREE.BufferAttribute(this.fur, 1));
    g.setAttribute('aColor', new THREE.BufferAttribute(color, 4, true));
    g.setAttribute('aSkinIndex', new THREE.BufferAttribute(this.skinIndex, 4));
    g.setAttribute('aSkinWeight', new THREE.BufferAttribute(this.skinWeight, 4, true));
    g.setAttribute('aState', new THREE.BufferAttribute(this.stateBytes, 4, true).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aExtra', new THREE.BufferAttribute(this.extraBytes, 4, true).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aDyn', new THREE.BufferAttribute(this.dynBytes, 4, true).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(new THREE.BufferAttribute(this.index, 1));
    this.material = furMaterial(this.matrices, sun, breed.coat);
    const body = new THREE.Mesh(g, this.material);
    body.frustumCulled = false;
    this.group.add(body);
    this.layers = 24;
    this.addFace(sun);
    if (breed.bow) this.addBow(breed.bow);
    this.group.scale.setScalar(breed.scale);
    this.paint();
  }

  get layers() { return this.geometry.instanceCount; }
  set layers(n: number) { this.geometry.instanceCount = n; this.material.uniforms.uLayers.value = n; this.material.uniforms.uStep.value = 1 / n; }

  /** Attaches a part to a bone using dog-space coordinates. */
  private attach(bone: BoneName, o: THREE.Object3D, x: number, y: number, z: number) {
    const b = this.breed.bones[bone];
    o.position.set(x - b[0], y - b[1], z - b[2]);
    this.bones[bone].add(o);
    return o;
  }

  private addFace(sun: THREE.Vector3) {
    const { eye, eyeRadius: r, nose, mouth: lips, tongue } = this.breed;
    const ball = new THREE.SphereGeometry(1, 32, 24);
    // Eyelids are fur-coloured with a dark edge.
    const lidShape = new THREE.SphereGeometry(r * 1.06, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lp = lidShape.attributes.position, tint = new Float32Array(lp.count * 3);
    const furry = new THREE.Color(this.breed.lid), dark = new THREE.Color('#2b1710'), mixed = new THREE.Color();
    for (let i = 0; i < lp.count; i++) mixed.lerpColors(dark, furry, THREE.MathUtils.smoothstep(lp.getY(i) / r, 0.08, 0.3)).toArray(tint, i * 3);
    lidShape.setAttribute('color', new THREE.BufferAttribute(tint, 3));
    for (const side of [1, -1]) {
      const rim = new THREE.Mesh(ball, skin('#2b1710', 0.7));
      rim.scale.set(r * 1.13, r * 1.1, r * 0.95); rim.rotation.y = side * 0.35; rim.rotation.z = side * 0.12;
      this.attach('head', rim, side * eye[0], eye[1], eye[2] - r * 0.14);
      const mat = new THREE.ShaderMaterial({
        uniforms: { uLook: { value: new THREE.Vector3(0, 0, 1) }, uSun: { value: sun }, uIris: { value: new THREE.Color(this.breed.iris).convertLinearToSRGB() } },
        vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV;
          void main(){ vP=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `uniform vec3 uLook; uniform vec3 uIris; uniform vec3 uSun; varying vec3 vP; varying vec3 vN; varying vec3 vV;
          float spot(vec3 p, vec3 at, float size){ float d=distance(normalize(p),normalize(at)); return 1.-smoothstep(size*.8,size,d); }
          void main(){ vec3 p=normalize(vP); float d=distance(p,normalize(uLook));
            vec3 iris=mix(pow(uIris,vec3(2.2))*2.2,pow(uIris,vec3(2.2))*.5,smoothstep(-.5,.5,p.y-uLook.y));
            vec3 c=mix(vec3(.012,.008,.01),iris,smoothstep(.55,.72,d));
            c=mix(c,vec3(.05,.022,.014),smoothstep(.78,.95,d));
            c+=vec3(.2,.27,.32)*pow(1.-max(0.,dot(normalize(vN),normalize(vV))),3.)*.6;
            c=mix(c,vec3(1.),spot(p,uLook*.9+vec3(.34,.42,.2),.25));
            c=mix(c,vec3(1.),spot(p,uLook*.9+vec3(-.32,-.3,.2),.12)*.75);
            gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.); }`,
      });
      const globe = new THREE.Mesh(ball, mat);
      globe.scale.setScalar(r); this.eyes.push(mat);
      this.attach('head', globe, side * eye[0], eye[1], eye[2]);
      const lid = new THREE.Mesh(lidShape, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }));
      const under = new THREE.Mesh(lid.geometry, lid.material);
      const hinge = new THREE.Object3D(); hinge.rotation.z = side * -0.12; hinge.add(lid, under);
      this.lids.push(lid); this.underLids.push(under);
      this.attach('head', hinge, side * eye[0], eye[1], eye[2]);
    }

    // Nose: a soft rounded triangle
    const ng = new THREE.SphereGeometry(1, 32, 24), np = ng.attributes.position;
    for (let i = 0; i < np.count; i++) {
      const y = np.getY(i), x = np.getX(i), z = np.getZ(i), nostril = Math.exp(-((Math.abs(x) - 0.42) ** 2 + (y + 0.12) ** 2) * 34) * (z > 0 ? 0.3 : 0);
      np.setXYZ(i, x * (1 + y * 0.28), y, z - nostril);
    }
    ng.computeVertexNormals();
    const noseMesh = new THREE.Mesh(ng, skin('#241a1c', 0.28));
    noseMesh.scale.set(...nose.size); noseMesh.rotation.x = -0.25;
    this.attach('head', noseMesh, ...nose.at);

    // Mouth, tongue and the line under the nose
    const grin = ball.clone(), gp = grin.attributes.position;
    // The corners of the mouth turn up.
    for (let i = 0; i < gp.count; i++) if (gp.getZ(i) < 0) gp.setY(i, gp.getY(i) * 0.7 + gp.getZ(i) ** 2 * 1.1);
    const mouth = new THREE.Mesh(grin, skin('#4a1a20', 0.8));
    mouth.scale.set(...lips.size);
    this.attach('head', mouth, ...lips.at);
    // Teeth, for when a growl needs to be taken seriously
    const ivory = skin('#fffaf0', 0.35), w = lips.size[0], front = lips.size[2];
    for (const [x, z, long] of [[0.62, 0.72, 0.05], [0.36, 0.92, 0.026], [0.12, 0.98, 0.022], [0.78, 0.42, 0.028], [0.82, 0.16, 0.028]]) for (const side of [1, -1]) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(w * 0.13, long, 10), ivory); tooth.rotation.x = Math.PI; tooth.position.set(side * x * w, lips.size[1] * 0.55 - long / 2, z * front); this.teeth.add(tooth);
    }
    this.attach('head', this.teeth, ...lips.at);
    const philtrum = new THREE.Mesh(new THREE.CapsuleGeometry(0.005, nose.size[1], 4, 8), skin('#3a2018', 0.8));
    this.attach('head', philtrum, 0, nose.at[1] - nose.size[1] * 1.5, nose.at[2] - nose.size[2] * 0.25);
    const tg = new THREE.SphereGeometry(1, 24, 24), tp = tg.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), t = z * 0.5 + 0.5;
      tp.setXYZ(i, x / Math.max(0.3, (1 - z * z) ** 0.28) * 0.066 * (1 + t * 0.12), y * 0.018 - t ** 5 * 0.12 - Math.exp(-x * x * 40) * 0.008 * (y > 0 ? 1 : 0), t * 0.27);
    }
    tg.computeVertexNormals();
    this.tongue = this.attach('jaw', new THREE.Mesh(tg, skin('#f0788a', 0.42)), ...tongue.at);
    this.tongue.scale.setScalar(tongue.size);
  }

  private addBow({ at, color }: NonNullable<Breed['bow']>) {
    const bow = new THREE.Group(), ribbon = skin(color, 0.55), loop = new THREE.SphereGeometry(1, 20, 14);
    for (const side of [1, -1]) {
      const wing = new THREE.Mesh(loop, ribbon); wing.scale.set(0.062, 0.042, 0.026); wing.position.x = side * 0.058; wing.rotation.z = side * 0.35; bow.add(wing);
    }
    const middle = new THREE.Mesh(loop, ribbon); middle.scale.setScalar(0.024); middle.position.z = 0.012; bow.add(middle);
    bow.rotation.x = -0.25;
    this.attach('head', bow, ...at);
  }

  /** Copies brushing results to the graphics card. */
  paint() {
    const { knot, dyn, dirt, suds, wet, grow, cream } = this.coat, { stateBytes: s, extraBytes: x } = this;
    for (let v = 0, o = 0; v < knot.length; v++, o += 4) { s[o] = knot[v] * 255; s[o + 1] = dirt[v] * 255; s[o + 2] = suds[v] * 255; s[o + 3] = wet[v] * 255; x[o] = grow[v] * 127; x[o + 1] = cream[v] * 127; }
    for (let v = 0; v < dyn.length; v++) this.dynBytes[v] = dyn[v] * 127;
    this.geometry.attributes.aState.needsUpdate = true;
    this.geometry.attributes.aExtra.needsUpdate = true;
    this.geometry.attributes.aDyn.needsUpdate = true;
  }

  /** Fur swings when the dog is turned. */
  nudge(x: number) { this.swayV.x += x; }

  /** Gets the coat ready for a visit. */
  arrive(needs: Arrival) { this.coat.reset(needs); this.paint(); this.temper = this.thump = 0; this.joy = 0.25; this.lean = 0; this.give = -1; this.sitting = false; for (const k in this.acts) this.acts[k as Act] = 0; }

  /** 0 relaxed to 1 furious. */
  temper = 0;
  /** Seconds left of each short action. */
  private readonly acts: Record<Act, number> = { bark: 0, snap: 0, shake: 0, munch: 0, lick: 0, yawn: 0, sneeze: 0, sniff: 0, scratch: 0, bow: 0, stretch: 0, tap: 0, howl: 0, paw: 0 };
  act(what: Act) { if (LONG.includes(what)) this.settle(); this.acts[what] = LASTS[what]; }
  /** Stops any long movement, so the dog stands still to be groomed. */
  settle() { for (const k of LONG) this.acts[k] = 0; }
  get busy() { return LONG.some(k => this.acts[k] > 0); }

  update(dt: number) {
    this.time += dt;
    const t = this.time, b = this.bones, temper = this.mad = ease(this.mad, this.temper, 3, dt), joy = this.joy * (1 - temper);
    /** 0 to 1 and back over an action. */
    const wave = (k: Act, beats = 1) => this.acts[k] > 0 ? Math.abs(Math.sin((1 - this.acts[k] / LASTS[k]) * Math.PI * beats)) : 0;
    for (const k in this.acts) this.acts[k as Act] = Math.max(0, this.acts[k as Act] - dt);
    const bark = wave('bark', 2), snap = wave('snap'), munch = wave('munch', 5), lick = wave('lick', 2), shake = wave('shake') * Math.sin(t * 42);

    // Look at the hand, or around the room
    if ((this.glanceIn -= dt) < 0) { this.glanceIn = 1.5 + Math.random() * 3; this.glance.set((Math.random() - 0.5) * 0.9, (Math.random() - 0.4) * 0.25); }
    let yaw = this.glance.x, pitch = -this.glance.y, tilt = Math.sin(t * 0.37) > 0.72 ? 0.24 : 0;
    if (this.look) {
      const p = this.group.worldToLocal(this.look.clone()).sub(new THREE.Vector3(0, this.breed.eye[1], 0.7));
      yaw = Math.atan2(p.x, Math.max(0.25, p.z)); pitch = -Math.atan2(p.y, Math.hypot(p.x, p.z) + 0.5);
      tilt = THREE.MathUtils.clamp(yaw, -1, 1) * 0.16;
    }
    const clamp = THREE.MathUtils.clamp;
    this.yaw = ease(this.yaw, clamp(yaw, -0.6, 0.6), 4, dt);
    this.pitch = ease(this.pitch, clamp(pitch, -0.28, 0.3), 4, dt);
    this.tilt = ease(this.tilt, tilt, 4, dt);
    this.leaning = ease(this.leaning, this.lean, 3, dt);
    const breath = Math.sin(t * (2.4 + joy * 2));
    b.head.rotation.set(this.pitch * 0.8 + breath * 0.012, this.yaw * 0.75, -this.tilt - this.leaning * 0.1);
    for (const e of this.eyes) (e.uniforms.uLook.value as THREE.Vector3).set(clamp(yaw - this.yaw * 0.75, -0.5, 0.5) * 0.7, clamp(-pitch, -0.3, 0.3) * 0.6, 1).normalize();

    // Breathing, leaning and happy wiggles
    this.wagging = ease(this.wagging, (0.25 + joy * 0.75) * (1 - temper), 3, dt);
    this.wagPhase += dt * (5 + this.wagging * 11);
    const wag = Math.sin(this.wagPhase) * this.wagging;
    b.hips.rotation.set(0, wag * 0.06, this.leaning * 0.05 + wag * 0.015);
    b.hips.position.x = this.leaning * -0.04;
    b.chest.scale.set(1 + breath * 0.008, 1 + breath * 0.01, 1);
    b.chest.rotation.y = -wag * 0.05;
    b.tail1.rotation.set(0.1 - joy * 0.1, wag * 0.4, 0);
    b.tail2.rotation.set(0, Math.sin(this.wagPhase - 0.6) * this.wagging * 0.45, 0);
    b.tail3.rotation.set(0, Math.sin(this.wagPhase - 1.2) * this.wagging * 0.5, 0);
    const flop = Math.sin(t * 1.7) * 0.02 + wag * 0.03;
    b.earL.rotation.set(0, 0, 0.04 + flop + this.tilt * 0.35 + joy * 0.07);
    b.earR.rotation.set(0, 0, -0.04 + flop + this.tilt * 0.35 - joy * 0.07);
    const pant = Math.sin(t * (7 + joy * 5)) * (0.2 + joy * 0.8);
    b.jaw.rotation.x = 0.1 + joy * 0.16 + pant * 0.025;
    this.tongue.scale.z = this.breed.tongue.size * (0.9 + joy * 0.25 + pant * 0.03);

    // Cross dogs lower their heads, pin their ears, tuck their tails and wriggle
    b.head.rotation.x += temper * 0.16 - bark * 0.3 - snap * 0.1;
    b.head.rotation.z += shake * 0.35;
    b.head.position.copy(this.headHome); b.head.position.z += snap * 0.16 + bark * 0.03; b.head.position.y -= temper * 0.05;
    b.hips.rotation.y += Math.sin(t * 5.3) * temper * 0.13; b.hips.rotation.z += shake * 0.16;
    b.hips.position.x += Math.sin(t * 3.7) * temper * 0.05;
    b.earL.rotation.x = -temper * 0.45; b.earR.rotation.x = -temper * 0.45;
    b.earL.rotation.z += shake * 0.6; b.earR.rotation.z += shake * 0.6;
    b.tail1.rotation.x -= temper * 0.75;
    b.jaw.rotation.x = Math.max(b.jaw.rotation.x * (1 - temper * 0.7), bark * 0.5, snap * 0.55, munch * 0.3);
    this.tongue.visible = temper < 0.6 || lick > 0; this.tongue.rotation.x = -lick * 0.9;

    // Whole-body movements. Each eases in and out, so cutting one short still looks smooth.
    const on = (k: Act) => this.acts[k] > 0, k = this.breed.bones, near = Math.sin(this.group.rotation.y) < 0 ? 0 : 1, flip = near ? -1 : 1;
    this.sit = ease(this.sit, this.sitting || on('scratch') || on('howl') ? 1 : 0, 5, dt);
    this.bow = ease(this.bow, on('bow') || on('stretch') ? 1 : 0, 5, dt);
    this.scratch = ease(this.scratch, on('scratch') ? 1 : 0, 6, dt);
    this.howl = ease(this.howl, on('howl') ? 1 : 0, 4, dt);
    this.kick = ease(this.kick, this.thump, 5, dt);
    const sit = this.sit, bow = this.bow, scratch = this.scratch, howl = this.howl, yawn = Math.max(wave('yawn'), on('stretch') ? wave('stretch') * 0.9 : 0), sniff = on('sniff') ? wave('sniff') : 0;
    const sneezing = on('sneeze') ? 1 - this.acts.sneeze / LASTS.sneeze : 0, windUp = sneezing && sneezing < 0.6 ? sneezing / 0.6 : 0, achoo = sneezing >= 0.6 ? Math.sin((sneezing - 0.6) / 0.4 * Math.PI) : 0;
    const reach = k.armL[2] - k.hips[2], rump = k.thighL[2] - k.hips[2], armLength = k.armL[1] - k.pawL[1];
    // Bowing tips the chest down; sitting drops the rump while the shoulders stay up.
    const dip = Math.min(0.5, armLength * 0.72 / reach) * bow, drop = Math.max(0, k.thighL[1] - 0.16) * sit, back = Math.asin(Math.min(0.75, drop / (reach - rump)));
    b.hips.position.y = this.hipsHome.y - drop + Math.sin(back) * -rump * 0.5 + bow * 0.03; b.hips.position.z = this.hipsHome.z + (1 - Math.cos(back)) * reach * 0.6;
    b.hips.rotation.x = dip - back + Math.sin(this.wagPhase) * 0.01 * joy;
    b.hips.rotation.y += Math.sin(t * 15) * bow * (on('bow') ? 0.09 : 0); b.hips.rotation.z += flip * scratch * 0.1;
    b.head.rotation.x += -dip * 1.15 + back * 0.85 - yawn * 0.38 - howl * 0.85 - windUp * 0.3 + achoo * 0.55 + sniff * (0.2 + Math.sin(t * 24) * 0.05);
    b.head.rotation.z -= flip * scratch * 0.34; b.head.rotation.y += flip * scratch * 0.25;
    b.head.position.z += sniff * 0.06;
    b.jaw.rotation.x = Math.max(b.jaw.rotation.x * (1 - windUp) * (1 - howl * 0.5), yawn * 0.62, achoo * 0.4, howl * 0.26);
    if (yawn > 0.2) this.tongue.rotation.x = -yawn * 0.35;
    b.tail1.rotation.x -= back * 0.8 + sit * 0.25; b.tail1.rotation.x += bow * 0.45;
    b.earL.rotation.x -= (yawn + howl) * 0.3; b.earR.rotation.x -= (yawn + howl) * 0.3;
    this.teeth.visible = temper > 0.5 || snap > 0;

    // Blink, and squint with pleasure
    if ((this.blinkIn -= dt) < 0) { this.blinkIn = 1.8 + Math.random() * 3.5; this.blink = 1; }
    this.blink = Math.max(0, this.blink - dt * 5.5);
    const blink = Math.max(Math.sin(this.blink * Math.PI), yawn, howl * 0.9, windUp * 0.8, achoo), smile = clamp((joy - 0.55) * 1.4, 0, 0.5);
    for (const l of this.lids) l.rotation.x = -0.85 + Math.max(blink * 2.25, smile * 0.25);
    for (const l of this.underLids) l.rotation.x = Math.PI + 1.0 - smile * 1.3;

    // Springy fur
    this.swayV.addScaledVector(this.sway, -60 * dt).multiplyScalar(Math.exp(-5 * dt));
    this.sway.addScaledVector(this.swayV, dt).clampLength(0, 0.7);
    (this.material.uniforms.uSway.value as THREE.Vector3).copy(this.sway);

    this.group.updateMatrixWorld(true);
    const home = this.group.matrixWorld.clone().invert();
    BONES.forEach((name, i) => this.matrices[i].multiplyMatrices(home, b[name].matrixWorld).multiply(this.inverse[i]));

    // Legs hang from the moving body but keep their paws planted, unless a paw is busy.
    const tapping = on('tap') ? wave('tap') : 0;
    LEGS.forEach(([body, top, end], i) => {
      const front = i < 2, side = i % 2 ? -1 : 1, own = i % 2 === near, rest = new THREE.Vector3(...k[end]), from = new THREE.Vector3(...k[top]), down = rest.clone().sub(from), long = down.length();
      const hang = from.clone().applyMatrix4(this.matrices[at(body)]), paw = rest.clone();
      const lifted = this.raised[i] = ease(this.raised[i], this.give === i || (front && own && on('paw')) ? 1 : 0, 7, dt);
      let bend = 0;
      if (front) {
        // The forearm keeps its length, so a lower shoulder pushes the paw forward.
        const fall = hang.y - paw.y; paw.z += (hang.z + Math.sqrt(Math.max(0, long * long - fall * fall)) - paw.z) * bow;
        const step = Math.max(0, Math.sin(t * 17 + i * Math.PI)) * tapping;
        paw.y += long * (lifted * 0.5 + step * 0.22); paw.z += long * (lifted * 0.62 + step * 0.12); bend = lifted * 0.55 + step * 0.35;
        if (lifted > 0.01 && on('paw')) { const shakeIt = Math.sin(t * 9) * 0.05 * lifted; paw.y += shakeIt; }
      } else {
        paw.z += sit * long * 0.72; paw.y -= sit * 0.09; paw.x += side * sit * 0.05;
        const thump = own ? this.kick * Math.max(0, Math.sin(t * 30)) : 0;
        paw.y += long * (lifted * 0.42 + thump * 0.3); paw.z += long * (thump * 0.25 - lifted * 0.3); bend = lifted * 0.7 - thump * 0.35 - sit * 0.5;
        if (own && scratch > 0.01) {
          const rub = Math.sin(t * 46), goal = new THREE.Vector3(side * (Math.abs(rest.x) + 0.2), hang.y + long * (0.3 + rub * 0.1), hang.z + long * 0.95);
          paw.lerp(goal, scratch); bend = THREE.MathUtils.lerp(bend, -2.15 + rub * 0.16, scratch);
        }
      }
      const to = paw.clone().sub(hang), stretch = clamp(to.length() / long, 0.5, 1.3), d = down.clone().normalize();
      const e = new THREE.Matrix4().set(1 + (stretch - 1) * d.x * d.x, (stretch - 1) * d.x * d.y, (stretch - 1) * d.x * d.z, 0, (stretch - 1) * d.y * d.x, 1 + (stretch - 1) * d.y * d.y, (stretch - 1) * d.y * d.z, 0, (stretch - 1) * d.z * d.x, (stretch - 1) * d.z * d.y, 1 + (stretch - 1) * d.z * d.z, 0, 0, 0, 0, 1);
      const turn = new THREE.Quaternion().setFromUnitVectors(d, to.normalize());
      this.matrices[at(top)].makeRotationFromQuaternion(turn).multiply(e).setPosition(0, 0, 0);
      this.matrices[at(top)].premultiply(new THREE.Matrix4().makeTranslation(hang.x, hang.y, hang.z)).multiply(this.inverse[at(top)]);
      // The foot joins wherever the leg really ends.
      const foot = rest.clone().applyMatrix4(this.matrices[at(top)]);
      this.matrices[at(end)].makeRotationX(bend).setPosition(foot).multiply(this.inverse[at(end)]);
    });
  }

  /** Works out the dog's current surface so the pointer can find it. */
  pose() {
    const { rest, normal, shape, skinIndex, skinWeight } = this, out = [0, 0, 0];
    for (let v = 0; v < this.coat.count; v++) {
      // Aim at the middle of the fur, where the hand seems to touch.
      const lift = this.fur[v] * 0.5 / 127, x = rest[v * 3] + normal[v * 4] * lift, y = rest[v * 3 + 1] + normal[v * 4 + 1] * lift, z = rest[v * 3 + 2] + normal[v * 4 + 2] * lift;
      out[0] = out[1] = out[2] = 0;
      for (let i = 0; i < 4; i++) {
        const w = skinWeight[v * 4 + i] / 255; if (!w) continue;
        const m = this.matrices[skinIndex[v * 4 + i]].elements;
        for (let k = 0; k < 3; k++) out[k] += w * (m[k] * x + m[k + 4] * y + m[k + 8] * z + m[k + 12]);
      }
      shape[v * 3] = out[0]; shape[v * 3 + 1] = out[1]; shape[v * 3 + 2] = out[2];
    }
  }

  /** First point where a world-space ray meets the coat, in dog space. */
  hit(ray: THREE.Ray): { point: THREE.Vector3; normal: THREE.Vector3 } | null {
    const r = ray.clone().applyMatrix4(this.group.matrixWorld.clone().invert()), { shape: s, index } = this;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), p = new THREE.Vector3();
    let best = Infinity, found: { point: THREE.Vector3; normal: THREE.Vector3 } | null = null;
    const { origin: o, direction: d } = r;
    for (let i = 0; i < index.length; i += 3) {
      const ia = index[i] * 3;
      // Skip triangles well away from the ray before the exact test.
      const ax = s[ia] - o.x, ay = s[ia + 1] - o.y, az = s[ia + 2] - o.z, t = ax * d.x + ay * d.y + az * d.z;
      if (ax * ax + ay * ay + az * az - t * t > 0.01 || t > best + 0.1) continue;
      a.fromArray(s, ia); b.fromArray(s, index[i + 1] * 3); c.fromArray(s, index[i + 2] * 3);
      if (!r.intersectTriangle(a, b, c, true, p)) continue;
      const dist = p.distanceTo(o);
      if (dist < best) { best = dist; found = { point: p.clone(), normal: new THREE.Vector3().fromArray(this.normal, index[i] * 4).normalize() }; }
    }
    return found;
  }

  /** World positions of the four paws. */
  paws() {
    const [x, front, back] = this.breed.feet;
    return [[x, front], [-x, front], [x, back], [-x, back]].map(([px, z], i) => this.group.localToWorld(new THREE.Vector3(px, 0.07, z + 0.1).applyMatrix4(this.matrices[at(LEGS[i][2])])));
  }

  /** World position above a numbered knot, to guide the player. */
  knotSpot(r: number) { return this.group.localToWorld(new THREE.Vector3(...this.breed.knots[r - 1].at)); }
}
