// Parçacık, yer işareti ve hasar sayıları: hepsi sabit havuz, üç çizim çağrısı
import { T, scene, U, Q, camera } from './gfx.js';
import { rnd, random, TAU, sin, cos, min, max, floor, clamp, hypot, settings, PI } from './core.js';
const quad = new T.PlaneGeometry(1, 1), col = new T.Color();
const C = {}; export const rgb = c => C[c] ??= new T.Color(c).toArray();
const BLEND = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const inst = (n, attrs) => { const g = new T.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); const o = {}; for (const [k, s] of Object.entries(attrs)) { const a = new T.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); o[k] = a; } g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); return [g, o]; };
const flush = (g, o, n) => { g.instanceCount = n; for (const k in o) { const a = o[k]; a.clearUpdateRanges(); if (n) { a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } } };

// ---------- parçacık ----------
export const PT = { dot: 0, streak: 1, scrap: 2, petal: 3, orb: 4, ring: 5, puff: 6, star: 7, ink: 8, flame: 9, bar: 10 };
const NP = 900, p = []; for (let i = 0; i < NP; i++) p.push({}); let np = 0;
const [pg, pa] = inst(NP, { iP: 4, iC: 4, iM: 4, iV: 3 });
const pm = new T.ShaderMaterial({ ...BLEND, uniforms: { uT: U.uT },
  vertexShader: `attribute vec4 iP,iC,iM;attribute vec3 iV;varying vec2 v;varying vec4 c;varying vec3 m;void main(){v=position.xy*2.;c=iC;m=iM.xzw;vec4 q=viewMatrix*vec4(iP.xyz,1.);float r=iM.y;vec2 s=vec2(1.);if(iM.x==1.){vec3 w=mat3(viewMatrix)*iV;r=atan(w.y,w.x);s=vec2(iM.w,1.);}if(iM.x==10.){r=0.;s=vec2(iM.w,1.);}float a=cos(r),b=sin(r);vec2 o=position.xy*iP.w*s;q.xy+=vec2(o.x*a-o.y*b,o.x*b+o.y*a);q.z+=iP.w*.35;gl_Position=projectionMatrix*q;}`,
  fragmentShader: `varying vec2 v;varying vec4 c;varying vec3 m;uniform float uT;void main(){float t=m.x,d=length(v),a=0.;vec3 k=c.rgb;
if(t<.5)a=pow(max(0.,1.-d),1.6);
else if(t<1.5){float y=abs(v.y),x=abs(v.x);a=smoothstep(1.,.0,y)*smoothstep(1.,.35,x);k+=smoothstep(.35,0.,y)*.6;}
else if(t<2.5){a=step(max(abs(v.x),abs(v.y)),.82);k*=.82+.25*step(v.x+v.y,0.);}
else if(t<3.5){float w=(1.-v.x*v.x)*.55;a=step(abs(v.y),w);k*=.85+.3*step(v.y,0.);}
else if(t<4.5){a=smoothstep(1.,.9,d);k=mix(vec3(.09,.03,.1),k,smoothstep(.95,.8,d));k=mix(k,vec3(1.),smoothstep(.55,.25,length(v-vec2(-.12,.14))));}
else if(t<5.5){a=smoothstep(.16,.02,abs(d-.84));}
else if(t<6.5){a=step(d,.95);k*=.86+.2*step(length(v-vec2(-.25,.3)),.75);}
else if(t<7.5){vec2 q=abs(v);a=smoothstep(.28,.0,q.x*q.y*3.+d*.28-.02)*step(d,1.);a=max(a,smoothstep(.3,0.,d));k+=.4*smoothstep(.4,0.,d);}
else if(t<8.5){float g=atan(v.y,v.x);a=step(d+sin(g*5.+c.r*40.)*.09+sin(g*9.)*.05,.82);}
else if(t>9.5){float b=step(abs(v.y),.55)*step(abs(v.x),1.-.45/m.z);a=.85;k=mix(vec3(.05,.02,.06),b>.5&&v.x*.5+.5<m.y?c.rgb*(v.y>0.?1.25:.95):vec3(.05,.02,.06),b);}
else{float y=v.y*.5+.5;float w=(1.-y)*.9*sqrt(max(y+.12,0.));a=step(abs(v.x+sin(y*6.-uT*11.)*.1*y),w);k=mix(k*1.25+.15,k*.9,smoothstep(0.,.7,y));}
a*=c.a;if(a<.004)discard;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-(t>9.5?0.:m.y)));}` });
pm.toneMapped = false;
export const pmesh = new T.Mesh(pg, pm); pmesh.frustumCulled = false; pmesh.renderOrder = 20;
// o: {t,x,y,z,vx,vy,vz,life,s,s2,c,a,add,g,drag,spin,len,flat}
export function emit(o) {
  if (np >= NP) return null; const q = p[np++];
  q.t = o.t ?? 0; q.x = o.x; q.y = o.y ?? .6; q.z = o.z; q.vx = o.vx || 0; q.vy = o.vy || 0; q.vz = o.vz || 0; q.L = q.l = o.life ?? .5; q.s = o.s ?? .3; q.s2 = o.s2 ?? 0; const k = rgb(o.c ?? '#fff'); q.r = k[0]; q.g = k[1]; q.b = k[2]; q.a = o.a ?? 1; q.add = o.add ?? 0; q.gr = o.g || 0; q.dr = o.drag || 0; q.rt = o.rot ?? random() * TAU; q.sp = o.spin || 0; q.ln = o.len || 3; q.fl = o.fade ?? 1; q.own = o.own || 0; return q;
}
// mermi gibi kendi yönetilen noktalar her karede çizim sırasına eklenir
let ex = 0; const extra = []; for (let i = 0; i < 160; i++) extra.push({});
export function dot(t, x, y, z, s, c, a = 1, add = 0, vx = 0, vy = 0, vz = 0, ln = 3, rot = 0) { if (ex >= 160) return; const q = extra[ex++]; q.t = t; q.x = x; q.y = y; q.z = z; q.s = s; q.c = rgb(c); q.a = a; q.add = add; q.vx = vx; q.vy = vy; q.vz = vz; q.ln = ln; q.rt = rot; }
export const burst = (x, z, n, o) => { n = Math.ceil(n * Q.parts); for (let i = 0; i < n; i++) { const a = o.dir != null ? o.dir + rnd(o.arc ?? .6, -(o.arc ?? .6)) : random() * TAU, v = rnd(o.v ?? 5, (o.v ?? 5) * .35); emit({ ...o, x: x + rnd(.15, -.15), z: z + rnd(.15, -.15), y: (o.y ?? .8) + rnd(.25, -.25), vx: cos(a) * v, vz: sin(a) * v, vy: rnd(o.up ?? 4, 0), life: (o.life ?? .5) * rnd(1.2, .6), s: (o.s ?? .2) * rnd(1.3, .7), c: Array.isArray(o.c) ? o.c[floor(random() * o.c.length)] : o.c, spin: rnd(9, -9) }); } };

// ---------- yer işaretleri ----------
export const DT = { circle: 0, cone: 1, line: 2, shock: 3, arc: 4, glow: 5, shadow: 6, star: 7, puddle: 8, ring: 9, seal: 10 };
const ND = 128, dl = []; for (let i = 0; i < ND; i++) dl.push({ on: false });
const [dg, da] = inst(ND * 2, { iP: 4, iC: 4, iM: 4, iS: 2 });
const dm = new T.ShaderMaterial({ ...BLEND, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { uT: U.uT },
  vertexShader: `attribute vec4 iP,iC,iM;attribute vec2 iS;varying vec2 v;varying vec4 c;varying vec4 m;varying vec2 z;void main(){v=position.xy*2.;c=iC;m=iM;z=iS;float a=cos(iP.w),b=sin(iP.w);vec2 o=position.xy*iS;vec3 w=vec3(iP.x+o.x*a-o.y*b,iP.y,iP.z+o.x*b+o.y*a);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  // m: tür, doluluk, açı, ek
  fragmentShader: `varying vec2 v;varying vec4 c;varying vec4 m;varying vec2 z;uniform float uT;void main(){float t=m.x,f=m.y,d=length(v),a=0.,add=0.;vec3 k=c.rgb;float px=2./z.x;
if(t<.5){if(d>1.)discard;a=.2+.3*step(d,f);a=max(a,smoothstep(px*.13,px*.06,abs(d-1.+px*.08)));}
else if(t<1.5){float g=abs(atan(v.y,v.x));if(d>1.||g>m.z)discard;a=.2+.3*step(d,f);float e=min((m.z-g)*d*z.x*.5,(1.-d)*z.x*.5);a=max(a,smoothstep(.13,.06,e));}
else if(t<2.5){vec2 q=(1.-abs(v))*z*.5;a=.2+.3*step(v.x*.5+.5,f);a=max(a,smoothstep(.13,.06,min(q.x,q.y)));}
else if(t<3.5){float w=.34*(1.-f)+.03;a=smoothstep(w,0.,abs(d-f*(1.-w)))*(1.-f);add=.7;}
else if(t<4.5){float g=atan(v.y,v.x);float s=m.w;float h=(g*s+m.z)/(2.*m.z);if(d>1.||h<0.||h>1.)discard;float w=f*1.35;float tr=smoothstep(w-.95,w,h)*step(h,w);float b=smoothstep(.42,.9,d)*smoothstep(1.,.93,d);a=tr*b*smoothstep(1.25,.75,f);k=mix(k,vec3(1.),smoothstep(.78,.95,d)*tr*.85);add=.55;}
else if(t<5.5){a=pow(max(0.,1.-d),2.);add=1.;}
else if(t<6.5){a=smoothstep(1.,.55,d)*.42;k=vec3(.07,.02,.09);}
else if(t<7.5){float g=atan(v.y,v.x);float r=.55+.45*abs(sin(g*3.5+m.z));a=step(d,r*f)*(1.-f*f);add=.4;k=mix(vec3(1.),k,step(r*f*.55,d));}
else if(t<8.5){float g=atan(v.y,v.x);float r=.86+.07*sin(g*5.+m.z)+.05*sin(g*3.-m.z*2.+uT*.8);if(d>r)discard;a=.62;k*=.9+.22*step(.8,sin(d*11.-uT*2.+sin(g*4.)));k=mix(k*.55,k,smoothstep(r,r-.1,d));}
else if(t<9.5){a=smoothstep(px*.16,px*.05,abs(d-1.+px*.17));add=.4;}
else{float g=atan(v.y,v.x)+uT*.5;float r=abs(d-.9);a=smoothstep(.05,.02,r);a=max(a,smoothstep(.04,.015,abs(d-.72)));float q=abs(fract(g/6.28318*8.)-.5);a=max(a,smoothstep(.1,.03,abs(d-.58-q*.26)));a=max(a,pow(max(0.,1.-d),2.)*.5);add=.6;}
a*=c.a;if(a<.004)discard;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-add));}` });
dm.toneMapped = false;
export const dmesh = new T.Mesh(dg, dm); dmesh.frustumCulled = false; dmesh.renderOrder = 5;
/* o: {t,x,z,y,r|w,h,ang,arc,c,a,life,grow,dir} — life boyunca doluluk 0→1; life yoksa elle kapatılır */
export function decal(o) {
  let q; for (let i = 0; i < ND; i++) if (!dl[i].on) { q = dl[i]; break; } if (!q) return dl[0];
  q.on = true; q.t = o.t; q.x = o.x; q.z = o.z; q.y = o.y ?? .04; q.w = o.w ?? o.r * 2; q.h = o.h ?? q.w; q.ang = o.ang || 0; q.arc = o.arc || 0; const k = rgb(o.c ?? '#ff3b2f'); q.r = k[0]; q.g = k[1]; q.b = k[2]; q.a = o.a ?? 1; q.L = o.life || 0; q.l = 0; q.f = o.f ?? 0; q.ex = o.dir || 1; q.keep = o.keep || 0; q.new = 1; q.ff = o.life ? o.f : undefined; q.ease = o.ease || 0; q.id = (q.id || 0) + 1; return q;
}
export const glowAt = (x, z, r, c, a = .5, y = .05) => ground(DT.glow, x, z, r, c, a, y);
let gx = 0; const gr = []; for (let i = 0; i < ND; i++) gr.push({});
export function ground(t, x, z, r, c, a = 1, y = .03, f = 0, ang = 0, arc = 0) { if (gx >= ND) return; const q = gr[gx++]; q.t = t; q.x = x; q.y = y; q.z = z; q.w = q.h = r * 2; q.c = rgb(c); q.a = a; q.f = f; q.ang = ang; q.arc = arc; }

// tek karelik şekil (ışın gibi)
export function now(o) { if (gx >= ND) return; const q = gr[gx++]; q.t = o.t; q.x = o.x; q.y = o.y ?? .04; q.z = o.z; q.w = o.w ?? o.r * 2; q.h = o.h ?? q.w; q.c = rgb(o.c ?? '#ff3b2f'); q.a = o.a ?? 1; q.f = o.f ?? 0; q.ang = o.ang || 0; q.arc = o.arc || 0; }
export const decals = dl;
export const begin = () => { gx = ex = 0; };
// ---------- yazılar ----------
const CH = '0123456789+-!%×ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZWQX ', NT = 128, tl = []; for (let i = 0; i < 40; i++) tl.push({ on: false });
const cols = 8, cs = 64, tcv = document.createElement('canvas'), W = {}; tcv.width = 512; tcv.height = 512; const ttex = new T.CanvasTexture(tcv); ttex.colorSpace = T.NoColorSpace; ttex.generateMipmaps = true; ttex.minFilter = T.LinearMipmapLinearFilter;
export function drawAtlas() { const q = tcv.getContext('2d'); q.clearRect(0, 0, 512, 512); q.font = '46px "Kaf Baslik",Georgia,serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; [...CH].forEach((c, i) => { const x = i % cols * cs + 32, y = floor(i / cols) * cs + 34; q.lineWidth = 11; q.strokeStyle = '#f00'; q.strokeText(c, x, y); q.fillStyle = '#ff0'; q.fillText(c, x, y); W[c] = q.measureText(c).width / 64; }); ttex.needsUpdate = true; }
const [tg, ta] = inst(NT, { iP: 4, iC: 4, iM: 3 });
const tm = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { m: { value: ttex } },
  vertexShader: `attribute vec4 iP,iC;attribute vec3 iM;varying vec2 v;varying vec4 c;void main(){float i=iM.x;v=(vec2(mod(i,8.),7.-floor(i/8.))+position.xy+.5)/8.;c=iC;vec4 q=viewMatrix*vec4(iP.xyz,1.);q.xy+=position.xy*iP.w+vec2(iM.y*iP.w,0.);gl_Position=projectionMatrix*q;}`,
  fragmentShader: `uniform sampler2D m;varying vec2 v;varying vec4 c;void main(){vec4 t=texture2D(m,v);float a=t.a*c.a;if(a<.01)discard;gl_FragColor=vec4(mix(vec3(.1,.03,.1),c.rgb,t.g),a);\n#include <colorspace_fragment>\n}` });
export const tmesh = new T.Mesh(tg, tm); tmesh.frustumCulled = false; tmesh.renderOrder = 30;
export function text(s, x, y, z, c = '#fff', size = .7, o = {}) {
  if (!settings.numbers && !o.word) return; let q = tl.find(k => !k.on); if (!q) q = tl.reduce((a, b) => a.l > b.l ? a : b); q.on = true; q.s = String(s); q.x = x + rnd(.3, -.3); q.y = y; q.z = z; q.c = rgb(c); q.sz = size; q.l = 0; q.L = o.life ?? .75; q.vy = o.vy ?? 2.4; q.vx = o.word ? 0 : rnd(1.1, -1.1);
}
scene.add(pmesh, dmesh, tmesh);
export function clearFx() { np = 0; for (const d of dl) d.on = false; for (const t of tl) t.on = false; }
export const fxCount = () => np;
export function fxUpdate(dt) {
  // parçacık
  const P = pa.iP.array, K = pa.iC.array, M = pa.iM.array, V = pa.iV.array; let n = 0;
  const put = (q, a, s) => { let j = n * 4; P[j] = q.x; P[j + 1] = q.y; P[j + 2] = q.z; P[j + 3] = s; M[j] = q.t; M[j + 1] = q.rt; M[j + 2] = q.add; M[j + 3] = q.ln; K[j + 3] = a; V[n * 3] = q.vx; V[n * 3 + 1] = q.vy; V[n * 3 + 2] = q.vz; };
  for (let i = 0; i < np;) {
    const q = p[i]; q.l -= dt; if (q.l <= 0) { p[i] = p[--np]; p[np] = q; continue; } i++;
    q.vy -= q.gr * dt; if (q.dr) { const k = max(0, 1 - q.dr * dt); q.vx *= k; q.vy *= k; q.vz *= k; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rt += q.sp * dt; if (q.y < .05 && q.gr) { q.y = .05; q.vy *= -.3; q.vx *= .6; q.vz *= .6; q.sp *= .5; }
    const u = q.l / q.L; put(q, q.a * (q.fl ? min(1, u * 2.2) : 1), q.s2 ? q.s2 + (q.s - q.s2) * u : q.s * (.35 + .65 * min(1, u * 1.8))); const j = n * 4; K[j] = q.r; K[j + 1] = q.g; K[j + 2] = q.b; n++;
  }
  for (let i = 0; i < ex && n < NP; i++) { const q = extra[i]; put(q, q.a, q.s); const j = n * 4; K[j] = q.c[0]; K[j + 1] = q.c[1]; K[j + 2] = q.c[2]; n++; } ex = 0; flush(pg, pa, n);
  // yer
  const A = da.iP.array, B = da.iC.array, D = da.iM.array, S = da.iS.array; n = 0;
  const pd = (x, y, z, ang, r, g, b, a, t, f, arc, e, w, h) => { const j = n * 4; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = ang; B[j] = r; B[j + 1] = g; B[j + 2] = b; B[j + 3] = a; D[j] = t; D[j + 1] = f; D[j + 2] = arc; D[j + 3] = e; S[n * 2] = w; S[n * 2 + 1] = h; n++; };
  for (let i = 0; i < gx; i++) { const q = gr[i]; pd(q.x, q.y + i * .0006, q.z, q.ang, q.c[0], q.c[1], q.c[2], q.a, q.t, q.f, q.arc, 1, q.w, q.h); } gx = 0;
  for (let i = 0; i < ND; i++) { const q = dl[i]; if (!q.on) continue; if (q.L) { if (q.new) q.new = 0; else q.l += dt; const g = q.l / q.L; q.f = q.ff ?? g; if (g >= 1) { if (q.keep > 0) { q.keep -= dt; q.f = 1; } else { q.on = false; continue; } } } pd(q.x, q.y + .012 + i * .0006, q.z, q.ang, q.r, q.g, q.b, q.a, q.t, q.ease ? 1 - (1 - q.f) * (1 - q.f) : q.f, q.arc, q.ex, q.w, q.h); }
  flush(dg, da, n);
  // sayılar
  const X = ta.iP.array, Y = ta.iC.array, Z = ta.iM.array; n = 0;
  for (const q of tl) { if (!q.on) continue; q.l += dt; if (q.l >= q.L) { q.on = false; continue; } const u = q.l / q.L; q.x += q.vx * dt; q.y += q.vy * dt * (1 - u); let w = 0; for (const c of q.s) w += W[c] ?? .5; let o = -w / 2; const s = q.sz * (u < .12 ? .5 + u / .12 * .9 : u < .25 ? 1.4 - (u - .12) / .13 * .4 : 1), a = u > .65 ? (1 - u) / .35 : 1;
    for (const c of q.s) { const k = W[c] ?? .5, i = CH.indexOf(c); if (i >= 0 && n < NT && c !== ' ') { const j = n * 4; X[j] = q.x; X[j + 1] = q.y; X[j + 2] = q.z; X[j + 3] = s; Y[j] = q.c[0]; Y[j + 1] = q.c[1]; Y[j + 2] = q.c[2]; Y[j + 3] = a; Z[n * 3] = i; Z[n * 3 + 1] = o + k / 2; n++; } o += k; } }
  flush(tg, ta, n);
}
