// Desenho dos perigos da mata: o vespeiro pendurado, o enxame, a fila de formigas e a cobra.
import * as T from 'three';
import { altura } from './mapa.js';
import { Monte } from './casas.js';
import { sorte2, clamp } from './util.js';
const O = new T.Object3D(), V = (x, y, z) => new T.Vector3(x, y, z);
export function ninho() { const m = new Monte(77); m.geo(new T.SphereGeometry(.42, 11, 9).scale(1, 1.35, 1), '#a9977c', .1); for (let i = 0; i < 6; i++) { const y = -.42 + i * .17, r = .42 * Math.sqrt(Math.max(0, 1 - (y / .57) ** 2)); m.geo(new T.TorusGeometry(r, .022, 4, 13).rotateX(1.571).rotateZ((i % 2 ? .06 : -.05)).translate(0, y, 0), i % 2 ? '#7f6d55' : '#cbbb9c', .06); } m.pau(V(0, .5, 0), V(0, .95, 0), .05, '#6b5134', .035, 6); m.geo(new T.ConeGeometry(.1, .1, 7).rotateX(3.14).translate(.06, -.55, .06), '#3a2c1f', 0); return m.fim(); }
export class Perigos3D {
  constructor(cena, mat) {
    const inst = (g, m, n) => { const q = new T.InstancedMesh(g, m, n); q.frustumCulled = false; q.count = 0; cena.add(q); return q; }, asa = new T.BufferGeometry(); asa.setAttribute('position', new T.Float32BufferAttribute([0, 0, .13, .035, 0, -.02, 0, 0, -.13, -.035, 0, -.02, 0, .01, .03, .13, .05, -.05, 0, .01, -.03, -.13, .05, -.05], 3)); asa.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); asa.computeVertexNormals();
    this.ni = inst(ninho(), mat, 12); this.ni.castShadow = true; this.ve = inst(asa, new T.MeshBasicMaterial({ color: '#2a1a08', side: T.DoubleSide }), 360); const f = new T.BufferGeometry(); f.setAttribute('position', new T.Float32BufferAttribute([0, .05, .13, .045, .03, 0, 0, .05, -.13, -.045, .03, 0], 3)); f.setIndex([0, 1, 2, 0, 2, 3]); f.computeVertexNormals(); this.fo = inst(f, new T.MeshBasicMaterial({ color: '#3a1a0c', side: T.DoubleSide }), 700);
    const m = new Monte(5), n = 20; for (let i = 0; i < n; i++) { const p = u => V(Math.sin(u * 13) * .16 * (.4 + u), .05, (u - .5) * 2.1), r = .055 * Math.sin(Math.PI * Math.min(.96, .12 + i / n * .88)) + .012; m.pau(p(i / n), p((i + 1) / n), r, i % 3 ? '#8a7440' : '#4a3a1c', r, 6); } m.geo(new T.SphereGeometry(.075, 7, 5).scale(.9, .6, 1.4).translate(Math.sin(13) * .23, .06, 1.08), '#6d5a2e', 0); this.co = inst(m.fim(), mat, 1); this.malhas = [this.ni, this.ve, this.fo, this.co];
  }
  atualizar(p, t) {
    for (const m of this.malhas) m.count = 0; if (!p) return; let k = 0; const por = (m, i) => { O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
    for (const n of p.ninhos) { O.position.set(n.x, altura(n.x, n.z) + 2.9, n.z); O.rotation.set(Math.sin(t + n.id) * .05, n.g, Math.cos(t * .9 + n.id) * .05); O.scale.setScalar(1.25); por(this.ni, k++); } this.ni.count = k; k = 0;
    for (const x of p.enxames) { const f = clamp(x.t * 2) * clamp((11.5 - x.t) / 1.5); for (let i = 0; i < 90 && k < 360; i++) { const s = sorte2(i, x.id), a = t * (2.2 + s * 2.6) * (i % 2 ? 1 : -1) + i * 2.4, r = (.5 + sorte2(i, 3) * 3.4) * (.75 + .25 * Math.sin(t * 2 + i)) * clamp(x.t); O.position.set(x.x + Math.cos(a) * r, altura(x.x, x.z) + .7 + s * 2 + Math.sin(t * 5 + i) * .3, x.z + Math.sin(a) * r); O.rotation.set(Math.sin(t * 7 + i) * .3, -a + (i % 2 ? 0 : 3.14), 0); O.scale.setScalar(1.5 * f); por(this.ve, k++); } } this.ve.count = k; k = 0;
    const F = p.fila; if (F) { const dx = F.bx - F.ax, dz = F.bz - F.az, L = Math.hypot(dx, dz), f = clamp(F.t / 8), g = Math.atan2(dx, dz); for (let i = 0; i < 640; i++) { const u = (sorte2(i, 7) + t * .035 * (.8 + sorte2(i, 9) * .4)) % 1; if (u > f) continue; const w = (sorte2(i, 8) - .5) * (1 + .7 * Math.sin(u * 17)) * .62 + Math.sin(u * 9) * .5, x = F.ax + dx * u + dz / L * w, z = F.az + dz * u - dx / L * w; O.position.set(x, Math.max(0, altura(x, z)) + .03, z); O.rotation.set(0, g + Math.sin(t * 6 + i) * .35, 0); O.scale.setScalar(.72); por(this.fo, k++); } } this.fo.count = k;
    const c = p.cobra; if (c) { O.position.set(c.x, altura(c.x, c.z) + .04, c.z); O.rotation.set(0, c.g + (c.vai ? Math.sin(t * 7) * .18 : 0), 0); O.scale.setScalar(1.15 * clamp(c.t) * (c.vai > 4 ? 5 - c.vai : 1)); por(this.co, 0); this.co.count = 1; } for (const m of this.malhas) m.instanceMatrix.needsUpdate = true;
  }
}
