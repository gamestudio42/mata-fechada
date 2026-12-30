// As plantas de cada lugar: onde cada uma vai, em que tempo dá fruta e o que faz pela aldeia. Regras puras.
// Os meses vêm das fichas do catálogo e viram os dois tempos do ano do jogo: ara pyau de setembro a fevereiro, ara yma de março a agosto. Essa divisão, os prazos e as quantidades são do jogo.
import { clamp } from './util.js';
import { POVO } from './povo.js';
import { VILA, PINHAIS, X0, Z0, NX, NZ, C, rioDist, abertoDist, banhadoDist } from './mapa.js';
export const PES = Object.fromEntries(Object.entries(POVO.pecas).filter(([, k]) => k.pe));
export const LUGARES = { mata: 'na mata fechada', rio: 'na beira do rio', pinhal: 'no pinhal', brejo: 'no brejo' };
// até onde a aldeia vai buscar. Começa perto e cresce com casa nova e com mais gente; nunca encolhe
export const PERTO = 66, LONGE = 145;
export const mes = ano => (8 + Math.floor(ano * 12)) % 12 + 1; // o ano do jogo começa em setembro
export const naEpoca = (K, ano) => !K.meses || K.meses.includes(mes(ano));
export function epoca(K) { if (!K.meses) return 'O ano todo'; const y = K.meses.map(m => m >= 3 && m <= 8 ? 'Ara yma' : 'Ara pyau'), a = y[0], b = y.at(-1); return a === b && y.every(q => q === a) ? a : `De ${a.toLowerCase()} a ${b.toLowerCase()}`; }
// o motivo de a planta não vir bem ali, ou null
export function foraDoLugar(j, tipo, x, z) {
  const k = PES[tipo].pe, m = j.m, ok = { mata: () => abertoDist(x, z) > 2.2 && m.cobertura(x, z) >= .2, rio: () => rioDist(x, z) < 8 || k.roca && j.v.talhoes.some(t => Math.hypot(t.x - x, t.z - z) < 11), pinhal: () => abertoDist(x, z) > 1.2 && PINHAIS.some(p => Math.hypot(x - p.x, z - p.z) < p.r + 3), brejo: () => banhadoDist(x, z) < 4 }[k.lugar]();
  return ok ? null : `${POVO.pecas[tipo].n} vem bem ${LUGARES[k.lugar]}${k.roca ? ' ou ao lado da roça' : ''}`;
}
// lugares que recebem a planta, espalhados, do mais perto para o mais longe
export function lugaresDe(j, tipo, quantos = 14) {
  const l = []; for (let b = 1; b < NZ; b += 1) for (let a = 1; a < NX; a += 1) { const x = X0 + a * C, z = Z0 + b * C, d = Math.hypot(x - VILA.x, z - VILA.z); if (d < j.terras && !foraDoLugar(j, tipo, x, z)) l.push({ x, z, d }); }
  l.sort((p, q) => p.d - q.d); const s = []; for (const q of l) { if (s.length >= quantos) break; if (s.some(p => Math.hypot(p.x - q.x, p.z - q.z) < 5)) continue; if (!j.podePeca(tipo, q.x, q.z)) s.push(q); } return s;
}
export const madura = (j, tipo) => j.m.pecas.some(o => o.tipo === tipo && o.pronta && o.idade >= PES[tipo].pe.cresce);
export const cresceu = o => clamp(o.idade / PES[o.tipo].pe.cresce);
