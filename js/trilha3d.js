// O desenho da trilha: terra pisada que segue o relevo, com as beiras sumindo no mato.
import * as T from 'three';
import { altura } from './mapa.js';
import { ruido, sorte2, clamp } from './util.js';
const L = [-1.9, -1.15, -.4, .4, 1.15, 1.9], A = [0, .8, .95, .95, .8, 0], TERRA = new T.Color('#a8713f'), ESC = new T.Color('#6f4a2b'), c = new T.Color();
export class Caminho3D {
  constructor(cena) { this.v = -1; this.m = new T.Mesh(new T.BufferGeometry(), new T.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.m.receiveShadow = true; this.m.frustumCulled = false; this.m.visible = false; cena.add(this.m); }
  atualizar(tr, mata) {
    if (this.v === tr.versao && this.mata === mata) return; this.v = tr.versao; this.mata = mata; const P = [], K = [], I = [];
    for (const t of tr.l) { let l = []; const faz = () => { if (l.length > 1) this.fita(l, P, K, I); l = []; }; for (const q of t.pts) if (q.aberta) l.push(q); else faz(); faz(); }
    this.m.visible = I.length > 0; if (I.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 4)); g.setIndex(I); g.computeVertexNormals(); this.m.geometry.dispose(); this.m.geometry = g; }
    mata.pisar((x, z) => !!tr.perto(x, z, 1.9));
  }
  fita(l, P, K, I) {
    const s = l.map((q, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)]; return new T.Vector3((a.x + q.x * 2 + b.x) / 4, 0, (a.z + q.z * 2 + b.z) / 4); }), cv = new T.CatmullRomCurve3(s), n = l.length * 3, ini = P.length / 3;
    for (let i = 0; i <= n; i++) { const p = cv.getPoint(i / n), d = cv.getTangent(i / n), ponta = clamp(Math.min(i, n - i) / 3); L.forEach((w, k) => { const e = w * (.8 + ruido(p.x / 2.1 + k * 9, p.z / 2.1) * .5), x = p.x + d.z * e, z = p.z - d.x * e; P.push(x, altura(x, z) + .07, z); c.copy(TERRA).lerp(ESC, clamp(ruido(x / 1.7, z / 1.7 + 50) * .9 + sorte2(i, k) * .2)); K.push(c.r, c.g, c.b, A[k] * ponta); if (i < n && k < 5) { const a = ini + i * 6 + k; I.push(a, a + 6, a + 1, a + 1, a + 6, a + 7); } }); }
  }
}
