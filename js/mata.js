// A mata plantada: uma malha por tipo de árvore. As folhas entre a câmera e o que interessa somem, folha por folha.
import * as T from 'three';
import { X0, Z0, NX, NZ, C, N, cel, altura, abertoDist, rioDist, trilhaDist, TAQUARAIS, banhadoDist } from './mapa.js';
import { modelos, moita, samambaia } from './modelos.js';
import { ruido, sorte2, liso, clamp } from './util.js';

// ---------- mapa do que deve ficar à vista ----------
export const abre = { dados: new Uint8Array(N), alvo: new Float32Array(N), agora: new Float32Array(N), tex: null, tudo: { value: 0 } };
abre.tex = new T.DataTexture(abre.dados, NX, NZ, T.RedFormat); abre.tex.magFilter = abre.tex.minFilter = T.LinearFilter; abre.tex.unpackAlignment = 1; abre.tex.needsUpdate = true;
export function abrir(x, z, r, f = 1) { const i0 = Math.max(0, Math.floor((x - r - X0) / C)), i1 = Math.min(NX - 1, Math.floor((x + r - X0) / C)), j0 = Math.max(0, Math.floor((z - r - Z0) / C)), j1 = Math.min(NZ - 1, Math.floor((z + r - Z0) / C)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(X0 + (i + .5) * C - x, Z0 + (j + .5) * C - z), v = f * clamp((r - d) / (r * .45)), c = j * NX + i; if (v > abre.alvo[c]) abre.alvo[c] = v; } }
export function fecharMapa(dt) { const k = 1 - Math.exp(-dt * 5); for (let c = 0; c < N; c++) { const v = abre.agora[c] += (abre.alvo[c] - abre.agora[c]) * k; abre.dados[c] = v * 255; } abre.alvo.fill(0); abre.tex.needsUpdate = true; }

// brisa: para onde o vento sopra (x, z) e a força. estacao: quanto está frio e quanto está molhado
export const tempo = { value: 0 }, brisa = { value: new T.Vector3(.35, .1, .4) }, estacao = { value: new T.Vector2() }, olho = { value: new T.Vector3() };
export function material(forca = 1, some = true) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: tempo, uAbre: { value: abre.tex }, uTudo: abre.tudo, uOlho: olho, uV: brisa, uE: estacao });
    s.vertexShader = 'uniform float uT; uniform vec3 uOlho,uV; uniform vec2 uE; attribute vec3 dado; varying float vF; varying vec2 vG; varying float vFo;\n' + s.vertexShader.replace('#include <color_vertex>', `vColor = color; vF = dado.z; vFo = dado.y;
      #ifdef USE_INSTANCING_COLOR
      vColor.rgb *= mix(vec3(1.), instanceColor.rgb, dado.y);
      #endif
      { float lu=dot(vColor.rgb,vec3(.3,.59,.11)); vec3 fr=mix(vec3(lu),vColor.rgb,.5)*vec3(1.2,.96,.62); vColor.rgb=mix(vColor.rgb,fr,uE.x*dado.y*(.35+.65*fract(dado.z*7.3))); vColor.rgb*=1.-.2*uE.y; }`).replace('#include <project_vertex>', `vec4 mvPosition = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
      mvPosition = instanceMatrix * mvPosition;
      #endif
      vec4 noM = modelMatrix * mvPosition; float fa = dot(noM.xz, vec2(.11,.08)); float raj=.55+.45*sin(dot(noM.xz,uV.xy)*-.16+uT*(.8+uV.z)+1.5*sin(dot(noM.xz,vec2(-uV.y,uV.x))*.13+uT*.21)+sin(noM.x*.05)); noM.xz+=uV.xy*dado.x*(.12+.42*raj*uV.z)*${(.55 * forca).toFixed(3)}; noM.x += sin(uT*1.1+fa+noM.y*.3)*dado.x*${(.13 * forca).toFixed(3)}*(.7+.5*sin(uT*.31+noM.z*.03)); noM.z += cos(uT*.9+fa*1.3)*dado.x*${(.1 * forca).toFixed(3)}; noM.xyz += dado.y*dado.x*sin(uT*3.1+dado.z*40.)*.018;
      vG = uOlho.xz + (noM.xz-uOlho.xz)*(uOlho.y-.6)/max(uOlho.y-noM.y,.5); mvPosition = viewMatrix * noM; gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = 'uniform sampler2D uAbre; uniform float uTudo; varying float vF; varying vec2 vG; varying float vFo;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <color_fragment>', `${some ? `float ab = max(texture2D(uAbre, (vG-vec2(${X0}.,${Z0}.))/vec2(${NX * C}.,${NZ * C}.)).r, uTudo*step(${X0}.,vG.x)*step(vG.x,${X0 + NX * C}.)*step(${Z0}.,vG.y)*step(vG.y,${Z0 + NZ * C}.)); if (vF < ab*.97) discard;` : ''}
      diffuseColor.rgb *= vColor;`);
  }; m.customProgramCacheKey = () => 'mata' + forca + some; return m;
}
const PALETA = ['#5f9340', '#4d8440', '#77a546', '#457a46', '#8fae4a', '#649644', '#3d7043'], IPE = ['#f2c22e', '#cf72ad'], PRATA = '#a9c08d', PALMA = '#73a944', PINHO = '#4a7a45';
// Plantas repartidas em quadras do mapa: o que está fora da vista (ou da sombra) não é desenhado.
export const LADO = 26;
export function emQuadras(itens, xz) { const q = new Map(); for (const it of itens) { const [x, z] = xz(it), k = Math.floor(x / LADO) * 1000 + Math.floor(z / LADO); if (!q.has(k)) q.set(k, []); q.get(k).push(it); } return [...q.values()]; }
export function cercar(m, folga = 0) { m.computeBoundingSphere(); m.boundingSphere.radius += folga; m.frustumCulled = true; return m; }
const O = new T.Object3D(), CORT = new T.Color();
export class Mata {
  constructor(mapa, fino) { this.mapa = mapa; this.g = new T.Group(); this.mat = material(); this.caindo = []; this.crescendo = []; this.baixas = []; this.montar(fino); this.crescendo = mapa.arvores.filter(a => a.viva && a.cresce < 1); this.chao(fino); }
  cor(a, c = new T.Color()) { const v = sorte2(a.i, 77), m = ruido(a.x / 34, a.z / 34 + 30); if (a.tipo === 2) c.set(PRATA); else if (a.tipo === 3) c.set(PALMA); else if (a.tipo === 6) c.set(PINHO); else if (a.tipo !== 4 && sorte2(a.i, 5) < .022) c.set(IPE[a.x > 5 ? 0 : 1]); else c.set(PALETA[Math.min(6, (v * .6 + m * .55) * 6.4 | 0)]); return c.multiplyScalar(.95 + .5 * sorte2(a.i, 9)); }
  montar(fino) {
    for (const m of this.baixas || []) m.castShadow = fino;
    if (this.malhas) for (const m of this.malhas) { this.g.remove(m); m.geometry.dispose(); m.dispose(); } const G = modelos(fino); this.malhas = [];
    for (const a of this.mapa.arvores) { a.y = altura(a.x, a.z); }
    // perto e longe em malhas separadas: a de fora usa sempre o modelo leve
    const L = fino ? modelos(false) : G, dentro = [[], [], [], [], [], [], []], longe = [[], [], [], [], [], [], []]; for (const a of this.mapa.arvores) (a.dentro ? dentro : longe)[a.tipo].push(a);
    [[dentro, G, true], [longe, L, false]].forEach(([q, geo, d]) => q.forEach((todas, t) => { for (const as of emQuadras(todas, a => [a.x, a.z])) { const m = new T.InstancedMesh(geo[t], this.mat, as.length); m.castShadow = d; m.receiveShadow = true; as.forEach((a, i) => { a.malha = m; a.n = i; this.por(a); m.setColorAt(i, this.cor(a, CORT)); }); cercar(m, 9); this.g.add(m); this.malhas.push(m); } })); for (const a of this.mapa.arvores) if (a.marca) this.marcar(a);
  }
  por(a, tomba = 0, dir = 0) { O.position.set(a.x, a.y, a.z); O.rotation.set(0, 0, 0); if (!a.viva && !tomba) O.scale.setScalar(0); else { const k = a.k * (a.tipo === 5 ? .92 : 1) * (a.cresce ?? 1); O.scale.set(k, k * (.88 + sorte2(a.i, 3) * .24), k); if (tomba) { O.rotateOnAxis(new T.Vector3(Math.cos(dir), 0, -Math.sin(dir)), tomba); if (a.enc !== undefined) O.scale.multiplyScalar(a.enc); O.rotateY(a.g); } else O.rotation.y = a.g; } O.updateMatrix(); a.malha.setMatrixAt(a.n, O.matrix); a.malha.instanceMatrix.needsUpdate = true; }
  marcar(a) { const c = this.cor(a, CORT); if (a.marca) { c.lerp(new T.Color('#ff7a2c'), .62); } a.malha.setColorAt(a.n, c); a.malha.instanceColor.needsUpdate = true; }
  cair(a, de) { this.caindo.push({ a, t: 0, dir: Math.atan2(a.x - de.x, a.z - de.z) }); }
  crescer(a) { this.caindo = this.caindo.filter(c => c.a !== a); a.enc = undefined; this.por(a); this.crescendo.push(a); }
  // as moitas somem onde passa a trilha e voltam quando ela fecha
  pisar(aberto) { const v = new T.Matrix4().makeScale(0, 0, 0); for (const m of this.baixas) { const l = m.userData.l, f = m.userData.fora ||= new Set(); let mudou = false; l.forEach(([x, z, k, i], n) => { const s = aberto(x, z); if (s === f.has(n)) return; mudou = true; if (s) { f.add(n); m.setMatrixAt(n, v); } else { f.delete(n); O.position.set(x, altura(x, z) - .1, z); O.rotation.set(0, i, 0); O.scale.set(k, k * .8, k); O.updateMatrix(); m.setMatrixAt(n, O.matrix); } }); if (mudou) m.instanceMatrix.needsUpdate = true; } }
  atualizar(dt) { if ((this.tc = (this.tc || 0) - dt) < 0 && this.crescendo.length) { this.tc = .4; for (const a of this.crescendo) if (a.viva) this.por(a); this.crescendo = this.crescendo.filter(a => a.viva && a.cresce < 1); } for (const c of this.caindo) { c.t += dt; const q = Math.min(1.52, c.t * c.t * 1.15), some = liso(2.6, 3.4, c.t); c.a.enc = 1 - some; this.por(c.a, Math.max(.001, q), c.dir); if (c.t > 3.4) { c.fim = true; this.por(c.a); } } this.caindo = this.caindo.filter(c => !c.fim); }
  chao(fino) { // o que cresce embaixo: moitas, samambaias e o taquaral
    const mm = [], ss = []; for (let i = 0; i < 9400; i++) { const novo = i >= 5200, x = novo ? sorte2(i, 11) * 270 - 155 : (sorte2(i, 11) - .5) * 230, z = novo ? sorte2(i, 12) * 225 - 134 : (sorte2(i, 12) - .5) * 190 - 4, d = abertoDist(x, z); if (novo && x > -115 && z > -99) continue; if (rioDist(x, z) < 1 || d < .7 || banhadoDist(x, z) < .5 || TAQUARAIS.some(t => Math.hypot(t.x - x, t.z - z) < 3)) continue; const borda = liso(7, 1, d); if (sorte2(i, 13) > .35 + borda * .65) continue; (sorte2(i, 14) < .5 ? ss : mm).push([x, z, .5 + sorte2(i, 15) * .75, i]); }
    const f = material(.6, false); for (const [l, g, cores] of [[mm, moita(false), PALETA], [ss, samambaia(), ['#5f9a3e', '#4f8a3f', '#79a848']]]) for (const parte of emQuadras(l, p => p)) { const m = new T.InstancedMesh(g, f, parte.length); parte.forEach(([x, z, k, i], n) => { O.position.set(x, altura(x, z) - .1, z); O.rotation.set(0, i, 0); O.scale.set(k, k * .8, k); O.updateMatrix(); m.setMatrixAt(n, O.matrix); m.setColorAt(n, CORT.set(cores[i % cores.length]).multiplyScalar(.9 + sorte2(i, 4) * .4)); }); m.receiveShadow = true; m.castShadow = fino; m.userData.l = parte; this.baixas.push(m); this.g.add(cercar(m, 1)); }
    // taquara: colmos finos que se abrem no alto
    const P = [], Q = [], K = [], D = []; const tri = (a, b, c, n, cor, sw, fo, fa) => { for (const v of [a, b, c]) { P.push(...v); Q.push(...n); K.push(...cor); D.push(sw(v[1]), fo, fa); } }; const cv = h => new T.Color(h).toArray();
    TAQUARAIS.forEach((t, k) => { for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i) * .34, y0 = altura(t.x + Math.cos(a) * r, t.z + Math.sin(a) * r), h = 6 + sorte2(i, k) * 3.4, ab = .35 + r * .55, pt = u => [t.x + Math.cos(a) * (r + ab * u * u * 1.5), y0 + h * (u - .12 * u * u * u), t.z + Math.sin(a) * (r + ab * u * u * 1.5)], sw = y => ((y - y0) / h) ** 2 * 1.3, cor = cv(['#a9b24c', '#8fa544', '#c2b75a'][i % 3]), L = .055; for (let s = 0; s < 4; s++) { const u = pt(s / 4), v = pt((s + 1) / 4); for (const [ex, ez] of [[L, 0], [0, L]]) { tri([u[0] - ex, u[1], u[2] - ez], [u[0] + ex, u[1], u[2] + ez], [v[0] + ex, v[1], v[2] + ez], [Math.cos(a), .4, Math.sin(a)], cor, sw, 0, 2); tri([u[0] - ex, u[1], u[2] - ez], [v[0] + ex, v[1], v[2] + ez], [v[0] - ex, v[1], v[2] - ez], [Math.cos(a), .4, Math.sin(a)], cor, sw, 0, 2); } }
      for (let q = 0; q < 15; q++) { const u = .38 + q / 24, o = pt(Math.min(1, u)), g = q * 2.1 + i, c = Math.cos(g), s = Math.sin(g), l = .75 + sorte2(q, i) * .5; tri([o[0] - s * .1, o[1], o[2] + c * .1], [o[0] + s * .1, o[1], o[2] - c * .1], [o[0] + c * l, o[1] - .3, o[2] + s * l], [c * .3, .9, s * .3], cv(['#8fb04a', '#a6bd55', '#7ba043'][q % 3]), sw, 1, sorte2(q, i + 40)); } } });
    const g = new T.BufferGeometry(); [['position', P], ['normal', Q], ['color', K], ['dado', D]].forEach(([n, a]) => g.setAttribute(n, new T.Float32BufferAttribute(a, 3))); const m = new T.Mesh(g, this.mat); m.castShadow = m.receiveShadow = true; this.g.add(m);
  }
}
