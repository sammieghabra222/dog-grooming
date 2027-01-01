import { ALL_STEPS, STEPS, TEMPERS } from './game/rules.ts';
import type { Mood, Score, Step, Visit } from './game/rules.ts';
import type { Breed } from './dogs/types.ts';
import { CARE } from './game/visits.ts';

export const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const ICONS: Record<Step | 'treat' | 'paw', string> = {
  brush: '<ellipse cx="11" cy="12" rx="8" ry="5.500"/><path d="M19 13l9 5M6 18v4M10 19v4M14 18.500v4"/>',
  wash: '<path d="M10 11h12v14a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3zM13 11V7h6v4M16 7V4h-5"/><circle cx="26" cy="9" r="2"/><path d="M13 18h6"/>',
  rinse: '<path d="M6 13a10 8 0 0 1 20 0zM16 5V2M9 18v3M16 18v3M23 18v3M12 24v3M20 24v3"/>',
  dry: '<path d="M5 7h13a5.500 5.500 0 0 1 0 11H5zM14 18l2 9h5l-2-9M25 9h4M25 13h4M25 17h4"/>',
  trim: '<circle cx="8" cy="24" r="4"/><circle cx="24" cy="24" r="4"/><path d="M10.500 21L23 4M21.500 21L9 4"/>',
  nails: '<path d="M4 27c0-9 4-13 9-13s7 4 7 9v4zM20 20l8-9M20 24l9-5M9 27v-4M14 27v-4"/>',
  cream: '<circle cx="16" cy="16" r="6"/><path d="M16 3v3M16 26v3M3 16h3M26 16h3M7 7l2 2M23 23l2 2M25 7l-2 2M9 23l-2 2"/>',
  treat: '<path d="M10 13.500a4 4 0 1 1 1-6 4 4 0 0 1 2 5l6.500 6.500a4 4 0 1 1 1 6.500 4 4 0 1 1-6-1.500l-6-6.500"/>',
  paw: '<ellipse cx="16" cy="21" rx="7" ry="6"/><circle cx="6.500" cy="14" r="3"/><circle cx="12.500" cy="8" r="3.200"/><circle cx="19.500" cy="8" r="3.200"/><circle cx="25.500" cy="14" r="3"/>',
};
export const icon = (k: keyof typeof ICONS) => `<svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[k]}</svg>`;
const el = (tag: string, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };

/** The row of tools along the bottom. */
export function buildTray(pick: (s: Step) => void) {
  const tray = $('tray');
  for (const s of ALL_STEPS) {
    const b = el('button', '', 'tool') as HTMLButtonElement; b.innerHTML = icon(s); b.dataset.tool = s; b.title = STEPS[s].tool; b.setAttribute('aria-label', STEPS[s].tool);
    b.onclick = () => pick(s); tray.append(b);
  }
  $('treat').innerHTML = `${icon('treat')}<b id="treats"></b>`;
}
export function showTool(tool: Step, next: Step | null) {
  for (const b of $('tray').children as Iterable<HTMLElement> & HTMLCollection) {
    b.setAttribute('aria-pressed', String(b.dataset.tool === tool)); b.classList.toggle('next', b.dataset.tool === next && next !== tool);
  }
}

export function showSteps(steps: readonly Step[], done: ReadonlySet<Step>, now: Step | null, share: number) {
  const list = $('steps');
  if (list.childElementCount !== steps.length || [...list.children].some((c, i) => (c as HTMLElement).dataset.step !== steps[i])) {
    list.replaceChildren(...steps.map(s => { const li = el('li'); li.dataset.step = s; li.innerHTML = `${icon(s)}<span>${STEPS[s].card}</span>`; return li; }));
  }
  steps.forEach((s, i) => {
    const li = list.children[i] as HTMLElement, state = done.has(s) ? 'done' : s === now ? 'now' : 'later';
    li.className = state; li.style.setProperty('--share', `${Math.round((done.has(s) ? 1 : s === now ? share : 0) * 100)}%`);
    if (s === now) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
}
const MOODS: Record<Mood, string> = { happy: 'Happy', uneasy: 'Uneasy', upset: 'Upset', snapping: 'About to snap' };
export function showMood(mood: number, state: Mood) { const m = $('mood'); m.dataset.mood = state; m.style.setProperty('--mood', `${mood}%`); const t = $('mood-word'); if (t.textContent !== MOODS[state]) t.textContent = MOODS[state]; }
export function showClock(left: number) { const c = $('clock'), s = Math.ceil(left), t = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (c.textContent !== t) c.textContent = t; c.classList.toggle('late', s <= 15); }
export function showTreats(n: number) { $('treats').textContent = String(n); $('treat').toggleAttribute('disabled', !n); }

export const inches = (n: number) => `${n} in`;
export const sizeOf = (b: Breed) => `${b.height} inches tall, ${b.weight} lb`;

let hide = 0;
export function say(text: string, loud = false, time = 2600) {
  const s = $('say'); s.textContent = text; s.classList.toggle('loud', loud); s.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => s.classList.remove('on'), time) as unknown as number;
}
/** Clears the bubble at once, to make room for something urgent. */
export function hush() { clearTimeout(hide); $('say').classList.remove('on'); }
export function flash() { const f = $('flash'); f.classList.remove('bite'); void f.offsetWidth; f.classList.add('bite'); }
export const coach = (text: string) => { const c = $('hint'); if (c.textContent !== text) c.textContent = text; c.hidden = !text; };

function paws(n: number) { const p = el('div', '', 'paws'); p.setAttribute('role', 'img'); p.setAttribute('aria-label', `${n} out of 5 paws`); p.innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}">${icon('paw')}</i>`).join(''); return p; }
function open(...parts: (HTMLElement | null)[]) { const d = $<HTMLDialogElement>('sheet'); d.replaceChildren(...parts.filter(p => p !== null)); if (!d.open) d.showModal(); d.scrollTop = 0; return d; }
export function shut() { const d = $<HTMLDialogElement>('sheet'); if (d.open) d.close(); }
function button(text: string, go: () => void, quiet = false) { const b = el('button', text, quiet ? 'quiet' : 'go') as HTMLButtonElement; b.onclick = go; return b; }
const row = (...b: HTMLElement[]) => { const r = el('div', '', 'row'); r.append(...b); return r; };

export function home(day: number, best: number | undefined, begin: () => void, free: () => void) {
  open(el('h1', 'Dog grooming shop'), el('p', 'Five dogs are booked in today. Follow each care card, keep them calm, and beat the clock.'),
    best === undefined ? null : el('p', `Your best for day ${day} is ${best} out of 500.`, 'best'), row(button(`Open for day ${day}`, begin), button('Play with the dogs', free, true)));
}
export function careCard(v: Visit, b: Breed, place: string, best: number | undefined, begin: () => void, leave: () => void) {
  const steps = el('ol', '', 'care'), t = TEMPERS[v.temper], temper = el('p', '', `temper ${v.temper}`);
  steps.innerHTML = v.steps.map(s => `<li>${icon(s)}<span>${STEPS[s].card}</span></li>`).join('');
  temper.append(el('b', t.name), ` ${t.note}`);
  open(el('p', place, 'place'), el('h2', b.pet), el('p', b.name, 'kind'), el('p', sizeOf(b), 'size'), temper, el('p', CARE[v.dog].why), steps,
    el('p', `You have ${Math.floor(v.time / 60)}:${String(v.time % 60).padStart(2, '0')}.${best === undefined ? '' : ` Your best with ${b.pet} is ${best}.`}`), row(button('Start grooming', begin), button('Close the shop', leave, true)));
}
export function result(b: Breed, s: Score, photos: string[], record: boolean, slips: [string, number][], more: string, next: () => void) {
  const table = el('ul', '', 'parts');
  for (const p of s.parts) { const li = el('li'), bar = el('i'); bar.style.setProperty('--share', `${p.points / p.of * 100}%`); li.append(el('b', p.name), el('span', `${p.points} of ${p.of}`), bar, el('small', p.why)); table.append(li); }
  const pics = el('div', '', 'photos');
  photos.forEach((src, i) => { const f = el('figure'), img = new Image(); img.src = src; img.alt = `${b.pet} ${i ? 'after' : 'before'} grooming`; f.append(img, el('figcaption', i ? 'After' : 'Before')); pics.append(f); });
  const notes = slips.length ? el('p', `What upset ${b.pet}: ${slips.map(([w, n]) => n > 1 ? `${w.toLowerCase()} (${n} times)` : w.toLowerCase()).join('; ')}.`) : null;
  const total = el('p', '', 'total'); total.append(el('b', String(s.total)), record ? ` points. Your best yet with ${b.pet}!` : ' points');
  open(el('h2', s.paws >= 4 ? `${b.pet} looks fantastic!` : s.paws === 3 ? `${b.pet} looks better` : `${b.pet} still needs some care`), paws(s.paws), total, pics, table, notes, row(button(more, next)));
}
export function dayEnd(day: number, scores: { name: string; total: number; paws: number }[], record: boolean, next: () => void, leave: () => void) {
  const list = el('ul', '', 'day'), total = scores.reduce((t, s) => t + s.total, 0);
  for (const s of scores) { const li = el('li'); li.append(el('b', s.name), paws(s.paws), el('span', String(s.total))); list.append(li); }
  const sum = el('p', '', 'total'); sum.append(el('b', String(total)), ` out of 500${record ? `. Your best for day ${day}!` : ''}`);
  open(el('h2', `Day ${day} is done`), sum, list, row(button(`Open for day ${day + 1}`, next), button('Back to the start', leave, true)));
}
