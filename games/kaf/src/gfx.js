// Sahne, ışık, kamera, malzemeler, otomatik kalite
import * as T from 'three';
import { clamp, damp, sin, cos, settings, params, random, max, min, TAU } from './core.js';
export const BONES = 14;
export const U = { // bütün malzemelerin paylaştığı değerler
  uT: { value: 0 }, uPop: { value: 0 }, uErase: { value: new T.Vector4(0, 0, 999, 0) }, uRim: { value: new T.Color('#ffd9a0') }, uPaper: { value: new T.Color('#f6ecd6') }, uHero: { value: new T.Vector3() },
};
let canvas, R; export const scene = new T.Scene(); export const camera = new T.PerspectiveCamera(30, 1, 4, 90);
export const sun = new T.DirectionalLight('#fff0d8', 2.6), hemi = new T.HemisphereLight('#cfe0ff', '#b98a62', 1.5);
const grad = new T.DataTexture(new Uint8Array([88, 88, 88, 255, 168, 168, 168, 255, 255, 255, 255, 255, 255, 255, 255, 255]), 4, 1); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;

const ERASE_PV = 'varying vec3 vWp;', ERASE_PF = `varying vec3 vWp;uniform vec4 uErase;uniform vec3 uPaper;uniform vec3 uRim;
float er_(vec3 w){if(uErase.w<.001)return 0.;float a=atan(w.z-uErase.y,w.x-uErase.x);float r=length(w.xz-uErase.xy)+sin(a*9.)*.35+sin(a*23.+w.y*3.)*.16;return smoothstep(uErase.z-.25,uErase.z+.25,r)*uErase.w;}`;
const ERASE_F = `{float e=er_(vWp);float h=step(.72,fract((vWp.x+vWp.y*.6+vWp.z)*2.4));outgoingLight=mix(outgoingLight,uPaper*(.92+.16*clamp(dot(normal,vec3(.3,.8,.5)),0.,1.))*(1.-h*.1),e);}`;
const wp = s => s.replace('#include <common>', `#include <common>\n${ERASE_PV}`).replace('#include <project_vertex>', `#include <project_vertex>\nvec4 w4=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw4=instanceMatrix*w4;\n#endif\nvWp=(modelMatrix*w4).xyz;`);
const RIGV = s => s.replace('#include <common>', `#include <common>\nattribute float bone;uniform mat4 uB[${BONES}];`).replace('#include <beginnormal_vertex>', 'mat4 bm=uB[int(bone+.5)];vec3 objectNormal=mat3(bm)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(uB[int(bone+.5)]*vec4(position,1.)).xyz;');
const POPF = `attribute vec2 aPop;uniform float uPop;uniform float uT;
vec3 pop_(vec3 v,vec2 a){float k=clamp((uPop-a.x)*1.9,0.,1.);float q=1.-pow(1.-k,3.);float s=q+sin(k*9.42)*.16*(1.-k);float an=(1.-s)*1.5708;float c=cos(an),n=sin(an);v.x+=sin(uT*1.3+a.y*6.)*v.y*.018;return vec3(v.x,v.y*c-v.z*n,v.y*n+v.z*c)*step(.002,k);}`;
const POPV = s => s.replace('#include <common>', `#include <common>\n${POPF}`).replace('#include <begin_vertex>', 'vec3 transformed=pop_(position,aPop);');

// kemikli karakter malzemesi: her karakter tek çizim çağrısı
export function rigMat(opts = {}) {
  const u = { uB: { value: Array.from({ length: BONES }, () => new T.Matrix4()) }, uF: { value: new T.Vector4(1, 1, 1, 0) }, uG: { value: 0 } };
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad, transparent: !!opts.transparent, opacity: opts.opacity ?? 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, U); s.vertexShader = wp(RIGV(s.vertexShader));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ERASE_PF}uniform vec4 uF;uniform float uG;`).replace('#include <opaque_fragment>',
      `float rm=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),2.5);outgoingLight+=rm*uRim*.35;outgoingLight=mix(outgoingLight,uF.rgb,uF.a);outgoingLight+=diffuseColor.rgb*uG;${opts.noErase ? '' : ERASE_F}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'rig' + !!opts.noErase; m.u = u;
  const d = new T.MeshDepthMaterial(); d.onBeforeCompile = s => { s.uniforms.uB = u.uB; s.vertexShader = RIGV(s.vertexShader).replace('mat4 bm=uB[int(bone+.5)];vec3 objectNormal=mat3(bm)*normal;', ''); }; d.customProgramCacheKey = () => 'rigd';
  const o = new T.ShaderMaterial({ side: T.BackSide, uniforms: { uB: u.uB, uW: { value: opts.line ?? .035 }, uC: { value: new T.Color(opts.lineColor ?? '#2a1626') }, uA: { value: 1 } },
    vertexShader: `attribute float bone;attribute vec3 sn;uniform mat4 uB[${BONES}];uniform float uW;void main(){mat4 b=uB[int(bone+.5)];vec4 v=modelViewMatrix*b*vec4(position,1.);vec3 n=normalize(normalMatrix*mat3(b)*sn);v.xyz+=n*uW;v.z-=.04;gl_Position=projectionMatrix*v;}`,
    fragmentShader: 'uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);\n#include <colorspace_fragment>\n}' });
  return { mat: m, depth: d, outline: o, u };
}
// dekor: yüzlerce kopya, tek çizim; sayfadan ayağa kalkar
let popM, popD;
export function popMat() {
  if (!popM) {
    popM = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
    popM.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = wp(POPV(s.vertexShader)); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ERASE_PF}uniform vec3 uHero;`)
      // kahramanın önünü kapatan dekor noktalı saydamlaşır
      .replace('#include <opaque_fragment>', `${ERASE_F}{vec2 q=vWp.xz-uHero.xz;float f=step(.9,vWp.y)*step(.3,q.y)*smoothstep(5.5,3.,q.y)*smoothstep(2.6,1.4,abs(q.x));if(f>.02){vec2 g=mod(gl_FragCoord.xy,4.);float t=(mod(g.x+g.y*2.,4.)+.5)/4.;if(f*.8>t)discard;}}\n#include <opaque_fragment>`); };
    popM.customProgramCacheKey = () => 'pop';
    popD = new T.MeshDepthMaterial(); popD.onBeforeCompile = s => { s.uniforms.uPop = U.uPop; s.uniforms.uT = U.uT; s.vertexShader = POPV(s.vertexShader); }; popD.customProgramCacheKey = () => 'popd';
  }
  return [popM, popD];
}
export function pageMat(map) {
  const m = new T.MeshLambertMaterial({ map });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = wp(s.vertexShader); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ERASE_PF}`).replace('#include <opaque_fragment>', `{float e=er_(vWp);outgoingLight=mix(outgoingLight,uPaper*.96,e);}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'page'; return m;
}

// ---------- kalite ----------
const TIERS = [
  { pr: 1, shadow: 0, outline: false, parts: .45, tex: 1024 },
  { pr: 1.25, shadow: 1024, outline: true, parts: .8, tex: 1536 },
  { pr: 1.75, shadow: 2048, outline: true, parts: 1, tex: 2048 },
];
export const Q = { tier: 2, scale: 1, hz: 60, skip: 1, ms: 0, ...TIERS[2] };
export const mobile = matchMedia('(pointer:coarse)').matches;
function applyTier(t, force) {
  t = clamp(t, 0, 2); if (t === Q.tier && !force) return; Object.assign(Q, TIERS[t], { tier: t });
  sun.castShadow = !!Q.shadow; if (Q.shadow && sun.shadow.mapSize.x !== Q.shadow) { sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  onTier.forEach(f => f()); resize();
}
export const onTier = [];
export function init(cv) {
  canvas = cv; const weak = mobile || (navigator.hardwareConcurrency || 4) <= 2;
  R = new T.WebGLRenderer({ canvas, antialias: !weak || devicePixelRatio < 2, powerPreference: 'high-performance', stencil: false, alpha: false });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.info.autoReset = true; R.outputColorSpace = T.SRGBColorSpace;
  scene.background = new T.Color('#3a2436'); scene.add(sun, sun.target, hemi);
  const c = sun.shadow.camera; c.left = c.bottom = -17; c.right = c.top = 17; c.near = 5; c.far = 60; sun.shadow.bias = -.0012; sun.shadow.normalBias = .03; sun.shadow.intensity = .62;
  const q = settings.quality === 'auto' ? (weak ? 1 : 2) : +settings.quality; applyTier(params.has('q') ? +params.get('q') : q, true);
  addEventListener('resize', resize); canvas.addEventListener('webglcontextlost', e => e.preventDefault());
}
export const setQuality = () => { Q.scale = 1; applyTier(settings.quality === 'auto' ? (mobile ? 1 : 2) : +settings.quality, true); };
export let VW = 1, VH = 1;
export function resize() {
  VW = innerWidth; VH = innerHeight; const pr = min(devicePixelRatio || 1, Q.pr) * Q.scale; R.setPixelRatio(pr); R.setSize(VW, VH, false);
  const a = VW / VH; camera.aspect = a; cam.fit = a < 1.25 ? clamp(1.25 / a, 1, 1.75) : 1; camera.updateProjectionMatrix();
}
// Kare süresi uzarsa önce çözünürlük, sonra gölge ve çizgi düşer
let acc = 0, cnt = 0, good = 0, cool = 2;
export function govern(dt) {
  if (settings.quality !== 'auto' || dt > .25 || document.hidden) return; acc += dt; if (++cnt < 50) return;
  const avg = acc / cnt, goal = Q.skip / Q.hz; acc = cnt = 0; Q.ms = avg * 1000; if (cool > 0) { cool--; return; }
  if (avg > goal * 1.22) { good = 0; cool = 1; if (Q.scale > .72) { Q.scale = max(.7, Q.scale - .14); resize(); } else if (Q.tier > 0) { Q.scale = .86; applyTier(Q.tier - 1); } else if (Q.scale > .55) { Q.scale = .55; resize(); } }
  else good++;
}
export function measureHz(list) { // açılışta ekran hızını ölç, 110 Hz üstünde her n karede bir çiz
  const s = list.slice().sort((a, b) => a - b), m = s[floor_(s.length / 2)] || 16.7, hz = [60, 75, 90, 120, 144, 165, 240].reduce((p, c) => Math.abs(1000 / c - m) < Math.abs(1000 / p - m) ? c : p, 60);
  Q.hz = m > 18.5 ? 60 : hz; setFps();
}
const floor_ = Math.floor;
export const setFps = () => { Q.skip = settings.fps === 'max' ? 1 : max(1, Math.round(Q.hz / 60)); };

// ---------- kamera ----------
export const cam = { x: 0, z: 0, tx: 0, tz: 0, y: 0, dist: 27, td: 27, pitch: .92, tp: .92, yaw: 0, ty: 0, tr: 0, fit: 1, kick: 0, lx: 0, lz: 0, h: 0, th: 0 };
export const shake = (v = .3) => { cam.tr = min(1, cam.tr + v * settings.shake); };
export function camUpdate(dt, k = 6) {
  cam.x = damp(cam.x, cam.tx, k, dt); cam.z = damp(cam.z, cam.tz, k, dt); cam.dist = damp(cam.dist, cam.td, 3.5, dt); cam.pitch = damp(cam.pitch, cam.tp, 3, dt); cam.yaw = damp(cam.yaw, cam.ty, 3, dt); cam.h = damp(cam.h, cam.th, 4, dt); cam.tr = max(0, cam.tr - dt * 1.7); cam.kick = damp(cam.kick, 0, 9, dt);
  const s = cam.tr * cam.tr, t = U.uT.value * 34, d = cam.dist * cam.fit - cam.kick, sx = (sin(t) + sin(t * 1.7 + 1)) * .28 * s, sy = (sin(t * 1.3 + 2) + sin(t * 2.1)) * .28 * s;
  const cp = cos(cam.pitch), sp = sin(cam.pitch);
  camera.position.set(cam.x + sin(cam.yaw) * cp * d + sx, cam.h + sp * d + sy, cam.z + cos(cam.yaw) * cp * d); camera.lookAt(cam.x + sx, cam.h + .6 + sy, cam.z);
  sun.target.position.set(cam.x, 0, cam.z - 1); sun.position.set(cam.x - 11, 24, cam.z + 9);
}
export const render = () => { R.render(scene, camera); };
export const compile = () => R.compile(scene, camera);
export const info = () => R.info.render;
export const mem = () => ({ ...R.info.memory, programs: R.info.programs.length });
export const initTex = t => R.initTexture(t);
const v3 = new T.Vector3(), ray = new T.Raycaster(), nd = new T.Vector2(), pl = new T.Plane(new T.Vector3(0, 1, 0), -.6), hit = new T.Vector3();
export const toScreen = (x, y, z, o = {}) => { v3.set(x, y, z).project(camera); o.x = (v3.x * .5 + .5) * VW; o.y = (-v3.y * .5 + .5) * VH; o.in = v3.z < 1; return o; };
export const toGround = (px, py) => { nd.set(px / VW * 2 - 1, -(py / VH) * 2 + 1); ray.setFromCamera(nd, camera); return ray.ray.intersectPlane(pl, hit); };
export { T };
