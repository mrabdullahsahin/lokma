// Ortak matematik, rastgelelik, kayıt
export const { PI, sin, cos, abs, min, max, floor, ceil, round, sqrt, hypot, atan2, sign, pow, exp, random } = Math;
export const TAU = PI * 2;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - exp(-k * dt));
export const adiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const turn = (a, b, mx) => a + clamp(adiff(a, b), -mx, mx);
export const rnd = (a = 1, b = 0) => b + random() * (a - b);
export const rint = n => floor(random() * n);
export const pick = a => a[floor(random() * a.length)];
export const chance = p => random() < p;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = t => 1 - pow(1 - clamp(t), 3);
export const backOut = t => { t = clamp(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
export const d2 = (a, b) => hypot(a.x - b.x, a.z - b.z);
export const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const shuffle = (a, r = random) => { for (let i = a.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KEY = 'kaf.';
export const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* gizli pencere */ } },
  del(k) { try { localStorage.removeItem(KEY + k); } catch { /* */ } },
};
export const settings = Object.assign({ music: .7, sfx: .8, shake: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1, quality: 'auto', fps: 'auto', numbers: true, aim: true }, store.get('settings', {}));
export const saveSettings = () => store.set('settings', settings);
export const params = new URLSearchParams(location.search);
