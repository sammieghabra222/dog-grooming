import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-700.css';
import './style.css';
import * as THREE from 'three';
import { dogs } from './dogs/index.ts';
import { Dog } from './dog.ts';
import type { Act } from './dog.ts';
import { Bits, buildRoom } from './stage.ts';
import { buildTools } from './tools.ts';
import { LEVELS, Quality } from './quality.ts';
import { ALL_STEPS, DONE, Groom, STEPS, WARNING, score } from './game/rules.ts';
import type { Event, Step, Visit } from './game/rules.ts';
import { dayOf } from './game/visits.ts';
import { load, store } from './game/save.ts';
import * as sound from './sound.ts';
import * as ui from './ui.ts';
import { $ } from './ui.ts';

const view = $<HTMLCanvasElement>('view'), phone = matchMedia('(pointer: coarse)').matches;
const clamp = THREE.MathUtils.clamp;

/** The camera stands far enough back for the largest dog, and looks at this height. */
const BIGGEST = Math.max(...dogs.map(b => b.scale * Math.max(1, (b.feet[1] - b.feet[2]) / 1.3))), EYE_LINE = 0.4 * BIGGEST * 1.55;
/** Breeds known for singing. */
const HOWLERS = new Set(['husky', 'beagle']);

function start(renderer: THREE.WebGLRenderer, first: Dog, sun: THREE.Vector3) {
  let dog = first;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  scene.background = new THREE.Color('#2b8f9c');
  const key = new THREE.DirectionalLight('#fff1dc', 2.3); key.position.copy(sun).multiplyScalar(5);
  scene.add(new THREE.HemisphereLight('#eaf8ff', '#d49a86', 1.7), key);
  const { table, setShadow } = buildRoom(scene), bits = new Bits(scene), quality = new Quality(phone), tools = buildTools(), save = load();
  const hand = new THREE.Group(); hand.visible = false; scene.add(hand);
  for (const s of ALL_STEPS) { tools[s].visible = false; hand.add(tools[s]); }
  // Glowing rings on paws that still need clipping
  const ring = new THREE.MeshBasicMaterial({ color: '#ffe14d', depthTest: false, transparent: true });
  const rings = [0, 1, 2, 3].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 10, 36), ring); r.renderOrder = 5; r.visible = false; scene.add(r); return r; });

  // What is happening
  let mode: 'home' | 'free' | 'groom' = 'home', groom: Groom | null = null, paused = true, tool: Step = 'brush';
  let day = save.day, queue: Visit[] = [], turnNo = 0, tally: { name: string; total: number; paws: number }[] = [], before = '';
  let nails = [false, false, false, false], paw = -1, sweep = 0, heat = 0.25, drift = 0.03, hotFor = 0, fastFor = 0, strokes = 0;
  const spot = new THREE.Vector3(); let lingering = 0, measureIn = 0, share = 0, jolt = 0;
  /** Seconds until the dog does something of its own accord, and until a brush finds a sweet spot. */
  let idleIn = 4, sweetIn = 9, sweetFor = 0;

  // Camera and turning
  let turn = 0.55, turnSpeed = 0, turnGoal: number | null = null, lift = 0.16, zoom = 1, stageScale = 1;
  /** Where the camera is heading after a tap on the magnifier. */
  let zoomGoal: number | null = null;
  const resize = () => {
    const w = view.clientWidth, h = view.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, LEVELS[quality.level].pixels)); renderer.setSize(w, h, false);
    dog.layers = LEVELS[quality.level].layers;
    camera.aspect = w / h;
    // Fit the dog by width on tall screens and by height on wide ones.
    stageScale = Math.max(6.1, 2.35 / Math.tan(THREE.MathUtils.degToRad(15)) / camera.aspect * 0.6);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(view);
  /** The zoom at which this dog fills the view. */
  const near = () => Math.max(1.02, BIGGEST / (dog.breed.scale * Math.max(1, (dog.breed.feet[1] - dog.breed.feet[2]) / 1.3)));
  const aim = () => {
    // Every dog is seen from the same distance, so big dogs look big and small dogs look small. Zooming moves in on the dog, then up to its face.
    const size = dog.breed.scale, face = dog.breed.eye[1], close = near(), full = face * 0.4 * size;
    const focus = zoom < close ? THREE.MathUtils.lerp(EYE_LINE, full, clamp((zoom - 1) / (close - 1), 0, 1)) : Math.min(face, face * 0.4 + (zoom / close - 1) * 0.8) * size;
    const d = stageScale * BIGGEST / zoom;
    camera.position.set(0, focus + 0.2 + Math.sin(lift) * d, Math.cos(lift) * d); camera.lookAt(0, focus, 0);
    if (jolt > 0) { camera.position.x += Math.sin(jolt * 70) * jolt * 0.14; camera.rotation.z += Math.sin(jolt * 55) * jolt * 0.06; } camera.updateMatrixWorld();
    dog.group.rotation.y = table.rotation.y = turn;
  };

  // Pointer: on the dog it uses the tool, beside the dog it turns
  const pointers = new Map<number, { x: number; y: number }>(), ray = new THREE.Raycaster(), cursor = new THREE.Vector2();
  let hold: 'idle' | 'work' | 'turn' = 'idle', fresh = false, over: ReturnType<Dog['hit']> = null, last: THREE.Vector3 | null = null, pinch = 0;
  const point = (e: PointerEvent) => { const r = view.getBoundingClientRect(); cursor.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); fresh = true; };
  const probe = () => { dog.pose(); ray.setFromCamera(cursor, camera); return dog.hit(ray.ray); };
  view.addEventListener('pointerdown', e => {
    sound.wake(); if (paused) return;
    view.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); point(e);
    if (pointers.size > 1) { hold = 'turn'; last = null; pinch = 0; return; }
    if (tool === 'nails' && pickPaw()) return;
    over = probe(); last = null; turnGoal = null;
    // Fingers are wide, so a touch just off the coat still counts as on it.
    if (!over && e.pointerType === 'touch') for (let i = 0; i < 6 && !over; i++) {
      const a = i * Math.PI / 3, near = cursor.clone().add(new THREE.Vector2(Math.cos(a) * 36 / view.clientWidth, Math.sin(a) * 36 / view.clientHeight));
      ray.setFromCamera(near, camera); over = dog.hit(ray.ray);
    }
    hold = over ? 'work' : 'turn'; lingering = 0; if (over) { spot.copy(over.point); dog.settle(); }
    if (hold === 'turn') turnSpeed = 0;
  });
  view.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId);
    if (!p) { if (e.pointerType === 'mouse') point(e); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pointers.size > 1) {
      const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) { zoom = clamp(zoom * d / pinch, 0.85, near() * 2); zoomGoal = null; } pinch = d;
    }
    if (hold === 'turn') {
      const part = pointers.size > 1 ? 0.5 : 1;
      turn += dx * 0.0085 * part; turnSpeed = dx * 0.35 * part; lift = clamp(lift + dy * 0.004 * part, 0, 0.75);
      dog.nudge(-dx * 0.02);
    }
    point(e);
  });
  const release = (e: PointerEvent) => { pointers.delete(e.pointerId); pinch = 0; if (!pointers.size) { hold = 'idle'; last = null; if (e.pointerType !== 'mouse') over = null; } };
  view.addEventListener('pointerup', release); view.addEventListener('pointercancel', release);
  view.addEventListener('pointerleave', () => { if (!pointers.size) { over = null; fresh = false; cursor.set(9, 9); } });
  view.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.85, near() * 2); zoomGoal = null; }, { passive: false });
  // The magnifier steps in close, or back out to see the dog's true size.
  const isClose = () => (zoomGoal ?? zoom) > 1.1;
  $('zoom').onclick = () => { zoomGoal = isClose() ? 1 : Math.max(1.5, near()); };
  const spin = (by: number) => { turnGoal = (turnGoal ?? turn) + by; };
  $('left').onclick = () => spin(-Math.PI / 4); $('right').onclick = () => spin(Math.PI / 4);

  // Dogs come and go
  const ready = new Map([[dog.breed.id, dog]]);
  let wanted = dog.breed.id;
  const fetchDog = async (id: string) => {
    const known = ready.get(id); if (known) return known;
    const d = await Dog.load(dogs.find(b => b.id === id)!, sun); ready.set(id, d); return d;
  };
  const bring = async (id: string) => {
    wanted = id; const next = await fetchDog(id);
    if (wanted !== id) return false;
    scene.remove(dog.group); dog = next; scene.add(dog.group); setShadow(dog.breed.feet, dog.breed.scale); hand.scale.setScalar(0.35 + dog.breed.scale * 0.65);
    $('pet').textContent = dog.breed.pet; $('breed').textContent = dog.breed.name; $('size').textContent = ui.sizeOf(dog.breed);
    turn = 0.55; turnGoal = null; turnSpeed = 0; zoom = 1; zoomGoal = null; lift = 0.16; over = last = null; hold = 'idle'; pointers.clear();
    nails = [false, false, false, false]; paw = -1; $('nail').hidden = true; heat = 0.25; lingering = hotFor = fastFor = 0;
    resize(); aim(); dog.update(0.001);
    return true;
  };
  /** Keeps trying the same arrival, because a dropped connection should not end the day. */
  const arrive = async (id: string, then: () => void) => {
    try { if (await bring(id)) then(); } catch (e) {
      console.error(e); ui.say('The next dog could not get here. Trying again.', true, 3500); setTimeout(() => { if (wanted === id) void arrive(id, then); }, 4000);
    }
  };
  const setMode = (m: typeof mode) => { mode = m; document.body.dataset.mode = m; };
  const use = (s: Step) => {
    tool = s; for (const k of ALL_STEPS) tools[k].visible = k === s;
    paw = dog.give = -1; $('nail').hidden = true; showWater(); lingering = hotFor = fastFor = 0;
    ui.showTool(s, groom?.current ?? null); guide();
  };
  /** The temperature only matters while there is soap to rinse out. */
  const showWater = () => { $('water').hidden = !groom || tool !== 'rinse' || groom.current !== 'rinse'; };
  const guide = () => {
    if (mode === 'free') return ui.coach(tool === 'nails' ? 'Tap a glowing paw to clip its nails.' : `Drag on ${dog.breed.pet} to use the tool. Drag beside ${dog.breed.pet} to turn.`);
    if (!groom) return;
    const now = groom.current;
    ui.coach(!now ? 'Everything on the card is done. Tidy any missed spots, or ring Done.' : now === tool ? STEPS[now].tip : `Next: ${STEPS[now].card.toLowerCase()}. Pick the ${STEPS[now].tool.toLowerCase()}.`);
  };

  const goHome = () => {
    groom = null; paused = true; setMode('home'); sound.working(null); dog.arrive({ knots: false, dirt: false, grown: false }); dog.sitting = true;
    ui.home(save.day, save.days[save.day], () => { sound.wake(); openDay(save.day); }, () => { sound.wake(); playFree(); });
  };
  const openDay = (d: number) => { day = d; queue = dayOf(d); turnNo = 0; tally = []; nextDog(); };
  const nextDog = () => {
    const visit = queue[turnNo];
    groom = null; paused = true; setMode('home'); ui.shut();
    void arrive(visit.dog, () => {
      dog.arrive({ knots: visit.steps.includes('brush'), dirt: visit.steps.includes('wash'), grown: visit.steps.includes('trim') });
      if (queue[turnNo + 1]) void fetchDog(queue[turnNo + 1].dog).catch(() => {});
      dog.sitting = true; idleIn = 2.5;
      ui.careCard(visit, dog.breed, `Day ${day}, dog ${turnNo + 1} of ${queue.length}`, save.best[visit.dog], () => {
        sound.wake(); sound.bell(); ui.shut(); stand(); before = photo();
        groom = new Groom(visit, hear); paused = false; share = 0; setMode('groom'); ui.showTreats(groom.treats); use(groom.current!); refresh();
      }, goHome);
    });
  };
  const playFree = (id = dog.breed.id) => {
    ui.shut(); groom = null;
    void arrive(id, () => { setMode('free'); paused = false; dog.arrive({ knots: true, dirt: true, grown: false }); use(dog.coat.knots ? 'brush' : 'wash'); for (const b of $('list').children) b.setAttribute('aria-current', String((b as HTMLElement).dataset.id === id)); });
  };
  const finish = () => {
    if (!groom) return;
    const g = groom, s = score(g, polish(g.visit.steps), Math.min(1, share)), id = dog.breed.id; groom = null; g.over = true; paused = true; hold = 'idle'; pointers.clear(); sound.working(null); sound.chime(s.paws >= 4 ? undefined : [523, 587]); $('water').hidden = $('nail').hidden = true;
    dog.joy = s.paws >= 3 ? 1 : 0.3; dog.temper = 0; turn = 0.55; turnGoal = null; zoom = 1; zoomGoal = null; lift = 0.16;
    const record = s.total > (save.best[id] ?? -1); if (record) save.best[id] = s.total;
    tally.push({ name: dog.breed.pet, total: s.total, paws: s.paws });
    const isLast = ++turnNo >= queue.length, sum = tally.reduce((t, x) => t + x.total, 0), dayRecord = isLast && sum > (save.days[day] ?? -1);
    if (isLast) { if (dayRecord) save.days[day] = sum; save.day = Math.max(save.day, day + 1); }
    store(save);
    stand(); const after = photo(); setMode('home');
    // Every dog has its own way of saying thank you.
    if (s.paws >= 4) setTimeout(() => { if (paused) perform(HOWLERS.has(dog.breed.id) ? 'howl' : 'bow'); }, 500);
    idleIn = 5; dog.sitting = s.paws < 4;
    ui.result(dog.breed, s, [before, after], record, [...g.mistakes], isLast ? 'See how the day went' : 'Next dog', isLast ? () => ui.dayEnd(day, tally, dayRecord, () => openDay(day + 1), goHome) : nextDog);
  };
  /** Gets the dog back on its feet at once, for a photo. */
  const stand = () => { dog.settle(); dog.sitting = false; dog.give = -1; dog.thump = 0; for (let i = 0; i < 24; i++) dog.update(0.05); };
  /** One natural movement, with its sound. */
  const perform = (what: Act) => {
    const size = dog.breed.scale; dog.act(what);
    if (what === 'howl') sound.howl(size); else if (what === 'yawn') sound.yawn(size); else if (what === 'sneeze') sound.sneeze(size);
    else if (what === 'sniff') sound.sniff(); else if (what === 'tap') sound.tap(7, 0.185, 0.1); else if (what === 'scratch') sound.tap(15, 0.137, 0.35);
  };
  /** What a dog gets up to when nobody is touching it. */
  const potter = () => {
    const mood = groom?.state ?? 'happy', list: Act[] = mood === 'happy' ? ['yawn', 'scratch', 'stretch', 'sneeze', 'sniff', 'paw', 'tap', 'bow', 'lick'] : ['yawn', 'scratch', 'sniff', 'lick', 'shake'];
    if (mood === 'happy' && HOWLERS.has(dog.breed.id)) list.push('howl');
    // A sitting dog does sitting things.
    const fit = dog.sitting ? list.filter(a => !['bow', 'stretch', 'tap'].includes(a)) : list;
    perform(fit[Math.floor(Math.random() * fit.length)]);
  };
  /** A small square picture of the dog as it is now. */
  const photo = () => {
    const shown = hand.visible; hand.visible = false; bits.clear(); for (const r of rings) r.visible = false;
    const was = zoom; zoom = near(); aim(); zoom = was; renderer.render(scene, camera); hand.visible = shown;
    const c = document.createElement('canvas'), w = view.width, h = view.height, side = Math.min(w, h * 0.8); c.width = c.height = 360;
    c.getContext('2d')!.drawImage(view, (w - side) / 2, clamp(h * 0.44 - side / 2, 0, h - side), side, side, 0, 0, 360, 360);
    return c.toDataURL('image/jpeg', 0.85);
  };

  // Progress and reactions
  const amount = (s: Step): number => {
    const c = dog.coat;
    switch (s) {
      case 'brush': return c.knots ? 1 - c.left / c.knots : 1;
      case 'wash': return c.cover('suds');
      case 'rinse': return 1 - c.cover('suds');
      case 'dry': return 1 - c.cover('wet');
      case 'trim': return 1 - c.trim().long;
      case 'cream': return c.cover('cream');
      case 'nails': return nails.filter(Boolean).length / 4;
    }
  };
  /** How spotless the dog is for the jobs on its card. Near enough to perfect counts as perfect. */
  const polish = (steps: readonly Step[]) => {
    const c = dog.coat, near = (x: number) => clamp(x / 0.94, 0, 1);
    const marks = steps.map(s => s === 'wash' ? 1 - Math.min(1, c.cover('dirt') * 4) : s === 'rinse' ? near(groom!.done.has('wash') ? amount(s) : 0) : s === 'dry' ? near(groom!.done.has('wash') ? amount(s) : 0) : s === 'trim' ? near(clamp(amount(s) - c.trim().short * 4, 0, 1)) : near(amount(s)));
    return marks.reduce((t, m) => t + m, 0) / marks.length;
  };
  const refresh = () => {
    if (!groom) return;
    const now = groom.current;
    if (now) { const a = amount(now); share = clamp(now === 'rinse' ? 1 - (1 - a) / 0.85 : a, 0, 1) / DONE[now]; groom.progress(now, a); }
    if (!groom) return;
    ui.showSteps(groom.visit.steps, groom.done, groom.current, Math.min(1, share)); ui.showMood(groom.mood, groom.state); ui.showClock(groom.left);
  };
  const celebrate = (at: THREE.Vector3, n = 6) => { for (let i = 0; i < n; i++) bits.spawn('heart', at, new THREE.Vector3(0, 0.3, 0.4)); };
  const above = () => dog.group.localToWorld(new THREE.Vector3(0, dog.breed.eye[1] + 0.25, 0.4));
  function hear(e: Event) {
    const size = dog.breed.scale;
    if (e.kind === 'bark') { sound.bark(size); dog.act('bark'); ui.say(e.text); }
    else if (e.kind === 'growl') { sound.growl(size); dog.settle(); dog.thump = 0; ui.hush(); navigator.vibrate?.([40, 50, 40]); }
    else if (e.kind === 'calm') { ui.say(`Good call. ${dog.breed.pet} has settled.`, false, 1600); idleIn = 3; }
    else if (e.kind === 'bite') {
      sound.snap(size); dog.act('snap'); ui.say(e.text, true, 3200); navigator.vibrate?.(160); jolt = 0.6; ui.flash();
      // The tool is knocked out of your hand.
      hold = 'idle'; last = null; paw = dog.give = -1; $('nail').hidden = true;
    }
    else if (e.kind === 'mood') { if (e.mood === 'uneasy') dog.act('lick'); }
    else if (e.kind === 'time') { ui.say('Time is up!'); finish(); }
    else if (e.kind === 'step') {
      sound.chime(); celebrate(above());
      if (e.step === 'rinse') { dog.act('shake'); dog.coat.shake(0.25); for (let i = 0; i < 26; i++) bits.throw('drop', above().add(new THREE.Vector3(0, -0.6 * size, 0)), new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 2.4, (Math.random() - 0.5) * 4), 0.09, 0.8, 5); }
      if (e.step === 'dry') setTimeout(() => { if (!dog.busy && hold !== 'work') perform('sneeze'); dog.act('shake'); dog.nudge(3); }, 250);
      setTimeout(() => { if (groom) { showWater(); guide(); } }); ui.showTool(tool, groom?.current ?? null);
    }
  }

  // Nails: tap a paw, then clip in the green
  function pickPaw() {
    const rect = view.getBoundingClientRect(); let best = 64, found = -1;
    dog.paws().forEach((p, i) => {
      if (nails[i]) return;
      const q = p.project(camera), d = Math.hypot((q.x - cursor.x) * rect.width / 2, (q.y - cursor.y) * rect.height / 2);
      if (d < best) { best = d; found = i; }
    });
    if (found < 0) return false;
    if (groom && !groom.allows('nails')) return true;
    dog.settle(); dog.sitting = false; dog.give = found; paw = found; sweep = 0; $('nail').hidden = false; return true;
  }
  $('snip').onclick = () => {
    if (paw < 0 || paused) return;
    if (groom && !groom.touch(0.5)) return;
    const at = dog.paws()[paw], x = mark(); sound.clip();
    if (x > 0.72) groom ? groom.mistake('Cut a nail too short', 22, 'Too short! Clip before the red.') : ui.say('Too short! Clip before the red.');
    else if (x < 0.46) ui.say('Still a little long. Try again.');
    else { nails[paw] = true; groom?.soothe(3); celebrate(at, 3); sound.chime([784]); paw = dog.give = -1; $('nail').hidden = true; refresh(); }
  };
  /** Marker position, sweeping back and forth. Sore hands make it jumpier. */
  const mark = () => 0.5 - 0.5 * Math.cos(sweep * 2.3 / (groom?.speed ?? 1));
  const setHeat = (by: number) => { heat = clamp(heat + by, 0.02, 0.98); };
  $('cooler').onclick = () => setHeat(-0.1); $('warmer').onclick = () => setHeat(0.1);

  const giveTreat = () => { if (!groom || paused || !groom.treat()) return; sound.munch(); dog.act('munch'); setTimeout(() => { if (!paused && hold !== 'work') perform('tap'); }, 1500); celebrate(above(), 4); ui.showTreats(groom.treats); ui.say(`${dog.breed.pet} loved that.`, false, 1500); };
  $('treat').onclick = giveTreat; $('bell').onclick = () => { if (groom && !paused) { sound.bell(); finish(); } };
  $('again').onclick = () => { dog.arrive({ knots: true, dirt: true, grown: tool === 'trim' }); nails = [false, false, false, false]; };
  $('leave').onclick = goHome;
  const showMute = () => { sound.mute(save.mute); $('sound').textContent = save.mute ? 'Sound off' : 'Sound on'; $('sound').setAttribute('aria-pressed', String(!save.mute)); };
  $('sound').onclick = () => { save.mute = !save.mute; sound.wake(); showMute(); store(save); }; showMute();
  ui.buildTray(s => { if (!paused) use(s); });
  $('sheet').addEventListener('cancel', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (paused || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowLeft') spin(-Math.PI / 4); else if (e.key === 'ArrowRight') spin(Math.PI / 4);
    else if (+e.key >= 1 && +e.key <= ALL_STEPS.length) use(ALL_STEPS[+e.key - 1]); else if (e.key === 't') giveTreat();
  });

  // Choosing a dog to play with
  const list = $('list'), panel = $<HTMLDialogElement>('dogs');
  for (const b of dogs) {
    const item = document.createElement('button'), name = document.createElement('b'), kind = document.createElement('span');
    name.textContent = b.pet; kind.textContent = `${b.name}, ${ui.inches(b.height)}`; item.dataset.id = b.id; item.append(name, kind); item.onclick = () => { panel.close(); playFree(b.id); }; list.append(item);
  }
  $('pick').onclick = () => panel.showModal(); $('close').onclick = () => panel.close();
  panel.addEventListener('click', e => { if (e.target === panel) panel.close(); });

  /** One moment of a tool touching the dog. Returns whether it did useful work. */
  function work(dt: number, at: THREE.Vector3, out: THREE.Vector3) {
    const here = over!.point, c = dog.coat, move = last ? here.clone().sub(last) : new THREE.Vector3(), travel = move.length(), pace = groom?.speed ?? 1;
    if (tool === 'nails') return false;
    if (travel > 0.02 || tool !== 'brush') { if (groom && !groom.allows(tool)) { hold = 'idle'; return false; } }
    const size = dog.reach * (groom?.area ?? 1), from = last ?? here; last = here.clone();
    if (travel > 1.2) return false;
    strokes += travel;
    if (tool === 'brush') {
      if (travel < 0.004) return false;
      // A fast stroke still brushes everywhere it passed.
      const n = Math.min(8, Math.ceil(travel / 0.09)), dir = move.clone().normalize().toArray(), done: number[] = []; let removed = 0;
      for (let i = 1; i <= n; i++) { const r = c.brush(dog.shape, from.clone().addScaledVector(move, i / n).toArray(), dir, travel / n * pace, size); removed += r.removed; done.push(...r.done); }
      for (let f = removed * 0.09 + travel * 0.5; Math.random() < f; f--) bits.spawn('fluff', at, out.clone().multiplyScalar(0.7));
      // Pulling a knot quickly hurts. Judged by how fast the hand moves, whatever the size of the dog.
      fastFor = groom && removed > 0.25 && travel / dt > 4.2 * Math.max(1, near() / zoom) ? fastFor + dt : Math.max(0, fastFor - dt * 0.5);
      if (fastFor > 0.32) { fastFor = 0; groom!.mistake('Brushed too fast over a knot', 16, 'Ow! Go slowly over knots.'); }
      if (done.length) { celebrate(at); sound.chime([659, 880]); groom?.soothe(4); dog.joy = 1; }
      dog.joy = Math.min(0.8, dog.joy + travel * 0.07);
      return true;
    }
    const n = Math.min(5, Math.max(1, Math.ceil(travel / 0.14))), each = dt / n * pace, r = size * 1.45, spread = new THREE.Vector3();
    const noise = () => Math.random() - 0.5;
    for (let i = 1; i <= n; i++) {
      const p = from.clone().addScaledVector(move, i / n).toArray();
      if (tool === 'wash') c.soap(dog.shape, p, r, each * 5);
      else if (tool === 'rinse') c.rinse(dog.shape, p, r * 1.1, each * 5);
      else if (tool === 'dry') c.dry(dog.shape, p, r * 1.15, each * 3.6);
      else if (tool === 'cream') c.rub(dog.shape, p, r, each * 4);
      else if (tool === 'trim' && c.cut(dog.shape, p, size * 1.05, each * 7) > 0.9 && groom) { hotFor += each; if (hotFor > 2.2) { hotFor = 0; groom.mistake('Cut the coat too short', 14, 'That part is short enough. Move on.'); } }
    }
    if (tool === 'wash' && Math.random() < 0.3) bits.throw('bubble', at.clone().add(spread.set(noise(), noise(), noise()).multiplyScalar(0.25)), new THREE.Vector3(noise() * 0.5, 0.5 + Math.random() * 0.4, 0.3), 0.05 + Math.random() * 0.07, 1.1, -0.1);
    if (tool === 'rinse') for (let i = 0; i < 2; i++) bits.throw('drop', at.clone().addScaledVector(out, 0.28).add(spread.set(noise(), noise(), noise()).multiplyScalar(0.22)), out.clone().multiplyScalar(-1.6).add(new THREE.Vector3(0, -0.4, 0)), 0.07, 0.32, 3);
    if (tool === 'dry') {
      if (Math.random() < 0.4) bits.throw('puff', at.clone().addScaledVector(out, 0.15), out.clone().multiplyScalar(-0.6).add(spread.set(noise(), noise(), 0)), 0.16, 0.4, 0);
      dog.nudge(noise() * 1.6);
      lingering = here.distanceTo(spot) > 0.16 ? (spot.copy(here), 0) : lingering + dt;
      if (lingering > 1.7 && groom) { lingering = 0; groom.mistake('Held the dryer in one place', 15, 'Too hot! Keep the dryer moving.'); }
    }
    if (tool === 'trim' && c.trim().long > 0.02 && Math.random() < 0.35) bits.spawn('fluff', at, out.clone().multiplyScalar(0.5));
    if (tool === 'rinse' && groom?.current === 'rinse') {
      hotFor = heat > 0.64 || heat < 0.36 ? hotFor + dt : 0;
      if (hotFor > 1.1) { hotFor = 0; groom.mistake(heat > 0.5 ? 'Used water that was too hot' : 'Used water that was too cold', 14, heat > 0.5 ? 'Too hot! Cool the water down.' : 'Brr, too cold! Warm the water up.'); }
    }
    dog.joy = Math.min(0.7, dog.joy + dt * 0.2);
    return true;
  }

  /** Little behaviours between and during the work. */
  function live(dt: number, busy: boolean) {
    const calm = !groom || (groom.warning <= 0 && (groom.state === 'happy' || groom.state === 'uneasy'));
    if (hold === 'work' || paw >= 0 || tool === 'nails' && !paused || !calm) idleIn = Math.max(idleIn, 2.5);
    else if ((idleIn -= dt) < 0 && !dog.busy) { idleIn = 5 + Math.random() * 5; potter(); }
    // Now and then the brush finds a spot that makes a back leg thump.
    if (sweetFor > 0) { sweetFor -= dt; dog.thump = busy && calm ? 1 : 0; if (dog.thump) dog.joy = 1; }
    else {
      dog.thump = 0;
      if (busy && (tool === 'brush' || tool === 'wash' || tool === 'dry') && (!groom || groom.state === 'happy') && over!.point.y < dog.breed.eye[1] - 0.25 && (sweetIn -= dt) < 0) {
        sweetIn = 12 + Math.random() * 10; sweetFor = 1.9; groom?.soothe(4); ui.say('You found the good spot!', false, 1700); sound.tap(13, 0.14, 0.15); celebrate(above(), 3);
      }
    }
  }

  const axisX = new THREE.Vector3(), axisY = new THREE.Vector3(), axisZ = new THREE.Vector3(), basis = new THREE.Matrix4(), goalQ = new THREE.Quaternion();
  let lastFrame = performance.now(), paintIn = 0;

  function step(dt: number) {
    // Turning with momentum, or towards an arrow-button goal
    if (turnGoal !== null) {
      const move = (turnGoal - turn) * (1 - Math.exp(-7 * dt)); turn += move; dog.nudge(-move * 1.6);
      if (Math.abs(turnGoal - turn) < 0.002) turnGoal = null;
    } else if (hold !== 'turn') { turn += turnSpeed * dt; turnSpeed *= Math.exp(-4 * dt); }
    if (zoomGoal !== null) { zoom += (zoomGoal - zoom) * (1 - Math.exp(-6 * dt)); if (Math.abs(zoomGoal - zoom) < 0.004) { zoom = zoomGoal; zoomGoal = null; } }
    const closer = isClose(); $('zoom').setAttribute('aria-pressed', String(closer)); $('zoom').classList.toggle('next', !closer && !paused && dog.breed.scale < 0.7);
    jolt = Math.max(0, jolt - dt); aim();

    if (!paused) {
      groom?.tick(dt);
      if (hold === 'work' || (hold === 'idle' && (fresh || Math.abs(turnSpeed) > 0.01) && !phone)) { over = probe(); fresh = false; }
      if (hold === 'turn') over = null;
    } else over = null;
    let busy = false;
    if (over) {
      const at = dog.group.localToWorld(over.point.clone()), pressed = hold === 'work';
      axisY.copy(over.normal).applyQuaternion(dog.group.quaternion);
      axisX.set(0.75, -0.65, 0.35).addScaledVector(axisY, -axisX.dot(axisY)).normalize(); axisZ.crossVectors(axisX, axisY).normalize();
      goalQ.setFromRotationMatrix(basis.makeBasis(axisX, axisY, axisZ));
      const goal = at.clone().addScaledVector(axisY, (pressed ? 0.02 : 0.1) * dog.breed.scale);
      if (!hand.visible) { hand.position.copy(goal); hand.quaternion.copy(goalQ); hand.visible = true; }
      // Sore hands lag behind.
      const grip = groom?.speed ?? 1;
      hand.position.lerp(goal, 1 - Math.exp(-30 * grip ** 3 * dt)); hand.quaternion.slerp(goalQ, 1 - Math.exp(-14 * grip * dt));
      dog.look = at;
      if (pressed && (!groom || tool === 'nails' || groom.touch(dt))) { busy = work(dt, at, axisY.clone()); if (busy) { groom?.soothe(dt * 1.4); dog.lean = clamp(-over.point.x * 2, -1, 1); } }
    } else { hand.visible = false; dog.look = null; last = null; lingering = 0; }
    if (hold !== 'work') { dog.lean = 0; last = null; }
    sound.working(busy && tool !== 'nails' ? tool : null);

    live(dt, busy);
    const warned = groom ? groom.warning : 0; $('warn').hidden = warned <= 0; $('flash').classList.toggle('warn', warned > 0);
    if (warned > 0) $('warn').querySelector('i')!.style.setProperty('--share', `${warned / WARNING * 100}%`);
    if (groom) { dog.temper = warned > 0 ? 1 : groom.state === 'snapping' ? 1 : groom.state === 'upset' ? 0.65 : groom.state === 'uneasy' ? 0.15 : 0; $('bite').hidden = groom.hurt <= 0; if (groom.hurt > 0) $('bite-text').textContent = `Slower hands for ${Math.ceil(groom.hurt)}`; }
    else $('bite').hidden = true;
    if (!busy && !paused) dog.joy += ((groom ? groom.mood / 180 : 0.35) - dog.joy) * (1 - Math.exp(-0.5 * dt));
    if ((measureIn -= dt) < 0) { measureIn = 0.2; refresh(); }

    // Water drifts hotter and colder
    if (!$('water').hidden) { drift += (Math.random() - 0.5) * dt * 0.25; drift = clamp(drift, -0.05, 0.05); if (busy) setHeat(drift * dt); ($('water').querySelector('b') as HTMLElement).style.left = `${heat * 100}%`; }
    if (paw >= 0) { sweep += dt; ($('nail').querySelector('b') as HTMLElement).style.left = `${mark() * 100}%`; }
    const spots = tool === 'nails' && !paused ? dog.paws() : null, pulse = (1 + Math.sin(performance.now() / 180) * 0.08) * dog.breed.scale;
    rings.forEach((r, i) => { r.visible = !!spots && !nails[i]; if (spots) { r.position.copy(spots[i]); r.quaternion.copy(camera.quaternion); r.scale.setScalar(i === paw ? pulse * 1.25 : pulse); } });

    dog.coat.settle(dt);
    if ((paintIn -= dt) < 0 || busy) { dog.paint(); paintIn = 0.15; }
    dog.update(dt); bits.update(dt);
    renderer.render(scene, camera);
  }

  const frame = (now: number) => {
    const real = (now - lastFrame) / 1000; lastFrame = now;
    step(Math.min(real, 0.05));
    if (quality.tick(real)) resize();
    $('speed').textContent = `${quality.fps} frames a second, ${dog.layers} fur layers`;
  };
  scene.add(dog.group); setShadow(dog.breed.feet, dog.breed.scale); hand.scale.setScalar(1); resize(); use('brush'); goHome();
  renderer.setAnimationLoop(frame);
  if (import.meta.env.DEV) Object.assign(window, { game: { renderer, perform, potter, dogs, use, near, quality, resize, step, openDay, playFree, hear, finish, get dog() { return dog; }, get groom() { return groom; }, get nails() { return nails; }, get heat() { return heat; }, set heat(h: number) { heat = h; }, face: (t: number, l = 0.16, z = 1) => { turn = t; lift = l; zoom = z; turnGoal = null; } } });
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
  $('loading').textContent = 'This browser could not start the 3D view. Check your connection and try again, or open the game in another browser.';
}
