// Klavye, fare, oyun kolu, dokunmatik → tek girdi nesnesi
import { clamp, hypot, atan2, min, max, sin, cos, abs, settings } from './core.js';
import { mobile } from './gfx.js';
export const I = { mx: 0, mz: 0, px: 0, py: 0, hasAim: false, ax: 0, az: 0, atk: false, atkP: 0, spcP: 0, dashP: 0, callP: 0, useP: 0, pauseP: 0, dev: mobile ? 'touch' : 'kb', spc: false };
const keys = {}, M = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
const press = k => { I[k + 'P'] = .16; };
export let onDev = () => {}; export const setOnDev = f => onDev = f; const dev = d => { if (I.dev !== d) { I.dev = d; onDev(d); } };
export const blocked = { v: () => false };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const ui = blocked.v(); if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) press('pause'); return; } if (ui) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (e.repeat) return; dev('kb'); if (M[e.code]) keys[M[e.code]] = 1;
  if (e.code === 'Space' || e.code === 'ShiftLeft') press('dash'); if (e.code === 'KeyJ') { I.atk = true; press('atk'); I.hasAim = false; } if (e.code === 'KeyK') { press('spc'); I.hasAim = false; } if (e.code === 'KeyQ' || e.code === 'KeyR' || e.code === 'KeyL') press('call'); if (e.code === 'KeyE' || e.code === 'KeyF' || e.code === 'Enter') press('use');
});
addEventListener('keyup', e => { if (M[e.code]) keys[M[e.code]] = 0; if (e.code === 'KeyJ') I.atk = false; });
// oda ve panel geçişinde basılı yön tuşu unutulmaz; pencere odağı giderse her şey bırakılır
export const release = () => { I.atk = false; I.mx = I.mz = 0; };
addEventListener('blur', () => { release(); for (const k in keys) keys[k] = 0; tm = null; touch.on = false; touch.x = touch.y = 0; touch.show(); });
export function bindCanvas(cv) {
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { tdown(e); return; } dev('kb'); I.px = e.clientX; I.py = e.clientY; I.hasAim = true; if (e.button === 0) { I.atk = true; press('atk'); } if (e.button === 2) press('spc'); });
  addEventListener('pointerup', e => { if (e.pointerType === 'touch') { tup(e); return; } if (e.button === 0) I.atk = false; }); addEventListener('pointercancel', tup);
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') { tmove(e); return; } I.px = e.clientX; I.py = e.clientY; I.hasAim = true; }, { passive: true }); cv.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('contextmenu', e => { if (!e.target.closest?.('input')) e.preventDefault(); });
}
// dokunmatik: sol yarıda parmağın değdiği yerde beliren çubuk
export const touch = { x: 0, y: 0, ox: 0, oy: 0, on: false, show: () => {} }; let tm = null;
function tdown(e) { dev('touch'); if ((tm === null || e.isPrimary) && e.clientX < innerWidth * .55) { tm = e.pointerId; touch.ox = e.clientX; touch.oy = e.clientY; touch.on = true; touch.x = touch.y = 0; touch.show(); } }
function tmove(e) { if (e.pointerId !== tm) return; let x = e.clientX - touch.ox, y = e.clientY - touch.oy; const d = hypot(x, y), m = 52; if (d > m) { touch.ox += x / d * (d - m); touch.oy += y / d * (d - m); x *= m / d; y *= m / d; } touch.x = x / m; touch.y = y / m; touch.show(); }
function tup(e) { if (e.pointerId === tm) { tm = null; touch.on = false; touch.x = touch.y = 0; touch.show(); } }
export const pressBtn = (k, down) => { dev('touch'); I.hasAim = false; if (down) press(k); if (k === 'atk') I.atk = down; };
let gp = [];
export const rumble = (s = .4, ms = 90) => { if (I.dev === 'pad') try { navigator.getGamepads?.()[gi]?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s * .6 }); } catch { /* */ } else if (I.dev === 'touch' && s > .5) try { navigator.vibrate?.(ms / 3); } catch { /* */ } };
let gi = 0; export const padUi = { fn: null };
export function poll(dt) {
  for (const k of ['atkP', 'spcP', 'dashP', 'callP', 'useP', 'pauseP']) if (I[k] > 0) I[k] -= dt;
  let x = (keys.r || 0) - (keys.l || 0), z = (keys.d || 0) - (keys.u || 0); const l = hypot(x, z); if (l > 1) { x /= l; z /= l; } if (touch.on) { const d = hypot(touch.x, touch.y); if (d > .16) { const k = min(1, (d - .1) / .6) / d; x = touch.x * k; z = touch.y * k; } }
  const L = navigator.getGamepads?.() || []; let P = null; for (let i = 0; i < L.length; i++) if (L[i]?.connected && L[i].mapping === 'standard') { P = L[i]; gi = i; break; }
  I.pad = !!P; if (P) { const a = P.axes, b = P.buttons, d = hypot(a[0], a[1]), now = b.map(q => q.pressed), hit = i => now[i] && !gp[i]; if (d > .22 || now.some(Boolean) || hypot(a[2], a[3]) > .4) dev('pad'); if (I.dev === 'pad') { I.hasAim = false; if (padUi.fn?.(hit, a, dt)) { gp = now; I.mx = I.mz = 0; return; } if (d > .22) { x = a[0]; z = a[1]; } else if (now[12] || now[13] || now[14] || now[15]) { x = now[15] - now[14]; z = now[13] - now[12]; } const r = hypot(a[2], a[3]); I.ax = r > .35 ? a[2] : 0; I.az = r > .35 ? a[3] : 0; I.atk = now[2] || now[7]; if (hit(2) || hit(7)) press('atk'); if (hit(3) || hit(6)) press('spc'); if (hit(0) || hit(4)) press('dash'); if (hit(5)) press('call'); if (hit(1)) press('use'); if (hit(9)) press('pause'); } gp = now; }
  I.mx = x; I.mz = z;
}
export const eat = k => { const v = I[k] > 0; I[k] = 0; return v; };
