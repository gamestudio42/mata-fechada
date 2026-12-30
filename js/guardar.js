// A partida guardada no navegador. O estado das regras é uma teia de objetos que apontam uns para os outros:
// cada um vira uma linha numerada e as setas viram números. O mapa não é escrito inteiro, só o que mudou nele.
import { Jogo } from './jogo.js';
import { Vida } from './vida.js';
import { Saberes } from './saberes.js';
import { Trilhas } from './trilha.js';
import { Coleta } from './coleta.js';
import { Clima } from './clima.js';
import { Perigos } from './perigos.js';
import { Mapa, CASAS, casasIniciais } from './mapa.js';
import { POVO } from './povo.js';
import { rng } from './util.js';
export const VERSAO = 2; // muda quando uma partida antiga deixa de servir: aí o jogo começa uma nova
const CHAVE = 'mata-partida', CLASSES = { Jogo, Vida, Saberes, Trilhas, Coleta, Clima, Perigos };
const DESENHO = new Set(['malha', 'n', 'y', 'enc', 'dono']), simples = v => v === null || typeof v === 'string' || typeof v === 'boolean' || Number.isFinite(v);

export function congelar(jogo) {
  const l = [], num = new Map(), fila = [], m = jogo.m;
  const v = x => {
    if (simples(x)) return x; if (typeof x === 'number') return { n: String(x) }; if (x === jogo.R) return { r: 1 }; if (x === m) return { m: 1 };
    if (typeof x !== 'object') throw Error('não sei guardar ' + typeof x); if (m.arvores[x.i] === x) return { a: x.i };
    if (!num.has(x)) { num.set(x, l.length); l.push(null); fila.push(x); } return { o: num.get(x) };
  };
  const campos = o => { const r = {}; for (const k in o) if (o[k] !== undefined) r[k] = v(o[k]); return r; }; v(jogo);
  for (let i = 0; i < fila.length; i++) { // a fila cresce enquanto se anda por ela
    const x = fila[i], P = Object.getPrototypeOf(x), k = Object.keys(CLASSES).find(k => CLASSES[k].prototype === P);
    l[i] = k ? { c: k, v: campos(x) } : Array.isArray(x) ? { l: Array.from(x, q => q === undefined ? null : v(q)) } : x instanceof Map ? { p: [...x].map(([a, b]) => [v(a), v(b)]) } : x instanceof Set ? { s: [...x].map(v) } : P === Object.prototype ? { v: campos(x) } : (() => { throw Error('não sei guardar ' + P?.constructor?.name); })();
  }
  const novas = CASAS.slice(POVO.casas.length), limpo = new Mapa(), arvores = [], base = [];
  m.arvores.forEach((a, i) => { const b = limpo.arvores[i], r = {}; for (const k in a) if (!DESENHO.has(k) && a[k] !== b[k] && a[k] !== undefined) { if (!simples(a[k])) throw Error('árvore: ' + k); r[k] = a[k]; } if (Object.keys(r).length) arvores.push([i, r]); });
  m.base.forEach((b, c) => { if (b !== limpo.base[c]) base.push([c, b]); });
  return { l, sorte: jogo.R.ler(), casas: novas, mapa: { arvores, base, mexeu: m.mexeu || 0 } };
}

export function descongelar(g) {
  casasIniciais(g.casas); const m = new Mapa(), R = rng(0); R.por(g.sorte);
  for (const [i, r] of g.mapa.arvores) { const a = m.arvores[i]; Object.assign(a, r); if (!a.viva && a.dentro) m.somar(a, -1); } for (const [c, b] of g.mapa.base) m.base[c] = b; m.mexeu = g.mapa.mexeu;
  const o = g.l.map(x => x.l ? [] : x.p ? new Map() : x.s ? new Set() : x.c ? Object.create(CLASSES[x.c].prototype) : {});
  const v = x => x === null || typeof x !== 'object' ? x : x.n ? Number(x.n) : x.r ? R : x.m ? m : 'a' in x ? m.arvores[x.a] : o[x.o];
  g.l.forEach((x, i) => { if (x.l) for (const q of x.l) o[i].push(v(q)); else if (x.p) for (const [a, b] of x.p) o[i].set(v(a), v(b)); else if (x.s) for (const q of x.s) o[i].add(v(q)); else for (const k in x.v) o[i][k] = v(x.v[k]); });
  const j = o[0]; for (const p of j.gente) if (p.faz?.a) p.faz.a.dono = p; for (const q of j.obras) { if (q.tipo === 'cerca') m.cerca[q.c] = q; if (q.tipo === 'arm') m.arm[q.c] = q; if (q.peca && q.lar === undefined) m.pecas.push(q); } m.refazer(); return j;
}

const ler = () => { try { const g = JSON.parse(localStorage.getItem(CHAVE)); return g?.versao === VERSAO && g.povo === POVO.aldeia ? g : null; } catch { return null; } };
export function guardar(jogo, tela) { try { localStorage.setItem(CHAVE, JSON.stringify({ versao: VERSAO, povo: POVO.aldeia, dia: jogo.dia, gente: jogo.total, tela, jogo: congelar(jogo) })); return true; } catch (e) { console.warn('a partida não foi guardada:', e.message); return false; } }
export const espiar = () => { const g = ler(); return g && { dia: g.dia, gente: g.gente }; };
export const soltarGuardado = () => { try { localStorage.removeItem(CHAVE); } catch { } };
export function abrirGuardado() { const g = ler(); if (!g) return null; try { return { jogo: descongelar(g.jogo), tela: g.tela }; } catch (e) { console.warn('a partida guardada não abriu:', e.message); casasIniciais(); soltarGuardado(); return null; } }
