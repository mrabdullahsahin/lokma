// Model üretici: ilkel şekilleri tek gövdede birleştirir, köşe rengi ve kemik numarası yazar
import * as T from 'three';
const C = new T.Color(), M = new T.Matrix4(), E_ = new T.Euler(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), N3 = new T.Matrix3();
export const CREAM = '#fff4dc';
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; }
  // o: {p:[x,y,z], r:[x,y,z], s:sayı|[x,y,z], c:renk, c2:üst renk, e:kesik kenar rengi, b:kemik}
  add(g, o = {}) {
    const { p = [0, 0, 0], r = [0, 0, 0], s = 1, c = '#fff', c2, e, b = 0 } = o;
    const groups = g.groups.length ? g.groups.map(x => ({ ...x })) : null;
    if (g.index) g = g.toNonIndexed();
    M.compose(V.set(...p), Q.setFromEuler(E_.set(...r)), Array.isArray(s) ? S.set(...s) : S.setScalar(s));
    const a = g.attributes.position; let y0 = 1e9, y1 = -1e9; const base = this.p.length / 3;
    for (let i = 0; i < a.count; i++) { V.fromBufferAttribute(a, i); y0 = Math.min(y0, V.y); y1 = Math.max(y1, V.y); }
    const A = new T.Color(c), B = new T.Color(c2 ?? c), K = e ? new T.Color(e) : null;
    for (let i = 0; i < a.count; i++) {
      V.fromBufferAttribute(a, i); const t = (V.y - y0) / (y1 - y0 || 1); V.applyMatrix4(M);
      this.p.push(V.x, V.y, V.z); this.b.push(b);
      let q = C.copy(A).lerp(B, t);
      if (K && groups?.find(x => i >= x.start && i < x.start + x.count)?.materialIndex === 1) q = K;
      this.c.push(q.r, q.g, q.b);
    }
    // köşeli kâğıt yüzeyi: her üçgenin kendi normali
    const flip = M.determinant() < 0;
    for (let i = base; i < this.p.length / 3; i += 3) {
      if (flip) for (let k = 0; k < 3; k++) { const q = this.p[(i + 1) * 3 + k]; this.p[(i + 1) * 3 + k] = this.p[(i + 2) * 3 + k]; this.p[(i + 2) * 3 + k] = q; }
      const P = this.p, j = i * 3, ux = P[j + 3] - P[j], uy = P[j + 4] - P[j + 1], uz = P[j + 5] - P[j + 2], vx = P[j + 6] - P[j], vy = P[j + 7] - P[j + 1], vz = P[j + 8] - P[j + 2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      for (let k = 0; k < 3; k++) this.n.push(x, y, z);
    }
    return this;
  }
  box(w, h, d, o) { return this.add(new T.BoxGeometry(w, h, d), o); }
  cyl(a, b, h, o, n = 7) { return this.add(new T.CylinderGeometry(a, b, h, n), o); }
  cone(r, h, o, n = 7) { return this.add(new T.ConeGeometry(r, h, n), o); }
  sph(r, o, n = 1) { return this.add(new T.IcosahedronGeometry(r, n), o); }
  oct(r, o) { return this.add(new T.OctahedronGeometry(r, 0), o); }
  tor(r, t, o, n = 10, arc = Math.PI * 2) { return this.add(new T.TorusGeometry(r, t, 5, n, arc), o); }
  cap(r, h, o) { return this.add(new T.CapsuleGeometry(r, h, 2, 7), o); }
  lathe(pts, o, n = 9) { return this.add(new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), n), o); }
  // kâğıt kesim: düz siluet, krem rengi kesik kenar
  cut(pts, depth, o) {
    const s = new T.Shape(pts.map(q => new T.Vector2(...q))), g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 4 });
    g.translate(0, 0, -depth / 2); return this.add(g, { e: CREAM, ...o });
  }
  build() {
    const g = new T.BufferGeometry(), n = this.p.length / 3, sn = new Float32Array(n * 3), map = new Map();
    // dış çizgi için yumuşatılmış normal
    for (let i = 0; i < n; i++) { const k = `${Math.round(this.p[i * 3] * 200)},${Math.round(this.p[i * 3 + 1] * 200)},${Math.round(this.p[i * 3 + 2] * 200)},${this.b[i]}`; let a = map.get(k); if (!a) map.set(k, a = [0, 0, 0, []]); a[0] += this.n[i * 3]; a[1] += this.n[i * 3 + 1]; a[2] += this.n[i * 3 + 2]; a[3].push(i); }
    for (const a of map.values()) { const l = Math.hypot(a[0], a[1], a[2]) || 1; for (const i of a[3]) { sn[i * 3] = a[0] / l; sn[i * 3 + 1] = a[1] / l; sn[i * 3 + 2] = a[2] / l; } }
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('bone', new T.Float32BufferAttribute(this.b, 1)); g.setAttribute('sn', new T.BufferAttribute(sn, 3));
    g.computeBoundingSphere(); return g;
  }
}
// yarım siluet → simetrik
export const mir = p => [...p, ...p.slice().reverse().map(([x, y]) => [-x, y]).filter(q => Math.abs(q[0]) > .001)];
