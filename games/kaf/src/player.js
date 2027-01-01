// Kahraman: yürüyüş, atılma, üç silah, hüner, söz, can
import { PI, TAU, sin, cos, abs, min, max, hypot, atan2, clamp, rnd, chance, adiff, turn, damp, lerp, random, smooth, easeOut, settings } from './core.js';
import { I, eat, rumble } from './input.js';
import { G, B, ev, hurtFoe, sweep, inCircle, inArc, inLine, shoot, puddle, poison, burn, ice, freeze, stagger, blast, zip, bolt, near, nearN, after, stopFor, slowFor, snd, COL, warn } from './combat.js';
import { emit, burst, now, decal, ground, glowAt, dot, text, PT, DT } from './fx.js';
import { room, keep, solid } from './world.js';
import { toGround, shake, cam, U } from './gfx.js';
import { Rig, DEFS } from './models.js';
import { BMAP, val } from './data.js';
import { sfx } from './audio.js';
import { t as tx, X } from './text.js';
const rigs = {};
const ASA = [{ t: .34, h: .1, arc: 1.2, r: 2.75, d: 23, kb: 4.5, mv: 5, s: 1 }, { t: .34, h: .1, arc: 1.2, r: 2.75, d: 23, kb: 4.5, mv: 5, s: -1 }, { t: .52, h: .15, arc: PI, r: 3, d: 40, kb: 11, mv: 7, s: 1, big: 1 }];
const GURZ = [{ t: .66, h: .3, arc: 1.35, r: 3, d: 50, kb: 11, mv: 6, s: 1 }, { t: .86, h: .42, slam: 1, r: 2.1, off: 2, d: 72, kb: 12, mv: 7, s: -1, big: 1 }];
export class Hero {
  constructor(weapon, meta) {
    Object.assign(this, { weapon, meta, x: 0, z: 0, r: .42, ang: -PI / 2, hp: 100, mhp: 100, apples: meta.elma || 0, call: 0, boons: {}, bv: {}, w: {}, akce: (meta.kese || 0) * 40, rer: meta.kulak || 0, st: 'move', at: 0, combo: 0, comboT: 0, inv: 0, dash: 0, dashN: 0, dashT: 0, vx: 0, vz: 0, sp: 0, spcCd: 0, hist: [], aim: -PI / 2, t: 0, ardT: 0, kanT: 0, roseT: 0, shT: 0, gurT: 0, moonA: 0, hits: 0, y: 0, pop: 1, lean: 0, flash: 0 });
    this.mhp = this.hp = 100 + (meta.can || 0) * 10; this.setRig();
  }
  setRig() { for (const k in rigs) rigs[k].mesh.visible = false; this.rig = rigs[this.weapon] ??= new Rig(DEFS['hero_' + this.weapon], { line: .03 }); this.rig.mesh.visible = true; }
  recalc() { this.bv = {}; for (const id in this.boons) { const q = this.boons[id]; this.bv[id] = val(BMAP[id], q.r, q.l); } }
  slip(vx, vz, dt) { // engele dümdüz yürüyünce takılıp kalmasın, yanından kaysın
    const v = hypot(vx, vz); if (v < 1) return; for (const b of room.obs) { const dx = this.x - b.x, dz = this.z - b.z, d = hypot(dx, dz); if (d > b.r + this.r + .05) continue; if ((vx * dx + vz * dz) / v / d < -.5) { const s = -vx * dz + vz * dx >= 0 ? 1 : -1; this.x -= dz / d * s * v * dt * .8; this.z += dx / d * s * v * dt * .8; } }
  }
  get maxDash() { return 1 + (this.meta.carik ? 1 : 0) + (this.boons.poy_dash ? 1 : 0); }
  get speed() { return 6.3 * (1 + this.meta.ayak * .03 + B('poy_yel') / 100); }
  get rate() { return 1 + B('poy_tez') / 100 + (this.w.hafif ? .15 : 0); }
  gain(v) { if (this.boons[this.callId]) this.call = min(100, this.call + v * (1 + this.meta.soz * .15)); }
  get callId() { for (const id in this.boons) if (BMAP[id].slot === 'call') return id; return null; }
  heal(v, quiet) { if (this.dead) return; const o = this.hp; this.hp = min(this.mhp, this.hp + v); const g = this.hp - o; if (g > 0 && (!quiet || g >= 1)) text('+' + (Math.round(g) || 1), this.x, 2.3, this.z, COL.can, .55); if (!quiet) { snd('heal', this.x, .4); burst(this.x, this.z, 8, { t: PT.star, c: COL.can, v: 2, up: 5, life: .7, s: .25, add: .5 }); } ev.hud?.(); }
  // dönen değer: 'pass' mermi geçer, 'hit' değdi
  hit(d, from, o = {}) {
    if (this.dead || G.busy || G.mode === 'bossdead' || G.mode === 'clear' || (!o.dot && (this.inv > 0 || this.dashT > 0)) || this.god) return 'pass'; if (o.dot && this.dashT > 0) return 'pass';
    if (!o.dot && chance(B('sah_kivrak') / 100)) { text(tx(X.dodge), this.x, 2.2, this.z, '#d8ffc0', .45, { word: 1 }); this.inv = .3; return 'pass'; }
    if (!o.dot && B('ay_kalkan') && this.shT <= 0) { this.shT = B('ay_kalkan'); this.inv = .5; text(tx(X.block), this.x, 2.2, this.z, COL.ayaz, .5, { word: 1 }); snd('glass', this.x, .6); decal({ t: DT.shock, x: this.x, z: this.z, r: 2.2, c: COL.ayaz, life: .35, y: .8 }); return 'hit'; }
    d *= (G.R?.edmg || 1) * (1 - B('dev_deri') / 100); if (from?.psn > 0) d *= 1 - B('sah_agir') / 100; if (this.w.c3 && this.st === 'atk') d *= .6; d = max(1, Math.round(d)); this.hp -= d; G.stat.took = (G.stat.took || 0) + d; this.gain(d * .55); this.lastHit = from?.type || this.lastHit; this.flash = .12; text('-' + d, this.x, 2.3, this.z, '#ff6a5a', o.dot ? .5 : .8);
    if (!o.dot) { this.inv = .7; shake(.5); stopFor(.07); snd('hurt', this.x, .9); rumble(.8, 160); burst(this.x, this.z, 9, { t: PT.scrap, c: ['#d8473e', '#fff4dc'], v: 5, up: 4, g: 12, life: .7, s: .2 }); const a = atan2(this.z - (o.z ?? from?.z ?? this.z), this.x - (o.x ?? from?.x ?? this.x)); this.vx = cos(a) * 7; this.vz = sin(a) * 7; if (from && B('gul_beden') && !from.dead) hurtFoe(from, B('gul_beden'), { src: 'pow', col: COL.kritik, kb: 8 }); ev.hurt?.(); } else if (chance(.5)) snd('fire', this.x, .3);
    if (this.hp <= 0) this.fall(); ev.hud?.(); return 'hit';
  }
  fall() {
    if (G.mode === 'bossdead') { this.hp = 1; return; } // son darbe karşılıklıysa masal kahramanındır
    if (this.apples > 0) { this.apples--; this.hp = Math.round(this.mhp * .5); this.inv = 2.2; slowFor(.25, .7); snd('apple'); ev.banner?.(tx(X.apple)); shake(.7); emit({ t: PT.orb, x: this.x, y: 7, z: this.z, vy: -9, life: .7, s: .9, c: '#e8402f' }); blast(this.x, this.z, 4.5, B('anka_dogus') || 20, '#ff5a3c', e => stagger(e, 1), 'fire'); return; }
    this.hp = 0; this.y = 0; this.dead = true; this.deadT = 0; this.st = 'dead'; slowFor(.3, 1.3); ev.onHeroDead?.();
  }
  aimAngle() {
    if (I.hasAim && I.dev === 'kb') { const p = toGround(I.px, I.py); if (p) { let a = atan2(p.z - this.z, p.x - this.x); if (settings.aim) { let b = null, m = .28; for (const e of G.foes) if (!e.dead && !(e.spawn > 0) && !(e.hide > 0)) { const d = hypot(e.x - this.x, e.z - this.z), q = abs(adiff(a, atan2(e.z - this.z, e.x - this.x))); if (d < 11 && q < m * min(1, 4 / d + .25)) { m = q; b = e; } } if (b) a += adiff(a, atan2(b.z - this.z, b.x - this.x)) * .7; } return a; } }
    if (I.ax || I.az) return atan2(I.az, I.ax); const mv = hypot(I.mx, I.mz) > .2, a0 = mv ? atan2(I.mz, I.mx) : this.ang, R = this.weapon === 'yay' ? 13 : 6.5; let b = null, m = 99; for (const e of G.foes) if (!e.dead && !(e.spawn > 0) && !(e.hide > 0)) { const d = hypot(e.x - this.x, e.z - this.z); if (d > R) continue; const q = abs(adiff(a0, atan2(e.z - this.z, e.x - this.x))), s = d + q * (mv ? 2.6 : 1.1); if (s < m) { m = s; b = e; } } return b ? atan2(b.z - this.z, b.x - this.x) : a0;
  }
  // silahın dokunduğuna bütün güçler
  proc(e, src, extra = {}) {
    if (src === 'atk') { if (B('sah_atk')) poison(e, 1, B('sah_atk')); if (B('anka_atk')) burn(e, B('anka_atk')); if (B('ay_atk')) ice(e, 1); if (B('poy_atk')) for (const n of nearN(e.x, e.z, 5, 2, e)) { zip(e.x, e.z, n.x, n.z); hurtFoe(n, B('poy_atk'), { src: 'pow', col: COL.simsek }); } }
    else { if (B('sah_spc')) poison(e, 2, B('sah_spc')); if (B('anka_spc')) burn(e, B('anka_spc')); if (B('ay_spc')) ice(e, 2); if (B('poy_spc')) bolt(e, B('poy_spc')); }
  }
  strike(e, d, src, o) { const dealt = hurtFoe(e, d, { src, x: this.x, z: this.z, ...o }); if (dealt) { this.proc(e, src); burst(e.x, e.z, 4, { t: PT.streak, c: ['#fff6d8', this.edge()], v: 11, up: 2, life: .16, s: .22, len: 4, add: .5, y: 1, dir: o.ang ?? this.ang, arc: .9 }); } return dealt; }
  edge() { return this.boons.anka_atk ? '#ff9a3c' : this.boons.sah_atk ? '#a6ee5a' : this.boons.ay_atk ? '#a8e0ff' : this.boons.gul_atk ? '#ff8fbd' : this.boons.poy_atk ? '#ffee7a' : this.boons.dev_atk ? '#e8b070' : '#ffe9b0'; }
  afterStrike(n, big) { if (!n) return; this.hits++; if (this.sureUsed) this.sure = this.sureUsed = false; stopFor(big ? .075 : .035); shake(big ? .32 : .16); snd(big ? 'hit2' : 'hit', this.x, .8); rumble(big ? .6 : .3, 70); if (B('dev_dag') && this.hits % 6 === 0) { const a = this.ang; blast(this.x + cos(a) * 1.5, this.z + sin(a) * 1.5, 3.2, B('dev_dag'), '#d99a55', null, 'boom'); shake(.4); } }
  quake(x, z) { if (B('dev_spc')) blast(x, z, 2.9, B('dev_spc'), '#d99a55'); if (B('duo_koz')) puddle({ x, z, r: 1.5, l: 3.5, d: B('duo_koz'), own: 1, c: '#ff6a2c', fire: 1, each: e => burn(e, 2) }); }
  start(st) { this.st = st; this.at = 0; this.did = 0; }
  doDash() {
    const mv = hypot(I.mx, I.mz) > .2, a = mv ? atan2(I.mz, I.mx) : this.ang; this.dashA = a; this.ang = a; this.dashT = .19; this.inv = max(this.inv, .24); this.dashN++; this.dashCd = .62; this.start('dash'); this.combo = this.comboT > 0 ? this.combo : 0; snd('dash', this.x, .7); this.dashHit = new Set(); this.ardT = 2; if (B('gul_dash')) this.sure = true;
    burst(this.x, this.z, 7, { t: PT.puff, c: '#fff4dc', v: 4, up: 1.5, life: .35, s: .35, dir: a + PI, arc: .8, y: .3 }); if (B('anka_dash')) blast(this.x, this.z, 2.6, B('anka_dash'), COL.kor, null, 'fire'); if (B('sah_dash')) puddle({ x: this.x, z: this.z, r: 1.6, l: 4, d: B('sah_dash'), own: 1, c: '#7fd13b', each: e => poison(e, 1, 2) }); if (B('ay_dash')) { decal({ t: DT.shock, x: this.x, z: this.z, r: 3, c: COL.ayaz, life: .4 }); sweep(e => inCircle(e, this.x, this.z, 2.6), e => { hurtFoe(e, B('ay_dash'), { src: 'pow', col: COL.ayaz }); ice(e, 2); }); } if (B('poy_dash')) { const n = nearN(this.x, this.z, 5, 3); for (const e of n) { zip(this.x, this.z, e.x, e.z); hurtFoe(e, B('poy_dash'), { src: 'pow', col: COL.simsek }); } if (n.length) snd('zap', this.x, .4); }
  }
  doCall() {
    const id = this.callId; if (!id || this.call < 100) return; this.call = 0; const v = B(id); snd('call'); slowFor(.35, .5); shake(.5); this.inv = max(this.inv, .8); ev.callFx?.(id); const fo = () => G.foes.filter(e => !e.dead && !(e.spawn > 0));
    if (id === 'sah_call') { decal({ t: DT.shock, x: this.x, z: this.z, r: 14, c: COL.zehir, life: .9 }); for (const e of fo()) { poison(e, 5, v); burst(e.x, e.z, 8, { t: PT.puff, c: COL.zehir, v: 3, up: 3, life: .7, s: .35 }); } }
    if (id === 'anka_call') { this.heal(15); for (let i = 0; i < 3; i++) after(i * .35, () => { blast(this.x, this.z, 4.2 + i, v, COL.kor, e => burn(e, 15), 'fire'); shake(.4); }); }
    if (id === 'ay_call') { for (const e of fo()) freeze(e, e.boss ? v * .6 : v); decal({ t: DT.shock, x: this.x, z: this.z, r: 14, c: COL.ayaz, life: .8 }); }
    if (id === 'dev_call') { const n = near(this.x, this.z, 12) || { x: this.x + cos(this.ang) * 3, z: this.z + sin(this.ang) * 3 }, x = n.x, z = n.z; decal({ t: DT.circle, x, z, r: 4, c: '#d99a55', life: .6 }); ev.foot?.(x, z); after(.6, () => { blast(x, z, 4.2, v, '#d99a55', e => stagger(e, 1.5)); shake(1); stopFor(.1); }); }
    if (id === 'gul_call') { this.roseT = v; burst(this.x, this.z, 30, { t: PT.petal, c: ['#ff6fa5', '#ffd0e4', '#d8305f'], v: 8, up: 7, g: 4, life: 1.4, s: .35 }); }
    if (id === 'poy_call') G.torn = { x: this.x, z: this.z, l: 7, d: v, tk: 0 }; ev.hud?.();
  }
  update(dt) {
    this.t += dt; for (const k of ['inv', 'spcCd', 'ardT', 'kanT', 'roseT', 'shT', 'flash', 'comboT', 'dashCd']) if (this[k] > 0) this[k] -= dt; if (!(this.dashCd > 0)) this.dashN = 0; if (this.comboT <= 0 && this.st !== 'atk') this.combo = 0;
    if (this.dead) { this.deadT += dt; this.draw(dt); return; }
    const busy = G.busy, mv = busy ? 0 : min(1, hypot(I.mx, I.mz)), ma = atan2(I.mz, I.mx), sp = this.speed; let vx = 0, vz = 0; this.aimA = this.aimAngle();
    if (!busy) { if (this.st !== 'leap' && I.dashP > 0 && this.dashN < this.maxDash && this.dashT <= 0) { eat('dashP'); this.hold = 0; this.doDash(); } if (I.callP > 0 && this.call >= 100) { eat('callP'); this.doCall(); } }
    if (this.dashT > 0) { this.dashT -= dt; const s = 25 * (this.dashT > .05 ? 1 : .6); vx = cos(this.dashA) * s; vz = sin(this.dashA) * s; if (chance(dt * 60)) emit({ t: PT.scrap, x: this.x, y: rnd(1.4, .4), z: this.z, life: .35, s: .25, c: ['#d8473e', '#f2a93b', '#fff4dc'][(this.t * 50 | 0) % 3], spin: 8 }); if (B('dev_dash')) sweep(e => !this.dashHit.has(e) && inCircle(e, this.x, this.z, .9), e => { this.dashHit.add(e); hurtFoe(e, B('dev_dash'), { src: 'pow', kb: 13, ang: this.dashA, col: '#ffc98a' }); snd('hit', e.x, .6); }); if (this.dashT <= 0) this.start('move'); }
    else if (this.st === 'move') {
      if (mv > .12) { vx = cos(ma) * sp * mv; vz = sin(ma) * sp * mv; this.ang = turn(this.ang, ma, dt * 15); }
      if (!busy) { if (this.hold > 0 || (I.atkP > 0 || I.atk) && !this.thrown) this.attack(); if (I.spcP > 0 && this.spcCd <= 0 && !this.thrown && this.st === 'move') { eat('spcP'); this.special(); } }
    } else this[this.st]?.(dt, mv, ma, v => { vx += v[0]; vz += v[1]; });
    this.vx *= Math.exp(-9 * dt); this.vz *= Math.exp(-9 * dt); this.mvx = vx; this.mvz = vz; this.x += (vx + this.vx) * dt; this.z += (vz + this.vz) * dt; if (solid(this, this.r)) this.slip(vx, vz, dt); keep(this, this.r + .1); this.spd = hypot(vx, vz);
    // sürekli güçler
    if (B('ay_dolunay')) { this.moonA += dt * 2.6; for (let i = 0; i < 2; i++) { const a = this.moonA + i * PI, x = this.x + cos(a) * 2.1, z = this.z + sin(a) * 2.1; dot(PT.orb, x, 1, z, .55, '#cfeaff'); glowAt(x, z, .9, COL.ayaz, .5); for (const e of G.foes) if (!e.dead && !(e.spawn > 0) && !(e.moonT > G.t) && inCircle(e, x, z, .45)) { e.moonT = G.t + .6; hurtFoe(e, B('ay_dolunay'), { src: 'pow', col: COL.ayaz, kb: 2 }); } } }
    if (B('poy_gurler')) { this.gurT += dt; if (this.gurT > 3) { this.gurT = 0; for (const e of nearN(this.x, this.z, 15, 3)) bolt(e, B('poy_gurler')); } }
    if (this.roseT > 0) { glowAt(this.x, this.z, 1.8, COL.kritik, .6); if (chance(dt * 14)) emit({ t: PT.petal, x: this.x + rnd(1, -1), y: .2, z: this.z + rnd(1, -1), vy: 2, life: .8, s: .28, c: '#ff6fa5', spin: 6 }); } if (B('ay_kalkan') && this.shT <= 0) ground(DT.ring, this.x, this.z, .85, COL.ayaz, .5); if (this.sure) glowAt(this.x, this.z, .9, COL.kritik, .5);
    const T = G.torn; if (T) { T.l -= dt; const n = near(T.x, T.z, 20); if (n) { const d = hypot(n.x - T.x, n.z - T.z) || 1; T.x += (n.x - T.x) / d * min(d, 5.5 * dt); T.z += (n.z - T.z) / d * min(d, 5.5 * dt); } for (let i = 0; i < 2; i++) { const h = random() * 3.4, a = random() * TAU, r = .3 + h * .42; emit({ t: i ? PT.streak : PT.scrap, x: T.x + cos(a) * r, y: h, z: T.z + sin(a) * r, vx: -sin(a) * 7, vz: cos(a) * 7, vy: 1, life: .25, s: .3, len: 3, c: ['#ffe868', '#fff', '#a8d8e8'][random() * 3 | 0], add: i ? .5 : 0 }); } glowAt(T.x, T.z, 2, '#ffe868', .35); T.tk -= dt; if (T.tk <= 0) { T.tk = .25; sweep(e => inCircle(e, T.x, T.z, 1.7), e => hurtFoe(e, T.d * .25, { src: 'call', col: COL.simsek })); } if (T.l <= 0) G.torn = null; }
    this.draw(dt);
  }
  attack() {
    if (this.weapon === 'yay') { this.start('bow'); this.ch = 0; this.rdy = 0; I.atkP = 0; return; } const L = this.weapon === 'asa' ? ASA : GURZ; eat('atkP'); this.cur = L[this.combo % L.length]; this.ang = this.aimA; this.start('atk'); snd(this.cur.big || this.weapon === 'gurz' ? 'swing2' : 'swing', this.x, .7, this.weapon === 'gurz' ? .8 : 1);
  }
  // seri vuruş (asa, gürz)
  atk(dt, mv, ma, push) {
    const c = this.cur, R = this.rate; this.at += dt * R; const u = this.at / c.t, rg = c.r * (this.w.a3 ? 1.3 : 1); if (this.at < c.h + .06) push([cos(this.ang) * c.mv * (near(this.x + cos(this.ang), this.z + sin(this.ang), 1) ? .25 : 1), sin(this.ang) * c.mv * (near(this.x + cos(this.ang), this.z + sin(this.ang), 1) ? .25 : 1)]); else if (mv > .2) push([cos(ma) * this.speed * .35, sin(ma) * this.speed * .35]);
    if (!this.did && this.at >= c.h) {
      this.did = 1; const a = this.ang; let n;
      if (c.slam) { const x = this.x + cos(a) * c.off, z = this.z + sin(a) * c.off, go = (x, z, k, d) => { decal({ t: DT.shock, x, z, r: c.r * 1.3 * k, c: this.edge(), life: .35 }); decal({ t: DT.star, x, z, y: .5, r: c.r * k, c: '#fff1d0', life: .2, arc: random() * 6 }); burst(x, z, 9, { t: PT.puff, c: ['#e8d8b0', '#fff4dc'], v: 6, up: 4, life: .5, s: .45, drag: 3, y: .2 }); return sweep(e => inCircle(e, x, z, c.r * k), e => this.strike(e, d, 'atk', { kb: c.kb, big: 1, x, z })); }; n = go(x, z, 1, c.d); shake(.35); snd('boom', x, .5, 1.3); if (this.w.c1) for (let i = 1; i < 4; i++) after(i * .11, () => { go(x + cos(a) * i * 2, z + sin(a) * i * 2, .85, c.d * .5); snd('boom', x, .35, 1.5); }); }
      else { const sw = () => { decal({ t: DT.arc, x: this.x, z: this.z, y: .95, r: rg + .25, ang: a + (c.arc > 3 ? c.s * .5 : 0), arc: min(PI, c.arc + .25), dir: c.s, c: this.edge(), life: c.arc > 3 ? .32 : .22 }); return sweep(e => inArc(e, this.x, this.z, a, c.arc, rg), e => this.strike(e, c.d, 'atk', { kb: c.kb, big: c.big })); }; n = sw(); if (c.big && this.w.a1) after(.16, () => { if (!this.dead) { const k = sw(); this.afterStrike(k, 1); snd('swing2', this.x, .6); } }); }
      this.afterStrike(n, c.big);
    }
    if (u >= 1 || (this.did && u > .62 && (I.atkP > 0 || I.atk)) || (this.did && u > .7 && mv > .3)) { this.combo++; if (this.combo >= (this.weapon === 'asa' ? 3 : 2)) { this.combo = 0; this.comboT = 0; } else this.comboT = .55; if (u < 1 && this.combo === 0 && u < .9) { this.combo = (this.weapon === 'asa' ? 3 : 2) - 1; this.comboT = 0; return; } this.start('move'); if ((I.atkP > 0 || I.atk) && !G.busy) this.attack(); }
  }
  // yay: basılı tut, parlayınca bırak
  bow(dt, mv, ma, push) {
    this.at += dt; const ct = .62 / this.rate / (this.w.b2 ? 1.4 : 1); this.ch = min(1, this.at / ct); this.ang = turn(this.ang, this.aimA, dt * 22); if (mv > .15) push([cos(ma) * this.speed * .5 * mv, sin(ma) * this.speed * .5 * mv]);
    if (this.ch >= 1 && !this.rdy) { this.rdy = this.at; snd('ready', this.x, .5); emit({ t: PT.star, x: this.x + cos(this.ang) * .8, y: 1.2, z: this.z + sin(this.ang) * .8, life: .22, s: 1.3, c: '#fff6c8', add: .8 }); } const perfect = this.rdy && this.at - this.rdy < .2; if (this.ch > .25) { const l = 3 + this.ch * 6; now({ t: DT.line, x: this.x + cos(this.ang) * (l / 2 + .6), z: this.z + sin(this.ang) * (l / 2 + .6), w: l, h: .14, ang: this.ang, c: perfect ? '#fff6c8' : '#ffe2a0', a: .35 * this.ch, life: .02, f: 1 }); }
    const go = !I.atk && this.at > .09 / this.rate; if (!go && !(I.dev !== 'kb' && this.ch >= 1 && this.at - this.rdy > .05)) return; const k = this.ch, a = this.ang, d = perfect ? 74 : 15 + 41 * k * k, sp = 17 + 15 * k, n = perfect && this.w.b1 ? 3 : 1; for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * .2; shoot({ x: this.x + cos(a) * .7, z: this.z + sin(a) * .7, y: 1.05, vx: cos(q) * sp, vz: sin(q) * sp, r: .3 + k * .12, l: 1.1, own: 1, c: perfect ? '#fff3b0' : this.edge(), sz: .3 + k * .22, pierce: perfect || k > .98, d, onHit: (e, s) => { const r = this.strike(e, s.d, 'atk', { kb: 3 + k * 6, x: s.x - s.vx * .05, z: s.z - s.vz * .05, ang: q, big: perfect }); if (r) this.afterStrike(1, perfect); } }); } snd('bow', this.x, .7, 1.2 - k * .3); this.vx -= cos(a) * 2.5 * k; this.vz -= sin(a) * 2.5 * k; this.start('rest'); this.rt = .12 / this.rate; if (perfect) shake(.15);
  }
  rest(dt, mv, ma, push) { this.at += dt; if (mv > .2) push([cos(ma) * this.speed * .7, sin(ma) * this.speed * .7]); if (this.at > this.rt) this.start('move'); }
  special() {
    this.ang = this.aimA; const cd = (this.w.huner ? .75 : 1), a = this.ang; snd('swing2', this.x, .7);
    if (this.weapon === 'asa') { this.spcCd = 1.5 * cd; this.thrown = true; this.start('rest'); this.rt = .2; const s = { x: this.x, z: this.z, a, t: 0, out: 1, d: 0, set: new Map(), stay: this.w.a2 ? 1.1 : .12 }; G.staff = s; }
    if (this.weapon === 'yay') { this.spcCd = 1.7 * cd; for (let i = 0; i < 5; i++) { const q = a + (i - 2) * .17; shoot({ x: this.x + cos(a) * .6, z: this.z + sin(a) * .6, y: 1.05, vx: cos(q) * 20, vz: sin(q) * 20, r: .32, l: .75, own: 1, c: this.edge(), d: 21, home: this.w.b3 ? 5 : 0, onHit: (e, s) => { if (this.strike(e, s.d, 'spc', { kb: 5, x: s.x, z: s.z, ang: q })) { this.afterStrike(1); if (i === 2) this.quake(e.x, e.z); } } }); } snd('bow', this.x, .9); this.vx -= cos(a) * 9; this.vz -= sin(a) * 9; this.start('rest'); this.rt = .22; }
    if (this.weapon === 'gurz') { this.spcCd = 2.4 * cd; let dist = 5.2; if (I.hasAim && I.dev === 'kb') { const p = toGround(I.px, I.py); if (p) dist = clamp(hypot(p.x - this.x, p.z - this.z), 1, 6.2); } else { const n = near(this.x + cos(a) * 3, this.z + sin(a) * 3, 5); dist = n ? clamp(hypot(n.x - this.x, n.z - this.z), 1, 6.2) : 4; } this.start('leap'); this.lx = this.x; this.lz = this.z; const q = { x: this.x + cos(a) * dist, z: this.z + sin(a) * dist }; solid(q, .5); keep(q, .6); this.tx = q.x; this.tz = q.z; }
  }
  leap(dt) { this.at += dt; const u = min(1, this.at / .5); this.inv = max(this.inv, .08); this.x = lerp(this.lx, this.tx, smooth(u)); this.z = lerp(this.lz, this.tz, smooth(u)); this.y = sin(u * PI) * 3.4; if (u >= 1) { this.y = 0; const r = 2.9 * (this.w.c2 ? 1.4 : 1); decal({ t: DT.shock, x: this.x, z: this.z, r: r * 1.3, c: this.edge(), life: .45 }); decal({ t: DT.star, x: this.x, z: this.z, y: .5, r, c: '#fff1d0', life: .24, arc: random() * 6 }); burst(this.x, this.z, 16, { t: PT.puff, c: ['#e8d8b0', '#fff4dc'], v: 9, up: 4, life: .6, s: .5, drag: 3, y: .2 }); const n = sweep(e => inCircle(e, this.x, this.z, r), e => this.strike(e, 64, 'spc', { kb: 12, big: 1 })); this.afterStrike(n, 1); snd('boom', this.x, .8); shake(.55); this.quake(this.x, this.z); this.start('rest'); this.rt = .22; this.inv = .25; } }
  staff(dt) { // fırlatılan asa
    const s = G.staff; if (!s) return; s.t += dt; if (s.out === 1) { const v = 19 * max(.15, 1 - s.d / 7.6); s.x += cos(s.a) * v * dt; s.z += sin(s.a) * v * dt; s.d += v * dt; if (s.d > 6.6) { s.out = 2; this.quake(s.x, s.z); } const q = { x: s.x, z: s.z }; if (keep(q, .2)) { s.x = q.x; s.z = q.z; s.out = 2; this.quake(s.x, s.z); } } else if (s.out === 2) { s.stay -= dt; if (s.stay <= 0) s.out = 3; } else { const d = hypot(this.x - s.x, this.z - s.z); if (d < .9 || this.dead) { G.staff = null; this.thrown = false; snd('tek', this.x, .4); return; } const v = 12 + s.t * 11; s.x += (this.x - s.x) / d * v * dt; s.z += (this.z - s.z) / d * v * dt; }
    const sp = G.t * 26; for (let i = 0; i < 4; i++) { const o = (i - 1.5) * .5; dot(PT.streak, s.x + cos(sp) * o, .95, s.z + sin(sp) * o, .3, '#c2cedd', 1, 0, cos(sp) * .01, 0, sin(sp) * .01, 3); } for (const k of [-1, 1]) dot(PT.orb, s.x + cos(sp) * k * 1.05, .95, s.z + sin(sp) * k * 1.05, .36, '#ffd35e'); ground(DT.shadow, s.x, s.z, 1, '#000', .7); if (chance(dt * 24)) decal({ t: DT.arc, x: s.x, z: s.z, y: .95, r: 1.35, ang: sp, arc: 1.5, dir: 1, c: this.edge(), life: .14 });
    sweep(e => inCircle(e, s.x, s.z, 1.15) && !(s.set.get(e) > G.t), e => { s.set.set(e, G.t + .42); if (this.strike(e, 25, 'spc', { kb: 5, x: s.x, z: s.z })) this.afterStrike(1); });
  }
  draw(dt) {
    const r = this.rig, b = r.b, T = this.t, m = min(1, this.spd / 6.3) * (this.dashT > 0 ? 0 : 1); r.reset(); const s = sin(T * 12.5), w = this.weapon; b.legL.rx = s * .95 * m; b.legR.rx = -s * .95 * m; b.body.y = abs(s) * .08 * m + sin(T * 2.4) * .012; b.body.rx = m * .17; b.body.rz = sin(T * 12.5) * .04 * m; b.head.rx = -m * .1; b.armL.rx = -s * .8 * m; b.armL.rz = -.14; b.hat.rx = -m * .08 + sin(T * 12.5) * .03 * m; b.bag.rx = s * .15 * m;
    const sc = .25 + m * .8 + (this.dashT > 0 ? .5 : 0); b.sA.rx = -.9 + sc * .8 + sin(T * 7) * .1; b.sB.rx = .35 - sc * .1 + sin(T * 7 - 1) * .2; b.sA.ry = sin(T * 5) * .14;
    if (w === 'asa') { b.armR.rx = -.55 + s * .3 * m; b.armR.rz = .2; b.wpn.rx = -1.0 - s * .1 * m; } if (w === 'yay') { b.armR.rx = -.3 + s * .5 * m; b.armR.rz = .18; b.wpn.rx = .5; } if (w === 'gurz') { b.armR.rx = -1.15 + s * .1 * m; b.armR.rz = .12; b.wpn.rx = -1.25; b.wpn.z = -.1; } if (w === 'asa' && this.thrown) { b.wpn.s = .001; b.armR.rx = -1.2; }
    let ang = this.ang, y = this.y, rx = 0;
    if (this.st === 'atk') { const c = this.cur, h = c.h / c.t, u = this.at / c.t, q = u < h ? -easeOut(u / h * .9) * .55 : -.55 + 1.75 * easeOut((u - h) / (1 - h) * 1.7); if (c.slam) { b.armR.rx = u < h ? lerp(-1.2, -3.1, smooth(u / h)) : lerp(-3.1, -.95, easeOut((u - h) * 5)); b.armL.rx = b.armR.rx; b.wpn.rx = u < h ? -.3 : .15; b.body.rx = u < h ? -.3 : .5; y += u < h ? sin(u / h * PI) * .5 : 0; } else { if (c.arc > 3) ang += c.s * (u < h ? -u / h * .7 : -.7 + TAU * easeOut((u - h) / (1 - h) * 1.3) + .7 * min(1, u)); b.body.ry = -c.s * q * 1.35; b.armR.rx = -1.45; b.armR.ry = -c.s * q * .9; b.wpn.rx = w === 'gurz' ? -.05 : 0; b.wpn.ry = -c.s * q * .5; b.armL.rx = -1.1; b.armL.ry = -c.s * q * .6; b.body.rx = .14; b.legL.rx = .45; b.legR.rx = -.45; } }
    if (this.st === 'bow' || (this.st === 'rest' && w === 'yay')) { const k = this.st === 'bow' ? this.ch : .2; b.armR.rx = -1.5; b.wpn.rx = 1.5; b.wpn.z = .04; b.armL.rx = -1.45; b.armL.ry = -.5 - k * .5; b.armL.z = -.16 * k; b.body.ry = .25 * k; } if (this.st === 'leap') { const u = this.at / .5; b.armR.rx = u < .7 ? -3 : lerp(-3, -.9, (u - .7) / .3); b.armL.rx = b.armR.rx; b.wpn.rx = 0; b.legL.rx = b.legR.rx = .8; b.body.rx = -.2 + u * .6; }
    if (this.dashT > 0) { b.body.rx = .62; b.legL.rx = .9; b.legR.rx = -.5; b.armL.rx = .8; } if (this.dead) { const u = min(1, this.deadT * 1.6); rx = -u * PI / 2; b.armL.rz = -u; b.armR.rz = u; }
    if (this.cheer) { b.armL.rx = b.armR.rx = -2.8; b.body.y = abs(sin(T * 8)) * .2; }
    r.place(this.x, y, this.z, ang); r.pop = this.pop; r.sq = this.dashT > 0 ? -.08 : 0; r.F.set(1, this.flash > 0 ? .5 : .95, this.flash > 0 ? .4 : .85, this.flash > 0 ? .7 : this.inv > 0 && this.dashT <= 0 && this.st !== 'leap' && sin(T * 32) > 0 && !G.busy ? .28 : 0); r.update(); if (rx) { r.mesh.rotation.x = rx; } ground(DT.shadow, this.x, this.z, .75 - y * .08, '#000', .85); U.uHero.value.set(this.x, 0, this.z); if (this.spd > 3 && !(this.dashT > 0)) { const q = s > 0; if (q !== this.foot) { this.foot = q; if (chance(.6)) emit({ t: PT.puff, x: this.x, y: .1, z: this.z, vy: .6, life: .3, s: .2, c: '#fff4dc', a: .6 }); snd('step', this.x, .1); } }
  }
}
