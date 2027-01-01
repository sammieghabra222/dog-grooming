import * as THREE from 'three';

/** The grooming room: table, wall, shelf and window, plus the brush and floating bits. */
const mat = (color: string, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });

function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas'); el.width = w; el.height = h;
  draw(el.getContext('2d')!);
  const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export function buildRoom(scene: THREE.Scene) {
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); scene.add(o); return o; };
  const wallZ = -3.4;

  const paint = canvas(1024, 1024, c => {
    const g = c.createRadialGradient(512, 380, 60, 512, 480, 760);
    g.addColorStop(0, '#5cc4c6'); g.addColorStop(1, '#2b8f9c'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
  });
  add(new THREE.PlaneGeometry(22, 14), new THREE.MeshBasicMaterial({ map: paint }), 0, 3, wallZ);

  const tile = canvas(256, 256, c => {
    c.fillStyle = '#c3e2df'; c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) {
      const px = x * 128 + (y % 2) * 64 + 3, g = c.createLinearGradient(0, y * 64, 0, y * 64 + 64);
      g.addColorStop(0, '#f3fbf8'); g.addColorStop(1, '#dcf1ed'); c.fillStyle = g; c.beginPath(); c.roundRect(px, y * 64 + 3, 122, 58, 7); c.fill();
    }
  });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(14, 4);
  add(new THREE.PlaneGeometry(22, 5.2), new THREE.MeshBasicMaterial({ map: tile, color: '#d9e9e8' }), 0, -1.9, wallZ + 0.02);
  add(new THREE.BoxGeometry(22, 0.14, 0.14), mat('#ffffff', 0.5), 0, 0.72, wallZ + 0.06);

  // Window with a sunny sky
  const sky = canvas(512, 512, c => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#8fd8ff'); g.addColorStop(1, '#eafaff'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    c.fillStyle = '#ffffff'; for (const [x, y, r] of [[150, 210, 44], [200, 190, 58], [256, 214, 42], [350, 320, 32], [392, 306, 42]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = '#8fce7a'; c.beginPath(); c.ellipse(150, 540, 300, 130, 0, 0, 7); c.fill(); c.fillStyle = '#77bd68'; c.beginPath(); c.ellipse(440, 550, 260, 120, 0, 0, 7); c.fill();
  });
  add(new THREE.CircleGeometry(0.85, 48), new THREE.MeshBasicMaterial({ map: sky }), -1.75, 2.75, wallZ + 0.04);
  add(new THREE.TorusGeometry(0.87, 0.07, 12, 60), mat('#ffffff', 0.4), -1.75, 2.75, wallZ + 0.06);
  add(new THREE.BoxGeometry(0.045, 1.7, 0.05), mat('#ffffff', 0.4), -1.75, 2.75, wallZ + 0.05);
  add(new THREE.BoxGeometry(1.7, 0.045, 0.05), mat('#ffffff', 0.4), -1.75, 2.75, wallZ + 0.05);

  // Shelf of bottles and rolled towels
  const wood = mat('#c98b57');
  add(new THREE.BoxGeometry(2.3, 0.08, 0.42), wood, 1.95, 2.3, wallZ + 0.24);
  const bottle = (x: number, h: number, r: number, color: string, cap: string) => {
    add(new THREE.CapsuleGeometry(r, h, 6, 20), mat(color, 0.35), x, 2.34 + h / 2 + r, wallZ + 0.26);
    add(new THREE.CylinderGeometry(r * 0.45, r * 0.5, 0.13, 16), mat(cap, 0.4), x, 2.4 + h + r * 2, wallZ + 0.26);
  };
  bottle(1.05, 0.26, 0.13, '#ff7d6b', '#ffffff'); bottle(1.4, 0.38, 0.11, '#ffd25e', '#ffffff'); bottle(1.72, 0.2, 0.14, '#ffffff', '#ff7d6b');
  for (const [x, y, c] of [[2.25, 2.48, '#ffe9df'], [2.56, 2.48, '#ff9c8c'], [2.4, 2.74, '#ffffff']] as const) {
    const t = add(new THREE.CapsuleGeometry(0.14, 0.12, 6, 20), mat(c, 1), x, y, wallZ + 0.26); t.rotation.x = Math.PI / 2;
  }

  // Grooming table. It turns with the dog.
  const table = new THREE.Group(); scene.add(table);
  const part = (g: THREE.BufferGeometry, m: THREE.Material, y: number) => { const o = new THREE.Mesh(g, m); o.position.y = y; table.add(o); return o; };
  part(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 72), mat('#ff7d6b', 0.85), -0.05);
  const trim = part(new THREE.TorusGeometry(1.5, 0.055, 12, 90), mat('#ffffff', 0.35), -0.05); trim.rotation.x = Math.PI / 2;
  part(new THREE.CylinderGeometry(0.2, 0.26, 3, 32), mat('#e8f1f2', 0.3), -1.6);
  const shade = canvas(512, 512, () => {});
  /** Draws soft shadows under one dog's body and paws. */
  const setShadow = ([px, front, back]: readonly [number, number, number], scale: number) => {
    const c = (shade.image as HTMLCanvasElement).getContext('2d')!; c.resetTransform(); c.clearRect(0, 0, 512, 512);
    c.scale(512 / 3, 512 / 3); c.translate(1.5, 1.5); c.scale(scale, scale);
    const blob = (x: number, z: number, rx: number, rz: number, a: number) => {
      c.save(); c.translate(x, z); c.scale(rx, rz); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(96,18,20,${a})`); g.addColorStop(0.5, `rgba(96,18,20,${a * 0.55})`); g.addColorStop(1, 'rgba(96,18,20,0)');
      c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
    };
    blob(0, (front + back) / 2, px + 0.43, (front - back) / 2 + 0.6, 0.5);
    for (const x of [-px, px]) { blob(x, front, 0.17, 0.22, 0.8); blob(x, back, 0.17, 0.22, 0.8); }
    shade.needsUpdate = true;
  };
  const shadow = part(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }), 0.004);
  shadow.rotation.x = -Math.PI / 2;
  return { table, setShadow };
}

/** A paddle brush whose bristles point along -Y and whose handle runs along +X. */
export function buildBrush() {
  const g = new THREE.Group(), oval = new THREE.SphereGeometry(1, 32, 20);
  const back = new THREE.Mesh(oval, mat('#7a5cd6', 0.35)); back.scale.set(0.2, 0.045, 0.135); back.position.y = 0.1;
  const pad = new THREE.Mesh(oval, mat('#ffd9e0', 0.6)); pad.scale.set(0.17, 0.035, 0.11); pad.position.y = 0.075;
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.3, 8, 16), mat('#7a5cd6', 0.35)); handle.rotation.z = Math.PI / 2; handle.position.set(0.34, 0.105, 0);
  const pins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 5), mat('#f5f5fa', 0.3), 60), m = new THREE.Matrix4();
  let n = 0;
  for (let x = -4; x <= 4; x++) for (let z = -3; z <= 3; z++) if ((x / 4.4) ** 2 + (z / 3.3) ** 2 < 1 && n < 60) pins.setMatrixAt(n++, m.makeTranslation(x * 0.035, 0.03, z * 0.03));
  pins.count = n;
  g.add(back, pad, handle, pins);
  return g;
}

type Kind = 'fluff' | 'heart' | 'bubble' | 'drop' | 'puff';

interface Bit { sprite: THREE.Sprite; v: THREE.Vector3; life: number; span: number; size: number; spin: number; fall: number }

/** Loose fluff and hearts. A fixed pool, so nothing is created while playing. */
export class Bits {
  private readonly pool: Bit[] = [];
  private next = 0;
  private readonly looks: Record<Kind, THREE.Texture>;
  constructor(scene: THREE.Scene) {
    this.looks = {
      fluff: canvas(64, 64, c => {
        const g = c.createRadialGradient(32, 32, 2, 32, 32, 26); g.addColorStop(0, 'rgba(255,232,190,.75)'); g.addColorStop(1, 'rgba(255,232,190,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
        c.strokeStyle = 'rgba(255,240,212,.7)'; c.lineWidth = 1.5; c.lineCap = 'round';
        for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 10 + i * 5 % 9, x = 32 + Math.cos(i * 4.1) * 9, y = 32 + Math.sin(i * 5.3) * 7; c.beginPath(); c.arc(x, y, r, a, a + 1.5); c.stroke(); }
      }),
      heart: canvas(64, 64, c => {
        c.fillStyle = '#ff4f6d'; c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 54);
        c.bezierCurveTo(-4, 30, 10, 6, 32, 22); c.bezierCurveTo(54, 6, 68, 30, 32, 54); c.closePath(); c.stroke(); c.fill();
      }),
      bubble: canvas(64, 64, c => {
        c.fillStyle = 'rgba(255,255,255,.35)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.beginPath(); c.arc(32, 32, 26, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(23, 22, 6, 0, 7); c.fill();
      }),
      drop: canvas(64, 64, c => {
        const g = c.createLinearGradient(0, 8, 0, 56); g.addColorStop(0, 'rgba(200,238,255,.9)'); g.addColorStop(1, 'rgba(96,190,245,.95)'); c.fillStyle = g;
        c.beginPath(); c.moveTo(32, 6); c.bezierCurveTo(36, 26, 46, 30, 46, 42); c.arc(32, 42, 14, 0, Math.PI); c.bezierCurveTo(18, 30, 28, 26, 32, 6); c.fill();
      }),
      puff: canvas(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }),
    };
    for (let i = 0; i < 90; i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); sprite.visible = false; scene.add(sprite);
      this.pool.push({ sprite, v: new THREE.Vector3(), life: 0, span: 1, size: 1, spin: 0, fall: 0 });
    }
  }
  spawn(kind: Kind, at: THREE.Vector3, push: THREE.Vector3) {
    const b = this.pool[this.next++ % this.pool.length], r = () => Math.random() - 0.5, heart = kind === 'heart', m = b.sprite.material;
    m.map = this.looks[kind]; m.needsUpdate = true; m.rotation = heart ? r() * 0.5 : r() * 6;
    b.sprite.position.copy(at).add(new THREE.Vector3(r(), r(), r()).multiplyScalar(heart ? 0.3 : 0.1));
    b.v.copy(push).add(new THREE.Vector3(r() * 0.7, heart ? 0.7 : 0.35 + r() * 0.4, r() * 0.7));
    b.size = heart ? 0.13 + Math.random() * 0.08 : 0.08 + Math.random() * 0.1; b.span = b.life = heart ? 1.3 : 1.8; b.spin = heart ? 0 : r() * 4; b.fall = heart ? 0 : 0.75;
    b.sprite.visible = true;
  }
  /** Something moving exactly as told, such as shower water. */
  throw(kind: Kind, at: THREE.Vector3, v: THREE.Vector3, size: number, life: number, fall: number) {
    const b = this.pool[this.next++ % this.pool.length], m = b.sprite.material;
    m.map = this.looks[kind]; m.needsUpdate = true; m.rotation = 0; b.sprite.position.copy(at); b.v.copy(v);
    b.size = size; b.span = b.life = life; b.spin = 0; b.fall = fall; b.sprite.visible = true;
  }
  clear() { for (const b of this.pool) { b.life = 0; b.sprite.visible = false; } }
  update(dt: number) {
    for (const b of this.pool) {
      if (b.life <= 0) continue;
      b.life -= dt; if (b.life <= 0) { b.sprite.visible = false; continue; }
      b.v.multiplyScalar(Math.exp(-1.6 * dt)); b.v.y -= b.fall * dt;
      b.sprite.position.addScaledVector(b.v, dt);
      const age = 1 - b.life / b.span; b.sprite.material.rotation += b.spin * dt;
      b.sprite.material.opacity = Math.min(1, (1 - age) * 2.5); b.sprite.scale.setScalar(b.size * Math.min(1, age * 8 + 0.2));
    }
  }
}
