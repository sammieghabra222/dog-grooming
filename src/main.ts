import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-700.css';
import './style.css';
import * as THREE from 'three';
import { dogs } from './dogs/index.ts';
import type { Breed } from './dogs/types.ts';
import { Dog } from './dog.ts';
import { Bits, buildBrush, buildRoom } from './stage.ts';
import { LEVELS, Quality } from './quality.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const view = $<HTMLCanvasElement>('view'), phone = matchMedia('(pointer: coarse)').matches;

const hasCoat = (b: Breed) => b.knots.length > 0;

function start(renderer: THREE.WebGLRenderer, dog: Dog, sun: THREE.Vector3) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  scene.background = new THREE.Color('#2b8f9c');
  const key = new THREE.DirectionalLight('#fff1dc', 2.3); key.position.copy(sun).multiplyScalar(5);
  scene.add(new THREE.HemisphereLight('#eaf8ff', '#d49a86', 1.7), key);
  const { table, setShadow } = buildRoom(scene), brush = buildBrush(), bits = new Bits(scene), quality = new Quality(phone);
  scene.add(brush);
  brush.visible = false;

  // Camera and turning
  let turn = 0.55, turnSpeed = 0, turnGoal: number | null = null, lift = 0.16, zoom = 1, stageScale = 1;
  const resize = () => {
    const w = view.clientWidth, h = view.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, LEVELS[quality.level].pixels)); renderer.setSize(w, h, false);
    dog.layers = LEVELS[quality.level].layers;
    camera.aspect = w / h;
    // Fit the dog by width on tall screens and by height on wide ones.
    stageScale = Math.max(5.3, 2.35 / Math.tan(THREE.MathUtils.degToRad(15)) / camera.aspect * 0.6);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(view); resize();
  const aim = () => {
    // Small dogs bring the camera closer, but still look small on the table.
    const d = stageScale / zoom * dog.breed.scale;
    // Zooming in moves up towards the face.
    const size = dog.breed.scale, face = dog.breed.eye[1], focus = Math.min(face, face * 0.475 + (zoom - 1) * 0.8) * size;
    camera.position.set(0, focus + 0.18 * size + Math.sin(lift) * d, Math.cos(lift) * d); camera.lookAt(0, focus, 0); camera.updateMatrixWorld();
    dog.group.rotation.y = table.rotation.y = turn;
  };
  aim();

  // Pointer: on the dog it brushes, beside the dog it turns
  const pointers = new Map<number, { x: number; y: number }>(), ray = new THREE.Raycaster(), cursor = new THREE.Vector2();
  let mode: 'idle' | 'brush' | 'turn' = 'idle', fresh = false, over: ReturnType<Dog['hit']> = null, last: THREE.Vector3 | null = null, pinch = 0;
  const point = (e: PointerEvent) => { const r = view.getBoundingClientRect(); cursor.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); fresh = true; };
  const probe = () => { dog.pose(); ray.setFromCamera(cursor, camera); return dog.hit(ray.ray); };
  view.addEventListener('pointerdown', e => {
    view.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); point(e);
    if (pointers.size > 1) { mode = 'turn'; last = null; pinch = 0; return; }
    over = probe(); last = null; turnGoal = null;
    // Fingers are wide, so a touch just off the coat still counts as on it.
    if (!over && e.pointerType === 'touch') for (let i = 0; i < 6 && !over; i++) {
      const a = i * Math.PI / 3, near = cursor.clone().add(new THREE.Vector2(Math.cos(a) * 36 / view.clientWidth, Math.sin(a) * 36 / view.clientHeight));
      ray.setFromCamera(near, camera); over = dog.hit(ray.ray);
    }
    mode = over ? 'brush' : 'turn';
    if (mode === 'turn') turnSpeed = 0;
  });
  view.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId);
    if (!p) { if (e.pointerType === 'mouse') point(e); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pointers.size > 1) {
      const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) zoom = THREE.MathUtils.clamp(zoom * d / pinch, 0.85, 2); pinch = d;
    }
    if (mode === 'turn') {
      const share = pointers.size > 1 ? 0.5 : 1;
      turn += dx * 0.0085 * share; turnSpeed = dx * 0.35 * share; lift = THREE.MathUtils.clamp(lift + dy * 0.004 * share, 0, 0.75);
      dog.nudge(-dx * 0.02); hint.classList.add('gone');
    }
    point(e);
  });
  const release = (e: PointerEvent) => { pointers.delete(e.pointerId); pinch = 0; if (!pointers.size) { mode = 'idle'; last = null; if (e.pointerType !== 'mouse') over = null; } };
  view.addEventListener('pointerup', release); view.addEventListener('pointercancel', release);
  view.addEventListener('pointerleave', () => { if (!pointers.size) { over = null; fresh = false; cursor.set(9, 9); } });
  view.addEventListener('wheel', e => { e.preventDefault(); zoom = THREE.MathUtils.clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.85, 2); }, { passive: false });
  const spin = (by: number) => { turnGoal = (turnGoal ?? turn) + by; };
  $('left').onclick = () => spin(-Math.PI / 4); $('right').onclick = () => spin(Math.PI / 4);
  addEventListener('keydown', e => { if (e.key === 'ArrowLeft') spin(-Math.PI / 4); if (e.key === 'ArrowRight') spin(Math.PI / 4); });

  // Words on screen
  const hint = $('hint'), pips = $('pips'), status = $('status'), again = $('again'), speed = $('speed');
  const show = () => {
    const left = dog.coat.left, { breed } = dog;
    if (pips.childElementCount !== dog.coat.knots) pips.innerHTML = '<i></i>'.repeat(dog.coat.knots);
    [...pips.children].forEach((p, i) => p.classList.toggle('done', i < dog.coat.knots - left));
    status.textContent = !hasCoat(breed) ? 'No fur to brush, just soft skin to stroke' : left ? `${left} ${breed.mess[left === 1 ? 0 : 1]} to brush out` : 'All brushed and beautiful!';
    again.hidden = left > 0 || !hasCoat(breed);
  };
  again.onclick = () => { dog.coat.reset(); dog.paint(); dog.joy = 0.25; show(); };

  // Choosing a dog
  const ready = new Map([[dog.breed.id, dog]]), list = $('list'), panel = $<HTMLDialogElement>('dogs');
  const place = () => {
    scene.add(dog.group); setShadow(dog.breed.feet, dog.breed.scale); brush.scale.setScalar(0.35 + dog.breed.scale * 0.65);
    $('pet').textContent = dog.breed.pet; $('breed').textContent = dog.breed.name;
    hint.textContent = `Drag on ${dog.breed.pet} ${hasCoat(dog.breed) ? 'to brush' : 'for a gentle rub'}. Drag beside ${dog.breed.pet} to turn.`;
    turn = 0.55; turnGoal = null; turnSpeed = 0; zoom = 1; over = last = null; mode = 'idle'; pointers.clear();
    for (const b of list.children) b.setAttribute('aria-current', String((b as HTMLElement).dataset.id === dog.breed.id));
    resize(); show();
  };
  let wanted = dog.breed.id;
  const choose = async (breed: Breed) => {
    wanted = breed.id; panel.close();
    try {
      let next = ready.get(breed.id);
      if (!next) { $('breed').textContent = `${breed.pet} is on the way in`; next = await Dog.load(breed, sun); ready.set(breed.id, next); }
      if (wanted !== breed.id || next === dog) return;
      scene.remove(dog.group); dog = next; place();
    } catch (e) { console.error(e); if (wanted === breed.id) { wanted = dog.breed.id; $('breed').textContent = `${breed.pet} could not get here. Check your connection and try again.`; } }
  };
  for (const b of dogs) {
    const el = document.createElement('button'), name = document.createElement('b'), kind = document.createElement('span');
    name.textContent = b.pet; kind.textContent = b.name; el.dataset.id = b.id; el.append(name, kind); el.onclick = () => choose(b); list.append(el);
  }
  $('pick').onclick = () => panel.showModal();
  $('close').onclick = () => panel.close();
  panel.addEventListener('click', e => { if (e.target === panel) panel.close(); });
  place();

  const toWorld = new THREE.Quaternion(), push = new THREE.Vector3(), axisX = new THREE.Vector3(), axisY = new THREE.Vector3(), axisZ = new THREE.Vector3(), basis = new THREE.Matrix4(), goalQ = new THREE.Quaternion();
  let before = performance.now(), fluff = 0, paintIn = 0;

  function step(dt: number) {
    // Turning with momentum, or towards an arrow-button goal
    if (turnGoal !== null) {
      const move = (turnGoal - turn) * (1 - Math.exp(-7 * dt)); turn += move; dog.nudge(-move * 1.6);
      if (Math.abs(turnGoal - turn) < 0.002) turnGoal = null;
    } else if (mode !== 'turn') { turn += turnSpeed * dt; turnSpeed *= Math.exp(-4 * dt); }
    aim();

    if (mode === 'brush' || (mode === 'idle' && (fresh || Math.abs(turnSpeed) > 0.01) && !phone)) { over = probe(); fresh = false; }
    if (mode === 'turn') over = null;
    let stroking = false;
    if (over) {
      const at = dog.group.localToWorld(over.point.clone());
      toWorld.copy(dog.group.quaternion);
      axisY.copy(over.normal).applyQuaternion(toWorld);
      axisX.set(0.75, -0.65, 0.35).addScaledVector(axisY, -axisX.dot(axisY)).normalize(); axisZ.crossVectors(axisX, axisY).normalize();
      goalQ.setFromRotationMatrix(basis.makeBasis(axisX, axisY, axisZ));
      const pressed = mode === 'brush', goal = at.clone().addScaledVector(axisY, (pressed ? 0.02 : 0.1) * dog.breed.scale);
      if (!brush.visible) { brush.position.copy(goal); brush.quaternion.copy(goalQ); brush.visible = true; }
      brush.position.lerp(goal, 1 - Math.exp(-30 * dt)); brush.quaternion.slerp(goalQ, 1 - Math.exp(-14 * dt));
      dog.look = at;
      if (pressed) {
        if (last) {
          const d = over.point.clone().sub(last), travel = d.length();
          if (travel > 0.004) {
            stroking = true;
            // A fast stroke still brushes everywhere it passed.
            const steps = Math.min(8, Math.ceil(travel / 0.09)), dir = d.clone().normalize().toArray(), done: number[] = [];
            let removed = 0;
            for (let i = 1; i <= steps && travel < 1.2; i++) {
              const r = dog.coat.brush(dog.shape, last.clone().addScaledVector(d, i / steps).toArray(), dir, travel / steps, dog.reach);
              removed += r.removed; done.push(...r.done);
            }
            fluff += removed * 0.09 + travel * 0.5;
            push.copy(axisY).multiplyScalar(0.7);
            for (; fluff > 1; fluff--) bits.spawn('fluff', at, push);
            dog.joy = Math.min(0.8, dog.joy + travel * 0.07);
            hint.classList.add('gone');
            for (const _ of done) { for (let i = 0; i < 6; i++) bits.spawn('heart', at, push); dog.joy = 1; }
            if (done.length) { show(); if (!dog.coat.left) { spin(Math.PI * 2); dog.joy = 1.3; } }
            last = over.point.clone();
          }
        } else last = over.point.clone();
        dog.lean = THREE.MathUtils.clamp(-over.point.x * 2, -1, 1);
      }
    } else { brush.visible = false; dog.look = null; last = null; }
    if (mode !== 'brush') dog.lean = 0;
    if (!stroking) dog.joy += ((dog.coat.left ? 0.25 : 0.65) - dog.joy) * (1 - Math.exp(-0.35 * dt));

    dog.coat.settle(dt);
    if ((paintIn -= dt) < 0 || stroking) { dog.paint(); paintIn = 0.15; }
    dog.update(dt); bits.update(dt);
    renderer.render(scene, camera);
  }

  const frame = (now: number) => {
    const real = (now - before) / 1000; before = now;
    step(Math.min(real, 0.05));
    if (quality.tick(real)) resize();
    speed.textContent = `${quality.fps} frames a second, ${dog.layers} fur layers`;
  };
  renderer.setAnimationLoop(frame);
  if (import.meta.env.DEV) Object.assign(window, { game: { renderer, choose, dogs, get dog() { return dog; }, step, quality, resize, frame, face: (t: number, l = 0.16, z = 1) => { turn = t; lift = l; zoom = z; turnGoal = null; } } });
}

try {
  // Soft fur edges leave partial alpha behind, so the canvas itself must be opaque.
  const context = view.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
  if (!context) throw new Error('WebGL 2 is not available');
  const renderer = new THREE.WebGLRenderer({ canvas: view, context });
  const sun = new THREE.Vector3(0.55, 0.75, 0.75).normalize();
  const dog = await Dog.load(dogs[0], sun);
  start(renderer, dog, sun);
  document.body.classList.add('ready');
} catch (e) {
  console.error(e);
  $('loading').textContent = 'This browser could not start the 3D view. Try updating it, or open the game in another browser.';
}
