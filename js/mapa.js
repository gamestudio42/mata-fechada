// O lugar: rio, trilha, clareira, árvores e a grade por onde se anda. Sem nada de desenho, para dar para testar fora do navegador.
import { clamp, lerp, liso, ruido, sorte2 } from './util.js';
import { POVO } from './povo.js';

export const X0 = -136, Z0 = -112, NX = 116, NZ = 104, C = 2, N = NX * NZ;
const noAntes = (x, z) => x > -95 && x < 95 && z > -71 && z < 71;
export const naArea = (x, z) => x > -128 && x < 72 && z > -105 && z < 82; // até onde bicho e planta de longe podem ficar
export const VILA = { x: 0, z: 28, r: 25 }, ROCA = { x: -31, z: 37, r: 10 };

// ---------- rio ----------
const PR = [[-260, 120], [-160, 88], [-110, 71], [-72, 67], [-40, 58], [-10, 43], [20, 34], [45, 39], [72, 52], [110, 48], [160, 62], [260, 90]];
export function rioX(z) { let i = 0; while (i < PR.length - 2 && PR[i + 1][0] < z) i++; const [z0, x0] = PR[i], [z1, x1] = PR[i + 1], a = PR[i - 1] || PR[i], b = PR[i + 2] || PR[i + 1], L = z1 - z0, t = (z - z0) / L, m0 = (x1 - a[1]) / (z1 - a[0] || L) * L, m1 = (b[1] - x0) / (b[0] - z0 || L) * L, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * x0 + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * x1 + (t3 - t2) * m1 + 4.8; }
export const rioMeia = z => 13 + 1.6 * Math.sin(z * .06 + 1);
export function rioDist(x, z) { const s = (rioX(z + 1) - rioX(z - 1)) / 2; return Math.abs(x - rioX(z)) / Math.sqrt(1 + s * s) - rioMeia(z) + (ruido(x / 5, z / 5) - .5) * 1.4; }

// ---------- trilha ----------
export const TRILHA = []; // ninguém abriu caminho ainda
export const BANHADO = { x: 25, z: -7, r: 8.5 }, PINHAL = { x: -36, z: 8, r: 17 };
export const BREJOS = [BANHADO, { x: -58, z: -86, r: 11 }], PINHAIS = [PINHAL, { x: -114, z: -18, r: 15 }]; // os segundos ficam longe, no mapa novo
const brejo = (b, x, z) => Math.hypot(x - b.x, (z - b.z) * .85) - b.r - (ruido(x / 4 + 9, z / 4) - .5) * 5; export const banhadoDist = (x, z) => Math.min(brejo(BREJOS[0], x, z), brejo(BREJOS[1], x, z));
export const PORTO = [[12, 28], [18, 29], [26, 31]], PRAROCA = [[-14, 31], [-22, 35], [-30, 37]];
const dLinha = (l, x, z) => { let m = 1e9; for (let i = 0; i < l.length - 1; i++) { const [ax, az] = l[i], bx = l[i + 1][0] - ax, bz = l[i + 1][1] - az, t = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1)), dx = x - ax - bx * t, dz = z - az - bz * t, d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); };
export const trilhaDist = (x, z) => dLinha(TRILHA, x, z);
export const caminhoDist = (x, z) => Math.min(dLinha(TRILHA, x, z), dLinha(PORTO, x, z), dLinha(PRAROCA, x, z));
export const vilaDist = (x, z) => Math.hypot((x - VILA.x) / 1.12, z - VILA.z) - VILA.r - (ruido(x / 8 + 7, z / 8) - .5) * 5;
export const rocaDist = (x, z) => Math.hypot(x - ROCA.x, z - ROCA.z) - ROCA.r - (ruido(x / 5, z / 5 + 30) - .5) * 3;
export const portoDist = (x, z) => Math.max(Math.abs(x - 21) - 6, Math.abs(z - 30) - 6.5) - (ruido(x / 5 + 3, z / 5) - .5) * 3;
export const praiaDist = () => 1e3;
// a clareira abaixo da roça deixa ver as plantas de onde a câmera fica
export const abertoDist = (x, z) => Math.min(vilaDist(x, z), Math.hypot(x + 30, z - 49) - 8.5 - (ruido(x / 5, z / 5 + 9) - .5) * 4, rocaDist(x, z), portoDist(x, z), praiaDist(x, z), caminhoDist(x, z) - 2.1);

// ---------- relevo ----------
export function altura(x, z) {
  const d = rioDist(x, z), a = Math.min(vilaDist(x, z), rocaDist(x, z), portoDist(x, z)); const morro = ((ruido(x / 38 + 4, z / 38) - .38) * 9 + (ruido(x / 14, z / 14 + 8) - .5) * 1.8) * liso(3, 45, d) * liso(-2, 26, a) * lerp(.35, 1, liso(1, 9, caminhoDist(x, z)));
  const terra = .95 + (ruido(x / 6 + 40, z / 6) - .5) * .22 + Math.max(-.5, morro) + liso(120, 230, Math.hypot(x, z)) * ruido(x / 60 + 9, z / 60) * 22, brejo = liso(1.5, -2.5, banhadoDist(x, z)), praia = liso(4, -4, praiaDist(x, z));
  return lerp(lerp(terra, .1 + (ruido(x / 2.6, z / 2.6 + 20) - .5) * .75, brejo), -1.9, liso(lerp(2.4, 7, praia), -3.5, d));
}

// ---------- árvores ----------
const PASSO = 4;
export function plantar() { // as da área de jogo têm célula; as de fora só enfeitam
  const l = []; let conta = 0; for (let j = -58; j < 27; j++) for (let i = -60; i < 48; i++) {
    const a = sorte2(i, j), b = sorte2(i + 300, j), c = sorte2(i, j + 300), x = (i + .5 + (a - .5) * .7) * PASSO, z = (j + .5 + (b - .5) * .7) * PASSO, dentro = x > X0 + 1 && x < X0 + NX * C - 1 && z > Z0 + 1 && z < Z0 + NZ * C - 1;
    if (rioDist(x, z) < 2.6 || abertoDist(x, z) < 1.7) continue; const ralo = ruido(x / 15 + 60, z / 15) < .17, perto = t => Math.hypot(t.x - x, t.z - z) < 4.5;
    const antes = j >= -40 && i >= -47 && brejo(BREJOS[0], x, z) >= 1 && !TAQUARAIS.slice(0, 3).some(perto) && !(ralo && noAntes(x, z)) ? conta++ : -1; // o número da árvore no mapa antigo: a partida guardada aponta para ele
    if (banhadoDist(x, z) < 1 || TAQUARAIS.some(perto) || ralo && dentro) continue;
    const borda = liso(9, 1.5, abertoDist(x, z)), k = (.82 + c * .5) * lerp(1, .84, borda); l.push({ i: l.length, antes, x, z, k, tipo: pinheiro(x, z, i, j) ? 6 : (q => q < .36 ? 0 : q < .62 ? 1 : q < .75 ? 2 : q < .87 ? 3 : q < .9 ? 5 : 4)(sorte2(i + 90, j + 50)), g: a * 6.28, cor: b, dentro, viva: true, marca: false, dono: null });
  } return l;
}
// araucárias: um pinhal grande a oeste da aldeia e manchas pelos altos
function pinheiro(x, z, i, j) { const m = Math.max(...PINHAIS.map(P => liso(P.r + 5, P.r - 6, Math.hypot(x - P.x, z - P.z))), liso(.56, .72, ruido(x / 26 + 11, z / 26 + 5))); return sorte2(i + 41, j + 17) < .04 + m * .62; }
export const TAQUARAIS = [{ x: 26, z: 9 }, { x: 25, z: 51 }, { x: -26, z: 9 }, { x: -106, z: 34 }, { x: 34, z: -84 }];
// casas longas em volta do pátio. Cada família mora num vão, e LARES diz em qual casa e onde
export const CASAS = [], LARES = []; function por(c) { const n = c.vaos || 1, i = CASAS.push(c) - 1; for (let k = 0; k < n; k++) { const u = ((k + .5) / n * 2 - 1) * c.l * .94; LARES.push({ casa: i, u, x: c.x + Math.sin(c.g) * u, z: c.z + Math.cos(c.g) * u }); } }
export function casasIniciais(novas = []) { CASAS.length = LARES.length = 0; [...POVO.casas, ...novas].forEach(por); } casasIniciais();
export const naCasa = (x, z, f = 0) => CASAS.findIndex(c => { const s = Math.sin(c.g), k = Math.cos(c.g), dx = x - c.x, dz = z - c.z; return Math.abs(dx * k - dz * s) < c.w + f && Math.abs(dx * s + dz * k) < c.l + f; });
export const porta = i => { const L = LARES[i], c = CASAS[L.casa], s = Math.sin(c.g), k = Math.cos(c.g), l = Math.sign((VILA.x - c.x) * k - (VILA.z - c.z) * s) || 1; return { x: L.x + k * l * (c.w + .9), z: L.z - s * l * (c.w + .9) }; };
export const larEm = (casa, x, z) => { let m = -1, md = 1e9; LARES.forEach((l, i) => { const e = Math.hypot(l.x - x, l.z - z); if (l.casa === casa && e < md) { md = e; m = i; } }); return m; };

export const cel = (x, z) => { const i = Math.floor((x - X0) / C), j = Math.floor((z - Z0) / C); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
export const cx = c => X0 + (c % NX + .5) * C, cz = c => Z0 + ((c / NX | 0) + .5) * C;
const VIZ = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

export class Mapa {
  constructor() {
    this.arvores = plantar(); this.dentro = this.arvores.filter(a => a.dentro); this.mata = new Uint8Array(N); this.base = new Float32Array(N); this.cerca = new Array(N).fill(null); this.arm = new Array(N).fill(null);
    for (let c = 0; c < N; c++) { const x = cx(c), z = cz(c); this.base[c] = rioDist(x, z) < -.4 ? 1e6 : naCasa(x, z, .5) >= 0 ? 1e6 : caminhoDist(x, z) < 2 ? 1 : abertoDist(x, z) < 1 ? 1.15 : rioDist(x, z) < 3.4 ? 5 : banhadoDist(x, z) < 0 ? 7 : 3.2; }
    this.pecas = []; this.perto = new Map(); for (const a of this.arvores) if (a.dentro) { this.somar(a, 1); const k = this.balde(a.x, a.z); (this.perto.get(k) || this.perto.set(k, []).get(k)).push(a); }
    this.vila = new Float64Array(N); this.refazer();
  }
  balde(x, z) { return Math.floor(x / 10) * 1000 + Math.floor(z / 10); }
  *emVolta(x, z, r) { for (let i = Math.floor((x - r) / 10); i <= Math.floor((x + r) / 10); i++) for (let j = Math.floor((z - r) / 10); j <= Math.floor((z + r) / 10); j++) for (const a of this.perto.get(i * 1000 + j) || []) if ((a.x - x) ** 2 + (a.z - z) ** 2 < r * r) yield a; }
  somar(a, s) { const c0 = cel(a.x, a.z); for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = c0 % NX + di, j = (c0 / NX | 0) + dj; if (i < 0 || j < 0 || i >= NX || j >= NZ) continue; const c = j * NX + i; if (Math.hypot(cx(c) - a.x, cz(c) - a.z) < 2.9) { this.mata[c] += s; if (s < 0 && !this.mata[c] && this.base[c] < 1e5) this.base[c] = Math.min(this.base[c], 1.4); } } }
  derrubar(a) { if (!a.viva) return; a.viva = false; a.marca = false; this.somar(a, -1); this.mexeu = (this.mexeu || 0) + 1; this.refazer(); }
  renascer(a) { if (a.viva) return; a.viva = true; a.cresce = .12; a.dono = null; this.somar(a, 1); this.mexeu = (this.mexeu || 0) + 1; this.refazer(); }
  // quanta mata há em volta, de 0 a 1: é o que esconde gente e armadilha
  cobertura(x, z, r = 8.5) { let n = 0; for (const a of this.emVolta(x, z, r)) if (a.viva && !(a.cresce < .6)) n++; return clamp(n / (r * r * 3.14 / 16 * .62)); }
  custo(c) { let v = this.base[c]; if (v > 1e5) return v; if (this.mata[c]) v = 4.4; const p = this.cerca[c]; if (p && p.pronta) v += 9 + p.vida / 11; const a = this.arm[c]; if (a && a.armada && a.vista) v += 14; return v; }
  refazer() { this.velho = true; }
  casaNova(c) { por(c); for (let i = 0; i < N; i++) if (naCasa(cx(i), cz(i), .5) === CASAS.length - 1) this.base[i] = 1e6; this.refazer(); }
  // verdadeiro onde a gente da aldeia não pisa: dentro de casa ou em cima de uma peça
  barra(x, z, f = .3) { if (naCasa(x, z, f) >= 0) return true; for (const p of this.pecas) if ((p.x - x) ** 2 + (p.z - z) ** 2 < (p.r * .72 + f) ** 2) return true; return false; }
  campos() { if (!this.velho) return; this.velho = false; const k = new Float64Array(N); for (let c = 0; c < N; c++) k[c] = this.custo(c); this.k = k; this.inundar(this.vila, cel(VILA.x, VILA.z), k); this.versao = (this.versao || 0) + 1; }
  inundar(D, ini, k) { // Dijkstra com monte binário
    D.fill(1e9); D[ini] = 0; const H = [ini], P = [0]; const sobe = i => { while (i) { const p = i - 1 >> 1; if (P[p] <= P[i]) break; [P[p], P[i]] = [P[i], P[p]]; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, desce = () => { let i = 0; for (;;) { let m = i, a = 2 * i + 1; if (a < P.length && P[a] < P[m]) m = a; if (a + 1 < P.length && P[a + 1] < P[m]) m = a + 1; if (m === i) return; [P[m], P[i]] = [P[i], P[m]]; [H[m], H[i]] = [H[i], H[m]]; i = m; } };
    while (H.length) { const c = H[0], d = P[0], h = H.pop(), p = P.pop(); if (H.length) { H[0] = h; P[0] = p; desce(); } if (d > D[c]) continue; const i = c % NX, j = c / NX | 0;
      for (const [a, b, l] of VIZ) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= NX || z >= NZ) continue; const n = z * NX + x; let w = k[n]; if (l > 1) w = Math.max(w, k[j * NX + x], k[z * NX + i]); if (w > 1e5) continue; const e = d + (w + k[c]) * .5 * l; if (e < D[n]) { D[n] = e; H.push(n); P.push(e); sobe(H.length - 1); } } }
  }
  seguinte(D, c) { let m = -1, md = D[c]; const i = c % NX, j = c / NX | 0; for (const [a, b, l] of VIZ) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= NX || z >= NZ) continue; const n = z * NX + x; if (l > 1 && Math.max(this.k[j * NX + x], this.k[z * NX + i]) > this.k[n] + 6) continue; if (D[n] < md) { md = D[n]; m = n; } } return m; }
}
