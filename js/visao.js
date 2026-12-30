// As duas visões em cor. Combate: o mundo fica em preto e branco, e só o perigo e a aldeia têm cor. Mata: tudo escurece, e o que é vivo acende.
// Só desenho: nenhuma regra lê nada daqui. O que acende é desenhado numa imagem à parte, e a lente junta as duas.
import * as T from 'three';
import { altura, cel, cx, cz, NX, NZ, N } from './mapa.js';
import { clamp } from './util.js';
import { tempo } from './mata.js';
const ALCANCE = 210, C = h => new T.Color(h);
export const TINTAS = { perigo: '#ff7414', bando: '#ff9124', coleta: '#ff4fa0', roca: '#a8f03c', bicho: '#ffc531', peixe: '#c9fbff', agua: '#18a8ff' };

// a mudança anda como onda: enche a partir de um ponto e, na volta, a cor nasce de outro
class Onda {
  constructor() { this.k = 0; this.x = this.z = 0; this.modo = 1; this.u = new T.Vector4(0, 0, 0, 1); }
  passo(dt, quer, entra, sai, tE, tS) {
    if (quer && this.k <= 0) { this.modo = 1; [this.x, this.z] = entra(); } else if (!quer && this.k >= 1) { this.modo = -1; [this.x, this.z] = sai(); }
    this.k = clamp(this.k + (quer ? dt / tE : -dt / tS)); const s = this.modo > 0 ? this.k : 1 - this.k, r = (s * s * .75 + s * .25) * ALCANCE; this.u.set(this.x, this.z, r, this.modo);
  }
}

const VS = `varying vec3 vN,vP,vO; varying vec4 vC; varying vec2 vU; attribute vec4 cor4; void main(){ vec3 transformed=position; vec3 objectNormal=normal; vU=uv;
#ifdef FITA
vC=color;
#else
vC=vec4(1.);
#endif
#include <defaultnormal_vertex>
vN=transformedNormal; vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
q=modelMatrix*q; vP=q.xyz; q=viewMatrix*q; vO=-q.xyz; gl_Position=projectionMatrix*q; }`;
const cabeca = 'varying vec3 vN,vP,vO; varying vec4 vC; varying vec2 vU; uniform vec3 uCor; uniform float uT;';
// cheio por dentro e mais claro na beira, como luz atrás de uma folha
const CHEIO = `${cabeca} void main(){ float b=1.-abs(dot(normalize(vN),normalize(vO))); gl_FragColor=vec4(uCor*(.5+.95*b*b+.18*clamp(normalize(vN).y,0.,1.)),1.); }`;
// a trilha tem listras que andam: dá para ler sem depender da cor
const FITA = `${cabeca} void main(){ float s=smoothstep(.32,.4,abs(fract((vP.x+vP.z)*.42-uT*.22)-.5)); gl_FragColor=vec4(uCor*mix(.16,.62,s),vC.a*mix(.6,.95,s)); }`;
const AGUA = `${cabeca} float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float d=-vU.x, m=exp(-abs(d-.5)*1.7), v=n(vec2(vP.x*.9,vU.y*.13-uT*.18)); float f=smoothstep(.055,.0,abs(v-.5))*smoothstep(.6,3.,d); float a=clamp(m*.8+f*.3+.12*smoothstep(0.,2.,d),0.,1.)*smoothstep(-1.4,-.2,d); gl_FragColor=vec4(uCor*(.4+m*.6+f*.35),a); }`;
const material = (frag, cor, m = {}) => { const fita = frag === FITA, q = new T.ShaderMaterial({ vertexShader: fita ? VS.replace('attribute vec4 cor4;', 'attribute vec4 color;') : VS.replace('attribute vec4 cor4;', ''), fragmentShader: frag, uniforms: { uCor: { value: C(cor) }, uT: tempo }, side: T.DoubleSide, ...m }); if (fita) q.defines = { FITA: '' }; return q; };

// pegadas: a pata tem dedos, a bota é comprida
function chao(l) { const P = [], Nn = [], U = []; for (const [x, z, a, b] of l) for (let i = 0; i < 10; i++) for (const [s, t] of [[0, 0], [Math.cos((i + 1) * .6283), Math.sin((i + 1) * .6283)], [Math.cos(i * .6283), Math.sin(i * .6283)]]) { P.push(x + s * a, 0, z + t * b); Nn.push(0, 1, 0); U.push(0, 0); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g; }
const PATA = [[0, -.1, .17, .15], [-.17, .14, .075, .1], [0, .2, .075, .11], [.17, .14, .075, .1]], BOTA = [[0, .14, .14, .24], [0, -.27, .115, .12]], DURA = 170, MAX = 520, O = new T.Object3D();

export class Visao {
  constructor(r, cena, luzes) {
    this.r = r; this.cena = cena; this.comb = new Onda(); this.mata = new Onda(); this.passos = { pata: [], bota: [] }; this.ult = new WeakMap(); for (const l of luzes) l.layers.enableAll();
    this.mat = { perigo: material(CHEIO, TINTAS.perigo), trilha: material(FITA, TINTAS.perigo, { transparent: true, depthWrite: false, depthTest: false }), agua: material(AGUA, TINTAS.agua, { transparent: true, depthWrite: false }), pegadas: material(CHEIO, TINTAS.bicho, { depthTest: false, depthWrite: false }), botas: material(CHEIO, TINTAS.perigo, { depthTest: false, depthWrite: false }) }; for (const k of ['coleta', 'roca', 'bicho', 'peixe']) this.mat[k] = material(CHEIO, TINTAS[k]);
    const inst = (g, m) => { const q = new T.InstancedMesh(g, m, MAX); q.count = 0; q.frustumCulled = false; q.layers.set(9); cena.add(q); return q; }; this.pata = inst(chao(PATA), this.mat.pegadas); this.bota = inst(chao(BOTA), this.mat.botas);
    const t = (d, s = 0) => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: d, samples: s }); this.v = t(true, 2); this.a = [t(false), t(false)]; this.cob = new T.DataTexture(new Uint8Array(N), NX, NZ, T.RedFormat); this.cob.magFilter = this.cob.minFilter = T.LinearFilter; this.cob.unpackAlignment = 1; this.cobK = ''; this.inv = new T.Matrix4();
  }
  tamanho(w, h, f = 1) { this.v.setSize(Math.max(1, w * f | 0), Math.max(1, h * f | 0)); for (const t of this.a) t.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); }
  get ligada() { return this.comb.k > 0 || this.mata.k > 0; }
  limpar() { this.passos = { pata: [], bota: [] }; this.comb = new Onda(); this.mata = new Onda(); this.cobK = ''; }
  // ---------- o tempo ----------
  marcar(jogo) { // quem passou deixa pegada; o bando, só depois que alguém o ouviu
    const t = jogo.t, anda = (q, l, d) => { if (!q.anda) return; const u = this.ult.get(q); if (u && (u.x - q.x) ** 2 + (u.z - q.z) ** 2 < d * d) return; const s = u ? -u.s : 1; this.ult.set(q, { x: q.x, z: q.z, s }); l.push({ x: q.x + Math.cos(q.rumo) * .2 * s, z: q.z - Math.sin(q.rumo) * .2 * s, r: q.rumo, t }); if (l.length > MAX) l.shift(); };
    for (const b of jogo.v.bichos) if (b.est !== 'cai') anda(b, this.passos.pata, .85); if (jogo.tr.b?.ouvido) for (const e of jogo.inim) if (e.est !== 'cai') anda(e, this.passos.bota, .95);
  }
  passo(dt, jogo, querC, querM, trilha, fogo, olho, quieto) { this.marcar(jogo); if (jogo.clima.chuva > .1 && this.agoraT !== undefined) { const some = Math.max(0, jogo.t - this.agoraT) * jogo.clima.chuva * 6; for (const l of [this.passos.pata, this.passos.bota]) for (const p of l) p.t -= some; } this.agoraT = jogo.t; this.fixa = quieto; this.comb.passo(dt, querC, trilha, fogo, 6, 5); this.mata.passo(dt, querM, olho, olho, .9, .5); if (this.mata.k > 0) this.esconderijos(jogo); }
  esconderijos(jogo) { // perto da trilha aberta, onde a mata esconde gente
    const k = jogo.tr.versao + '/' + (jogo.m.mexeu || 0); if (k === this.cobK) return; this.cobK = k; const d = this.cob.image.data; d.fill(0); const visto = new Set(); for (const t of jogo.tr.l) for (const q of t.pts) if (q.aberta) for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = q.x + i * 2, z = q.z + j * 2, c = cel(x, z); if (c < 0 || visto.has(c) || i * i + j * j > 26) continue; visto.add(c); if (!jogo.m.mata[c] && jogo.m.base[c] > 1e5) continue; if (jogo.m.cobertura(cx(c), cz(c)) >= .42 && !jogo.tr.perto(cx(c), cz(c), 2.4)) d[c] = 255; } this.cob.needsUpdate = true;
  }
  pegadas(jogo) { for (const [l, m] of [[this.passos.pata, this.pata], [this.passos.bota, this.bota]]) { let k = 0; for (const p of l) { const v = 1 - (jogo.t - p.t) / DURA; if (v <= 0 || v > 1) continue; O.position.set(p.x, Math.max(0, altura(p.x, p.z)) + .1, p.z); O.rotation.set(0, p.r, 0); O.scale.setScalar(.5 + .75 * Math.sqrt(v)); O.updateMatrix(); m.setMatrixAt(k++, O.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; } }
  // ---------- desenho ----------
  // grupos: [malhas, material ou null para a cor da própria coisa]
  desenhar(lente, cam, jogo, t, G) {
    const u = lente.uL; u.uOC.value.copy(this.comb.u); u.uOM.value.copy(this.mata.u); u.uK.value.set(this.comb.k > 0 ? this.fixa ? this.comb.k : 1 : 0, this.mata.k > 0 ? this.fixa ? this.mata.k : 1 : 0); if (this.fixa) { u.uOC.value.set(0, 0, 1e4, 1); u.uOM.value.set(0, 0, 1e4, 1); } if (!this.ligada) return;
    const combate = this.comb.k > 0, r = this.r, cena = this.cena, l = combate ? [[G.vida, null], [G.trilha, this.mat.trilha], [G.bando, null], [G.marcas, null]] : [[G.agua, this.mat.agua], [G.trilha, this.mat.trilha], [G.roca, this.mat.roca], [G.coleta, this.mat.coleta], [G.peixe, this.mat.peixe], [G.bicho, this.mat.bicho], [G.cheiro || [], null], [G.vida, null], [G.bando, null], [G.marcas, null]];
    this.pegadas(jogo); if (this.mata.k > 0) l.splice(combate ? 2 : 1, 0, [[this.pata], this.mat.pegadas], [[this.bota], this.mat.botas]);
    // o perigo respira devagar, sem piscar
    const bate = this.fixa ? 1 : 1 + .2 * Math.sin(t * 2.4); this.mat.trilha.uniforms.uCor.value.set(TINTAS.perigo).multiplyScalar(bate); const laranja = C(TINTAS.bando).multiplyScalar(1.35 * bate); for (const p of G.povos) p.neon.value.set(laranja.r, laranja.g, laranja.b, 1);
    const fundo = cena.background, nevoa = cena.fog, mask = cam.layers.mask, cor = r.getClearColor(new T.Color()), alfa = r.getClearAlpha(), auto = r.autoClear; cena.background = null; cena.matrixWorldAutoUpdate = false; r.autoClear = false; r.setRenderTarget(this.v); r.setClearColor(0, 0); r.clear(); cam.layers.set(10);
    for (const [malhas, m] of l) { const on = malhas.filter(q => q.visible && q.count !== 0); if (!on.length) continue; const antes = on.map(q => q.layers.mask); for (const q of on) q.layers.set(10); cena.overrideMaterial = m; r.render(cena, cam); on.forEach((q, i) => { q.layers.mask = antes[i]; }); }
    cena.overrideMaterial = null; cena.background = fundo; cena.fog = nevoa; cena.matrixWorldAutoUpdate = true; cam.layers.mask = mask; r.autoClear = auto; r.setClearColor(cor, alfa); for (const p of G.povos) p.neon.value.w = 0;
    lente.borrar(this.v, this.a, .8); lente.borrar(this.a[0], this.a, 1.3); u.uV.value = this.v.texture; u.uVb.value = this.a[0].texture; u.uCob.value = this.cob; u.uInv.value.copy(this.inv.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert()); u.uCam.value.copy(cam.position); u.uT.value = t;
  }
}
