/** Best scores and the next shop day, kept in this browser only. */
export interface Save { day: number; best: Record<string, number>; days: Record<string, number>; mute: boolean }
const KEY = 'dog-grooming-shop';

export function load(): Save {
  const fresh: Save = { day: 1, best: {}, days: {}, mute: false };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const scores = (o: unknown) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => Number.isFinite(v))) as Record<string, number>;
    return { day: Number.isInteger(s.day) && s.day > 0 ? s.day : 1, best: scores(s.best), days: scores(s.days), mute: s.mute === true };
  } catch { return fresh; }
}
export function store(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* Private browsing: play on without saving. */ } }
