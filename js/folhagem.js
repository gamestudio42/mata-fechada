// As plantas das cartas e dos menus, desenhadas por código.
import { rng } from './util.js';
export const VERDES = ['#1f4a10', '#2f6b18', '#3f8a22', '#5fae2e', '#1d5a3a', '#7cc043'], PALHA = ['#8f8f3a', '#a9a548', '#6f7a2c'], RISCO = '#0d1407';
const um = (R, l) => l[R() * l.length | 0];
const LX = -.45, LY = -.89;
export function duas(w, h, e = document.createElement('canvas')) { e.width = w; e.height = h; const c = e.getContext('2d'), t = e.traco ||= document.createElement('canvas'); t.width = w; t.height = h; const l = t.getContext('2d'); for (const q of [c, l]) { q.lineJoin = q.lineCap = 'round'; q.strokeStyle = RISCO; } c.traco = l; return [e, c]; }
export function juntar(c) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(c.traco.canvas, 0, 0); c.restore(); return c.canvas; }
export function limpar(c, p) { const l = c.traco; l.setTransform(c.getTransform()); l.globalCompositeOperation = 'destination-out'; l.fill(p); l.lineWidth = c.lineWidth * 2.6; l.stroke(p); l.globalCompositeOperation = 'source-over'; l.lineWidth = c.lineWidth; l.strokeStyle = c.strokeStyle; return l; }
export function linha(c, p) { const l = c.traco; if (!l) return c.stroke(p); l.setTransform(c.getTransform()); l.lineWidth = c.lineWidth; l.strokeStyle = c.strokeStyle; l.stroke(p); }
export function folha(c, x, y, a, L, w, cor, veio) {
  c.save(); c.translate(x, y); c.rotate(a);
  if (!c.traco) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .4, -w, L, 0); c.quadraticCurveTo(L * .4, w, 0, 0); c.fillStyle = cor; c.fill(); c.stroke(); if (veio) { c.beginPath(); c.moveTo(0, 0); c.lineTo(L * .85, 0); c.stroke(); } c.restore(); return; }
  const m = c.getTransform(), s = -(LX * m.c + LY * m.d) > 0 ? 1 : -1, g = L / c.lineWidth, p = new Path2D(), q = new Path2D(); p.moveTo(0, 0); p.quadraticCurveTo(L * .4, -w, L, 0); p.quadraticCurveTo(L * .4, w, 0, 0); c.fillStyle = cor; c.fill(p);
  q.moveTo(0, 0); q.quadraticCurveTo(L * .4, w * s, L, 0); c.fillStyle = '#0d140730'; if (g > 9) c.fill(q);
  const l = limpar(c, p); l.stroke(q);
  if (g > 22) { const o = new Path2D(); o.moveTo(0, 0); o.quadraticCurveTo(L * .4, -w * s, L, 0); l.setLineDash([L * .3, L * .46, L * .4, 0]); l.stroke(o); l.setLineDash([]); if (veio) { const v = new Path2D(); v.moveTo(L * .1, 0); v.lineTo(L * .62, 0); l.stroke(v); } }
  c.restore();
}
function fronde(c, x, y, a, L, curva, cor, n, lf) { let px = x, py = y, g = a; for (let i = 1; i <= n; i++) { g += curva / n; const q = L / n, nx = px + Math.cos(g) * q, ny = py + Math.sin(g) * q, k = lf * Math.sin(.35 + 2.7 * i / (n + 1)); folha(c, nx, ny, g - 1.05, k, k * .24, cor); folha(c, nx, ny, g + 1.05, k, k * .24, cor); { const p = new Path2D(); p.moveTo(px, py); p.lineTo(nx, ny); linha(c, p); } px = nx; py = ny; } folha(c, px, py, g, lf * .7, lf * .16, cor); }
// cada família tem a sua planta no fundo do retrato
export const PLANTAS = {
  capim(c, R, x, y, a, s) { const cor = um(R, PALHA); for (let i = 0; i < 13; i++) { const t = (i - 6) / 6; folha(c, x + t * s * .12, y, a + t * .75 + (R() - .5) * .16, s * (.7 + R() * .5), s * .05, i % 3 ? cor : PALHA[1]); } },
  larga(c, R, x, y, a, s) { const cor = um(R, VERDES); for (const t of [-1.15, 1.15, -.6, .6, 0]) folha(c, x, y, a + t, s * (.95 - Math.abs(t) * .12), s * .24, cor, true); },
  palma(c, R, x, y, a, s) { const cor = um(R, VERDES); for (const t of [-1, 1, -.55, .55, 0]) fronde(c, x, y, a + t * .8, s * 1.05, t * .9, cor, 7, s * .32); },
  samambaia(c, R, x, y, a, s) { const cor = um(R, VERDES.slice(2)); for (const t of [-.9, .9, -.3, .4]) fronde(c, x, y, a + t * .7, s, t * 1.7, cor, 9, s * .2); },
  roseta(c, R, x, y, a, s) { const cor = um(R, VERDES); for (let i = 0; i < 11; i++) { const t = (i % 2 ? 1 : -1) * (1 - i / 11); folha(c, x, y, a + t * 1.35, s * (.75 + .2 * R()), s * .12, i % 3 ? cor : VERDES[5]); } },
  taquara(c, R, x, y, a, s) { for (let i = 0; i < 4; i++) { const g = a + (i - 1.5) * .22, cor = VERDES[3 + i % 2]; for (let k = 0; k < 4; k++) { const r = s * (.35 + k * .22), X = x + Math.cos(g) * r, Y = y + Math.sin(g) * r; folha(c, X, Y, g - .8, s * .34, s * .06, cor); folha(c, X, Y, g + .8, s * .34, s * .06, cor); } const p = new Path2D(); p.moveTo(x, y); p.lineTo(x + Math.cos(g) * s * 1.1, y + Math.sin(g) * s * 1.1); linha(c, p); } },
};
export const TIPOS = Object.keys(PLANTAS);
export const tela = (w, h) => { const e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d'); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = RISCO; return [e, c]; };
// moita de borda irregular, a base de toda a mata recortada
export function moita(c, R, x, y, r, cor) {
  const l = [], p = new Path2D(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, q = r * (i % 2 ? .78 : 1.08) * (.92 + R() * .16); l.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); p.lineTo(...l[i]); } p.closePath(); c.fillStyle = cor; c.fill(p); if (!c.traco) return c.stroke(p);
  const t = limpar(c, p), o = new Path2D(), m = c.getTransform(), g = Math.atan2(m.b, m.a), k = Math.abs(x * 7.3 + y * 3.1 + r) | 0; let on = false;
  for (let i = 0; i < 18; i++) { const a = (i + .5) / 18 * 6.283 + g, luz = Math.cos(a) * LX + Math.sin(a) * LY, abre = luz > .3 ? (i + k) % 5 !== 0 : (i + k) % 9 === 0; if (abre) { on = false; continue; } if (!on) o.moveTo(...l[i]); o.lineTo(...l[i + 1]); on = true; } t.stroke(o);
}
// fundo do retrato: papel claro no meio e a mata subindo pelos lados
export function fundo(w, h, id, familia) {
  const R = rng(id * 97 + 13), [e, c] = duas(w, h), s = w * .4, dele = TIPOS[familia % TIPOS.length]; c.fillStyle = '#fbfaee'; c.fillRect(0, 0, w, h); c.lineWidth = Math.max(1, w / 170);
  for (let i = 0; i < 9; i++) moita(c, R, w * i / 8, h * (1.02 - Math.abs(i - 4) * .07), w * .13, VERDES[i % 2]);
  for (let i = 0; i < 6; i++) { const l = i % 2 ? 1 : 0, k = i >> 1; PLANTAS[i % 3 === 2 ? um(R, TIPOS) : dele](c, R, l ? w * 1.03 : -w * .03, h * (.42 + k * .25), l ? -2.35 + R() * .4 : -.8 - R() * .4, s * (.85 + R() * .3)); }
  return juntar(c);
}
// ficha redonda: uma rodela de tronco com a casca em volta e marcas na cor da família, como ficha de pôquer
export function rodela(cor, T = 200) {
  const R = rng(77), [e, c] = duas(T, T), m = T / 2, volta = (r, q, n = 60) => { const p = new Path2D(); for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = r * (1 - q * R()); p.lineTo(m + Math.cos(a) * k, m + Math.sin(a) * k); } p.closePath(); return p; }, arco = (r, a, b) => { const p = new Path2D(); p.arc(m, m, r, a, b); return p; };
  c.lineWidth = 3.5; const v = volta(m * .97, .05); c.fillStyle = '#5a3a1e'; c.fill(v); c.traco.lineWidth = 3.5; c.traco.save(); c.traco.beginPath(); c.traco.moveTo(m, m); c.traco.arc(m, m, T, -.75, 3.35); c.traco.closePath(); c.traco.moveTo(m, m); c.traco.arc(m, m, T, 3.75, 4.2); c.traco.closePath(); c.traco.clip(); c.traco.stroke(v); c.traco.restore();
  c.fillStyle = '#dcb67e'; c.fill(volta(m * .86, .015)); c.lineWidth = 2; linha(c, arco(m * .86, 2.7, 4.3)); linha(c, arco(m * .86, 5.1, 7.9));
  for (let i = 0; i < 6; i++) { const a = i * 1.0472 + .52, p = new Path2D(); p.arc(m, m, m * .86, a - .2, a + .2); p.arc(m, m, m * .6, a + .2, a - .2, true); p.closePath(); c.fillStyle = cor; c.fill(p); const q = new Path2D(), s = i > 1 && i < 5 ? -1 : 1; q.moveTo(m + Math.cos(a + .2 * s) * m * .84, m + Math.sin(a + .2 * s) * m * .84); q.lineTo(m + Math.cos(a + .2 * s) * m * .72, m + Math.sin(a + .2 * s) * m * .72); linha(c, q); }
  c.strokeStyle = '#8a5a2c'; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) for (const r of [.8, .755]) { const a = i * 1.0472 + .78; linha(c, arco(m * r, a + R() * .1, a + .3 + R() * .2)); }
  c.strokeStyle = RISCO; c.lineWidth = 3; linha(c, arco(m * .705, -.6, 2.9)); return juntar(c).toDataURL('image/png');
}
// moldura de mata recortada, usada como borda em nove pedaços
export function moldura(T, B, passo = .42) {
  const R = rng(2011), [e, c] = duas(T, T), m = B * .64, l = []; c.lineWidth = B > 40 ? 1.7 : 1.3; for (let d = 0; d < T - m * 2; d += B * passo) for (const [x, y, a] of [[m + d, m, -1.57], [T - m, m + d, 0], [T - m - d, T - m, 1.57], [m, T - m - d, 3.14]]) l.push([x, y, a]);
  for (const [x, y] of l) moita(c, R, x, y, B * .33, um(R, VERDES.slice(0, 2)));
  l.forEach(([x, y, a], i) => { if ((i >> 2) % 2) return; const t = (i >> 2) % 6 === 2 ? 'capim' : um(R, B > 40 ? ['larga', 'roseta', 'palma', 'larga', 'samambaia'] : ['larga', 'roseta']); PLANTAS[t](c, R, x - Math.cos(a) * B * .3, y - Math.sin(a) * B * .3, a + (R() - .5) * 1.3, B * (t === 'capim' ? .72 : .66)); });
  return juntar(c).toDataURL('image/png');
}
