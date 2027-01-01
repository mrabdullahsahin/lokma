// Dövüşün ortak kuralları: hasar, hâller, mermiler, yer tehlikeleri, uyarılı saldırılar
import { PI, TAU, sin, cos, abs, min, max, hypot, atan2, clamp, rnd, rint, pick, chance, adiff, lerp, random, floor, round } from './core.js';
import { emit, burst, decal, ground, glowAt, dot, text, PT, DT } from './fx.js';
import { room, keep, solid, depthIn, hideInst } from './world.js';
import { shake, cam } from './gfx.js';
import { sfx } from './audio.js';
import { t, X } from './text.js';
export const G = { t: 0, foes: [], shots: [], haz: [], later: [], picks: [], P: null, R: null, mode: 'title', stop: 0, slow: 1, slowT: 0, boss: null, busy: 0, kills: 0, stat: {} };
export const ev = {}; // onKill, onHeroDead, hud… main bağlar
export const COL = { zehir: '#8be04a', kor: '#ff8a2c', ayaz: '#9fdcff', simsek: '#ffe868', kritik: '#ff7fb0', can: '#7dffb0' };
export const after = (s, fn, e) => { const o = { s, fn, e, on: true }; G.later.push(o); return o; };
export const stopFor = s => { G.stop = max(G.stop, s); };
export const slowFor = (k, s) => { G.slow = k; G.slowT = s; };
const pan = x => clamp((x - cam.x) / 14, -.7, .7);
export const snd = (n, x = cam.x, v = 1, r = 1) => sfx(n, v, r, pan(x));
// ---------- uyarılı saldırı ----------
export function warn(e, d, s, fn) { const q = decal({ ...d, life: s }), id = q.id, o = after(s, fn, e); o.cancel = () => { o.on = false; if (q.id === id) q.on = false; }; o.q = q; if (e) (e.warns ??= []).push(o); return o; }
export const cancelWarns = e => { if (e.warns) { for (const w of e.warns) if (w.on) w.cancel(); e.warns.length = 0; } };
// ---------- düşmana vuruş ----------
const parts = e => e.hits || e.self || (e.self = [e]);
const alive = e => !e.dead && !(e.spawn > 0) && !(e.hide > 0);
export const inCircle = (e, x, z, r) => { for (const p of parts(e)) if (hypot(p.x - x, p.z - z) < r + (p.r ?? e.r)) return true; return false; };
export const inArc = (e, x, z, a, arc, r) => { for (const p of parts(e)) { const dx = p.x - x, dz = p.z - z, d = hypot(dx, dz), pr = p.r ?? e.r; if (d < r + pr && (d < pr + .7 || abs(adiff(a, atan2(dz, dx))) < arc + Math.asin(min(1, pr / max(d, pr))))) return true; } return false; };
export const inLine = (e, x, z, a, len, w) => { const c = cos(a), s = sin(a); for (const p of parts(e)) { const dx = p.x - x, dz = p.z - z, u = dx * c + dz * s, v = abs(-dx * s + dz * c), pr = p.r ?? e.r; if (u > -pr && u < len + pr && v < w / 2 + pr) return true; } return false; };
export const sweep = (test, fn) => { let n = 0; for (const e of G.foes) if (alive(e) && test(e)) { fn(e); n++; } for (const p of room.pots) if (p.hp > 0 && test(p)) { breakPot(p); } return n; };
export function breakPot(p) { p.hp = 0; hideInst(p); snd('die', p.x, .35, 1.7); burst(p.x, p.z, 9, { t: PT.scrap, c: ['#c8683a', '#e39a5c', '#fff1d0'], v: 4, up: 4, g: 14, s: .24, life: .7 }); if (chance(.22)) ev.drop?.('akce', p.x, p.z, 1 + rint(4)); else if (chance(.05)) ev.drop?.('can', p.x, p.z, 4); }
export const hero = () => G.P;
export const B = id => G.P?.bv[id] || 0; // gücün sayısal değeri, yoksa 0
export function hurtFoe(e, dmg, o = {}) {
  if (!alive(e) || e.inv > 0) return 0; const P = G.P, src = o.src; let crit = false;
  if (src && src !== 'dot' && src !== 'env') {
    let m = 1 + P.meta.guc * .05; if (src === 'atk' || src === 'spc') { if (P.w.ors) m += .2; } if (src === 'spc' && P.w.huner) m += .35;
    if (src === 'atk') m += (B('dev_atk') + B('ay_atk')) / 100; if (src === 'spc') m += B('ay_spc') / 100; if (e.burn > 0) m += B('anka_kul') / 100; if (e.ice > 0 || e.frz > 0) m += B('ay_kirilgan') / 100; if (P.hp < P.mhp / 3) m += B('anka_yurek') / 100; if (P.ardT > 0) m += B('poy_ard') / 100; if (e.stag > 0) m += .2;
    let c = (P.w.bile ? 12 : 0) + B('gul_solmaz') + (src === 'atk' ? B('gul_atk') : src === 'spc' ? B('gul_spc') : 0); if (P.roseT > 0 || (B('duo_buz') && e.frz > 0) || o.crit) c = 100; if (src === 'atk' && P.sure) { c = 100; m += B('gul_dash') / 100; P.sureUsed = true; }
    crit = random() * 100 < c; if (crit) m *= 2 + B('gul_keskin') / 100; dmg *= m * rnd(1.06, .94);
  }
  if (e.shell && o.x != null && src !== 'dot' && !(e.stag > 0) && !(e.frz > 0) && e.st !== 'act' && abs(adiff(e.ang, atan2(o.z - e.z, o.x - e.x))) < 1.1) { dmg *= .35; text(t(X.block), e.x, 2, e.z, '#ffe2a0', .42, { word: 1 }); snd('tek', e.x, .8, 1.5); }
  if (e.resist) dmg *= e.resist; dmg = max(1, round(dmg));
  if (e.armor > 0) { e.armor -= dmg; if (e.armor <= 0) { e.armor = 0; stagger(e, .9); snd('glass', e.x, .8, .8); burst(e.x, e.z, 10, { t: PT.star, c: '#ffd35e', v: 7, life: .5, s: .4, add: .6 }); } }
  e.hp -= dmg; e.flash = .09; G.stat.dmg = (G.stat.dmg || 0) + dmg;
  text(dmg, e.x, (e.top || 1.8) + .2, e.z, o.col || (crit ? '#ffd0e4' : '#fff6e0'), crit ? 1.1 : src === 'dot' ? .5 : .76); if (src !== 'dot' && src !== 'call') P.gain(dmg * .028);
  if (crit) { snd('crit', e.x, .55); burst(e.x, e.z, 5, { t: PT.petal, c: ['#ff6fa5', '#ffd0e4'], v: 6, up: 3, g: 7, life: .6, s: .3 }); if (B('gul_kan') && P.kanT <= 0) { P.heal(B('gul_kan'), true); P.kanT = .35; } if (B('duo_gul')) poison(e, 1, B('duo_gul')); }
  if (o.kb && !e.boss) { const a = o.ang ?? atan2(e.z - (o.z ?? P.z), e.x - (o.x ?? P.x)), k = o.kb * (src === 'atk' && B('dev_atk') ? 1.5 : 1) / (e.mass || 1) * (e.armor > 0 ? .25 : 1); e.vx = cos(a) * k; e.vz = sin(a) * k; e.kbT = .35; }
  if (!e.boss && !(e.armor > 0) && !(e.noFl > 0) && src !== 'dot' && (dmg > e.mhp * (e.heavy ? .3 : .1) || o.big)) { e.stun = max(e.stun || 0, e.heavy ? .18 : .28); e.noFl = e.heavy ? 1.6 : .9; if (e.st !== 'act' || !e.heavy) ev.interrupt?.(e); }
  if (e.hp <= 0) kill(e, o); return dmg;
}
export function kill(e, o = {}) {
  if (e.dead) return; if (e.boss && e.onDie && !e.onDie()) return; e.dead = true; e.deadT = 0; cancelWarns(e); if (e.dq && e.dq.id === e.dqi) e.dq.on = false; e.dq = null; G.kills++;
  burst(e.x, e.z, e.boss ? 60 : 13, { t: PT.scrap, c: [...(e.def?.c || ['#fff4dc']), '#fff4dc'], v: e.boss ? 12 : 6, up: e.boss ? 11 : 6, g: 13, life: 1.1, s: .28, y: 1 }); decal({ t: DT.star, x: e.x, z: e.z, y: .8, r: e.boss ? 5 : 1.7, life: .28, arc: random() * 6, c: '#fff1d0' }); snd('die', e.x, .7);
  if (e.psn > 0 && B('sah_sifa')) G.P.heal(B('sah_sifa')); if (e.burn > 0 && B('anka_yangin')) { const n = near(e.x, e.z, 5, e); if (n) { zip(e.x, e.z, n.x, n.z, COL.kor); burn(n, B('anka_yangin')); } } if (e.frz > 0 && B('ay_kis')) blast(e.x, e.z, 3, B('ay_kis'), COL.ayaz, f => ice(f, 2), 'ice');
  ev.onKill?.(e, o);
}
export const near = (x, z, r, not) => { let b = null, m = r; for (const e of G.foes) if (e !== not && alive(e)) { const d = hypot(e.x - x, e.z - z); if (d < m) { m = d; b = e; } } return b; };
export const nearN = (x, z, r, n, not) => G.foes.filter(e => e !== not && alive(e) && hypot(e.x - x, e.z - z) < r).sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z)).slice(0, n);
// ---------- hâller ----------
export function poison(e, n, per) { if (e.dead) return; e.psn = min(5, (e.psn || 0) + n); e.psnP = max(e.psnP || 0, per); e.psnT = 4.5; if (e.psn >= 5 && B('sah_sir') && !(e.sirT > 0)) { e.sirT = 3; blast(e.x, e.z, 2.8, B('sah_sir'), COL.zehir, null, 'poison'); } }
export function burn(e, total) { if (e.dead) return; e.burn = max(e.burn || 0, 0) + total; e.burnT = 3; }
export function ice(e, n) { if (e.dead || e.frz > 0 || e.iceLock > 0) return; e.ice = (e.ice || 0) + n; e.iceT = 4; if (e.ice >= (e.boss ? 9 : 5)) freeze(e, e.boss ? .8 : 1.5); }
export function freeze(e, s) { if (e.dead) return; e.frz = s; e.ice = 0; e.iceLock = s + (e.boss ? 5 : .8); snd('ice', e.x, .7); text(t(X.frozen), e.x, (e.top || 1.8) + .6, e.z, COL.ayaz, .5, { word: 1 }); if (e.burn > 0 && B('duo_kar')) { e.burn = 0; blast(e.x, e.z, 2.8, B('duo_kar'), '#ff5a5a', null, 'fire'); } if (!e.boss) ev.interrupt?.(e); }
export function stagger(e, s) { if (e.boss) return; e.stag = max(e.stag || 0, s); e.stun = max(e.stun || 0, s); ev.interrupt?.(e); }
export function status(e, dt) { // her kare; yavaşlama katsayısını döndürür
  e.tick = (e.tick || 0) + dt; for (const k of ['psnT', 'iceT', 'iceLock', 'stag', 'noFl', 'sirT', 'inv', 'flash', 'kbT']) if (e[k] > 0) e[k] -= dt; if (!(e.psnT > 0)) e.psn = e.psnP = 0; if (!(e.iceT > 0)) e.ice = 0; if (e.frz > 0) { e.frz -= dt; if (e.frz <= 0) snd('glass', e.x, .4, 1.3); }
  if (e.tick >= .5) { e.tick -= .5; if (e.psn > 0) { hurtFoe(e, e.psn * e.psnP * .5 * (e.burn > 0 && B('duo_agu') ? 2 : 1), { src: 'dot', col: COL.zehir }); emit({ t: PT.puff, x: e.x + rnd(.4, -.4), y: 1.4, z: e.z, vy: 1.4, life: .6, s: .2, c: COL.zehir, a: .8 }); } if (e.burn > 0 && !e.dead) { const q = min(e.burn, max(1, Math.round(e.burn / max(1, e.burnT / .5)))); e.burn -= q; e.burnT -= .5; if (e.burn < .5) e.burn = 0; hurtFoe(e, q, { src: 'dot', col: COL.kor }); } }
  if (e.burn > 0 && chance(dt * 16)) emit({ t: PT.flame, x: e.x + rnd(.4, -.4), y: rnd(1.3, .3), z: e.z + .2, vy: 1.6, life: .4, s: .5, c: pick(['#ff8a2c', '#ffc04a']), rot: 0, add: .3 });
  return e.frz > 0 ? 0 : 1 - .08 * min(5, e.ice || 0);
}
export function tint(e) { const F = e.rig.F; if (e.flash > 0) F.set(1, .96, .9, e.boss ? .4 : .85); else if (e.frz > 0) F.set(.55, .85, 1, .62); else if (e.psn > 0) F.set(.35, .8, .2, .06 + .055 * e.psn); else if (e.ice > 0) F.set(.5, .8, 1, .07 * e.ice); else if (e.k > .55 && e.st === 'wind') F.set(1, .35, .25, (e.k - .55) * .7); else F.w = 0; }
// ---------- patlama, şimşek ----------
export function blast(x, z, r, dmg, c, each, s = 'boom', src = 'pow') { decal({ t: DT.shock, x, z, r: r * 1.15, c, life: .4, y: .1, ease: 1 }); decal({ t: DT.star, x, z, y: .7, r: r * .9, c, life: .25, arc: random() * 6 }); burst(x, z, 12, { t: s === 'ice' ? PT.star : s === 'fire' ? PT.flame : PT.puff, c: [c, '#fff'], v: r * 2.6, up: 3, life: .45, s: .4, drag: 3, add: s === 'boom' ? 0 : .4 }); snd(s, x, .6); sweep(e => inCircle(e, x, z, r), e => { hurtFoe(e, dmg, { src, x, z, kb: 6, col: c }); each?.(e); }); }
export function zip(x0, z0, x1, z1, c = COL.simsek) { const n = 5; let px = x0, pz = z0; for (let i = 1; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u) + (i < n ? rnd(.5, -.5) : 0), z = lerp(z0, z1, u) + (i < n ? rnd(.5, -.5) : 0), d = hypot(x - px, z - pz); emit({ t: PT.streak, x: (x + px) / 2, y: 1, z: (z + pz) / 2, vx: (x - px) * .001, vz: (z - pz) * .001, life: .16, s: .34, len: d / .3, c, add: .7 }); px = x; pz = z; } }
export function bolt(e, dmg) { for (let i = 0; i < 4; i++) emit({ t: PT.streak, x: e.x + rnd(.25, -.25), y: 1.2 + i * 2, z: e.z, vy: .001, life: .2, s: .5, len: 4.4, c: COL.simsek, add: .7 }); decal({ t: DT.star, x: e.x, z: e.z, r: 1.3, c: COL.simsek, life: .22, arc: random() * 6 }); snd('zap', e.x, .5); hurtFoe(e, dmg, { src: 'pow', col: COL.simsek }); }
// ---------- mermiler ----------
// {x,z,vx,vz,r,d,l,own,c,pierce,hit:Set,kind,home,onHit,onEnd}
export function shoot(o) { const s = { y: .9, r: .28, l: 3, t: 0, ...o }; if (s.pierce) s.hit = new Set(); G.shots.push(s); return s; }
// havadan düşen: önce yeri işaretler
export function lob(x0, z0, x1, z1, fly, rad, c, fn, e = null, kind = 'orb') { const o = { x: x1, z: z1 }; keep(o, .3); decal({ t: DT.circle, x: o.x, z: o.z, r: rad, life: fly }); G.shots.push({ lob: 1, x0, z0, x1: o.x, z1: o.z, x: x0, z: z0, y: 1.2, t: 0, fly, c, fn: () => fn(o.x, o.z), kind, h: 2.6 + fly * 2 }); }
export function puddle(o) { const h = { r: 1.3, l: 4, d: 8, t: 0, own: 0, tk: 0, seed: random() * 6, ...o }; keep(h, .2); if (G.haz.length > 26) G.haz.shift(); G.haz.push(h); return h; }
const SHOTC = { ok: 1 };
export function worldUpdate(dt) {
  const P = G.P; for (let i = 0; i < G.later.length; i++) { const o = G.later[i]; if (!o.on) { G.later.splice(i--, 1); continue; } o.s -= dt * (o.e?.frz > 0 ? 0 : 1); if (o.s <= 0) { G.later.splice(i--, 1); if (!o.e?.dead) o.fn(); } }
  for (let i = 0; i < G.shots.length; i++) {
    const s = G.shots[i]; s.t += dt; let end = false;
    if (s.lob) { const u = min(1, s.t / s.fly); s.x = lerp(s.x0, s.x1, u); s.z = lerp(s.z0, s.z1, u); s.y = 1.2 * (1 - u) + sin(u * PI) * s.h; if (s.kind === 'kaya') dot(PT.puff, s.x, s.y, s.z, .95, s.c); else dot(PT.orb, s.x, s.y, s.z, .62, s.c); ground(DT.shadow, s.x, s.z, .45, '#000', .8); if (chance(dt * 30)) emit({ t: PT.dot, x: s.x, y: s.y, z: s.z, life: .3, s: .3, c: s.c, add: .6 }); if (u >= 1) { s.fn(); end = true; } }
    else {
      if (s.home) { const n = s.own ? near(s.x, s.z, 9) : P; if (n) { const a = atan2(s.vz, s.vx), b = atan2(n.z - s.z, n.x - s.x), v = hypot(s.vx, s.vz), q = a + clamp(adiff(a, b), -s.home * dt, s.home * dt); s.vx = cos(q) * v; s.vz = sin(q) * v; } }
      if (s.acc) { s.vx *= 1 + s.acc * dt; s.vz *= 1 + s.acc * dt; } s.x += s.vx * dt; s.z += s.vz * dt; s.l -= dt; if (s.l <= 0 || depthIn(s.x, s.z) < -.3) end = true; if (!s.ghost) for (const b of room.obs) if (hypot(b.x - s.x, b.z - s.z) < b.r * .85 + s.r * .5) { end = true; break; }
      if (s.own) { dot(PT.streak, s.x, s.y, s.z, s.sz || .34, s.c, 1, .3, s.vx, 0, s.vz, 5); for (const e of G.foes) if (alive(e) && !s.hit?.has(e) && inCircle(e, s.x, s.z, s.r)) { s.onHit ? s.onHit(e, s) : hurtFoe(e, s.d, { src: s.src || 'atk', x: s.x - s.vx * .1, z: s.z - s.vz * .1, ang: atan2(s.vz, s.vx), kb: s.kb || 3 }); if (s.pierce) s.hit.add(e); else { end = true; break; } } if (!end) for (const p of room.pots) if (p.hp > 0 && hypot(p.x - s.x, p.z - s.z) < p.r + s.r) { breakPot(p); if (!s.pierce) end = true; } }
      else { dot(PT.orb, s.x, s.y, s.z, s.r * 2.5, s.c); glowAt(s.x, s.z, s.r * 3.2, s.c, .35); if (hypot(P.x - s.x, P.z - s.z) < s.r + P.r * .8 && !P.dead) if (P.hit(s.d, s.from, { x: s.x, z: s.z, shot: 1 }) !== 'pass') end = true; }
      if (end) { s.onEnd?.(s); burst(s.x, s.z, 4, { t: PT.dot, c: s.c, v: 4, life: .25, s: .3, add: .6, y: s.y }); }
    }
    if (end) { G.shots.splice(i--, 1); }
  }
  for (let i = 0; i < G.haz.length; i++) { const h = G.haz[i]; h.l -= dt; h.t += dt; h.tk -= dt; if (h.l <= 0) { G.haz.splice(i--, 1); continue; } const gs = min(1, h.t * 4) * min(1, h.l * 2); ground(DT.puddle, h.x, h.z, h.r * gs, h.c, .95, .025, 0, 0, h.seed); if (h.fire && chance(dt * 9)) emit({ t: PT.flame, x: h.x + rnd(h.r * .6, -h.r * .6), y: .25, z: h.z + rnd(h.r * .6, -h.r * .6), vy: 1.2, life: .5, s: .55, c: pick(['#ff8a2c', '#ffc04a']), rot: 0, add: .3 }); else if (chance(dt * 3)) emit({ t: PT.puff, x: h.x + rnd(h.r * .5, -h.r * .5), y: .1, z: h.z + rnd(h.r * .5, -h.r * .5), vy: .8, life: .6, s: .2, c: h.c, a: .7 }); if (h.tk <= 0) { h.tk = .4; if (h.own) { sweep(e => inCircle(e, h.x, h.z, h.r * .85), e => { hurtFoe(e, h.d * .4, { src: 'pow', col: h.c }); h.each?.(e); }); } else if (!P.dead && hypot(P.x - h.x, P.z - h.z) < h.r * .88) P.hit(h.d * .5, h.from, { dot: 1 }); } }
}
// kahramana değen alan saldırıları
export const heroIn = { circle: (x, z, r) => hypot(G.P.x - x, G.P.z - z) < r + G.P.r * .5, arc: (x, z, a, arc, r) => { const dx = G.P.x - x, dz = G.P.z - z, d = hypot(dx, dz); return d < r + G.P.r * .4 && (d < .8 || abs(adiff(a, atan2(dz, dx))) < arc + .08); }, line: (x, z, a, len, w) => { const c = cos(a), s = sin(a), dx = G.P.x - x, dz = G.P.z - z, u = dx * c + dz * s; return u > -.3 && u < len && abs(-dx * s + dz * c) < w / 2 + G.P.r * .5; } };
