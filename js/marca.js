// A marca do Mata Fechada: letras feitas de mata, o símbolo da clareira e a cortina de folhas.
import { rng } from './util.js';
import { PLANTAS, VERDES, moita, folha, tela, duas, juntar } from './folhagem.js';
export const COR = { mata: '#18260c', papel: '#fbfaee', broto: '#e6f2b0', lima: '#b9d873', sol: '#f6e36a' };
const arco = (x, y, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) / 57.3; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; });
// cada letra: largura e os riscos por onde a mata cresce, numa altura de 10
const RISCOS = {
  M: [9.6, [[1.3, 8.8], [1.5, 1.4], [4.8, 6.2], [8.1, 1.4], [8.3, 8.8]]], A: [8.8, [[1.2, 8.8], [4.4, 1.3], [7.6, 8.8]], [[2.9, 6.6], [5.9, 6.6]]], T: [8, [[1.1, 1.4], [6.9, 1.4]], [[4, 1.4], [4, 8.8]]],
  F: [6.9, [[1.3, 8.8], [1.3, 1.4], [6, 1.4]], [[1.3, 5.1], [5, 5.1]]], E: [7.1, [[6, 1.4], [1.3, 1.4], [1.3, 8.7], [6, 8.7]], [[1.3, 5], [5.1, 5]]], C: [7.9, arco(4.7, 5, 3.4, 3.75, -42, -318)],
  H: [8.3, [[1.3, 1.4], [1.3, 8.8]], [[7, 1.4], [7, 8.8]], [[1.3, 5.1], [7, 5.1]]], D: [8, [[1.3, 1.4], [1.3, 8.7]], [[1.3, 8.7], ...arco(2.7, 5, 4, 3.7, 90, -90), [1.3, 1.4]]] };
const andar = (l, passo) => { const o = []; let s = 0; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (s <= d) { o.push([a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d]); s += passo; } s -= d; } o.push(l.at(-1)); return o; };
// as peças de uma palavra, na ordem em que nascem
function pecas(txt, x, y, k, sem, ini, tipos) {
  const l = [], R = rng(sem); [...txt].forEach((ch, n) => {
    const [w, ...rs] = RISCOS[ch], P = (u, v) => [x + (u + (R() - .5) * .22) * k, y + (v + (R() - .5) * .22) * k], base = [], cima = [];
    for (const r of rs) { for (const [u, v] of andar(r, .8)) base.push({ t: 'moita', p: P(u, v), r: k, c: VERDES[R() < .35 ? 0 : 1], v });
      const q = andar(r, 1.55); q.forEach(([u, v], i) => { if (i === q.length - 1 && r.length > 2) return; const tp = tipos[R() * tipos.length | 0]; cima.push({ t: tp, p: P(u, v + .45), r: (tp === 'capim' ? 1.75 : 1.55) * k, a: -1.57 + (R() - .5) * 1.5, v }); }); }
    base.sort((a, b) => b.v - a.v); cima.sort((a, b) => a.v - b.v); base.forEach((q, i) => l.push({ ...q, q: ini + n * .13 + i / base.length * .5 })); cima.forEach((q, i) => l.push({ ...q, q: ini + n * .13 + .35 + i / cima.length * .5 })); x += (w + VAO) * k; });
  l.forEach((q, i) => q.s = sem * 100 + i); return l;
}
const VAO = .42, larg = t => [...t].reduce((s, c) => s + RISCOS[c][0] + VAO, -VAO);
function peca(c, q) { const R = rng(q.s); if (q.t === 'moita') moita(c, R, ...q.p, q.r, c.liso || q.c); else { let n = 0; const f = [.62, .42, .95][q.s % 3]; PLANTAS[q.t](c, () => n++ || q.t === 'capim' || q.t === 'taquara' ? R() : f, ...q.p, q.a, q.r); } }
// o título inteiro, largura L; crescer(t) desenha o que já nasceu até o segundo t
export class Titulo {
  constructor(L) {
    const m = L * .035, k2 = (L - m * 2) / larg('FECHADA'), k1 = (L - m * 2) / larg('MATA'), H = Math.ceil(m * 2 + k1 * 10.3 + k2 * 10.1);
    this.l = [...pecas('MATA', m, m, k1, 3, 0, ['larga', 'roseta', 'palma', 'larga', 'capim', 'roseta', 'larga', 'taquara']), ...pecas('FECHADA', m, m + k1 * 10.25, k2, 8, .55, ['larga', 'roseta', 'larga', 'capim', 'larga'])].sort((a, b) => a.q - b.q); this.fim = this.l.at(-1).q; this.n = 0; [this.e, this.c] = tela(L, H); [this.eh, this.h] = tela(L, H); [this.ed, this.d] = tela(L, H);
    this.d.lineWidth = L / 520; const cor = this.h; cor.liso = COR.papel; cor.strokeStyle = COR.papel; cor.lineWidth = L / 62;
  }
  crescer(t) { let mudou = false; while (this.n < this.l.length && this.l[this.n].q <= t) { const q = this.l[this.n++]; peca(this.h, q); this.d.lineWidth = (q.t === 'moita' ? 1.5 : .8) * this.e.width / 900; peca(this.d, q); mudou = true; } if (mudou) { this.c.clearRect(0, 0, this.e.width, this.e.height); this.c.drawImage(this.eh, 0, 0); this.c.drawImage(this.ed, 0, 0); } return this.n < this.l.length; }
}
// casa longa de palha, vista de frente e de longe
function casa(c, x, y, s) {
  const R = rng(5); c.lineWidth = s * .035; c.fillStyle = '#c79a4e'; c.beginPath(); c.moveTo(x - s, y); c.bezierCurveTo(x - s * .98, y - s * .95, x - s * .5, y - s * 1.12, x, y - s * 1.12); c.bezierCurveTo(x + s * .5, y - s * 1.12, x + s * .98, y - s * .95, x + s, y); c.closePath(); c.fill(); c.save(); c.clip(); c.lineWidth = s * .018; for (const [f, cr] of [[.3, '#e3c17c'], [.58, '#b5863c'], [.84, '#e3c17c']]) { c.strokeStyle = '#6b4518'; for (let i = -24; i <= 24; i++) { const X = x + i / 24 * s * 1.05, Y = y - s * 1.14 * (1 - f) + (R() - .5) * s * .07; c.beginPath(); c.moveTo(X * .8 + x * .2, Y - s * .3); c.lineTo(X, Y); c.stroke(); } } c.restore();
  c.strokeStyle = '#0d1407'; c.lineWidth = s * .05; c.beginPath(); c.moveTo(x - s, y); c.bezierCurveTo(x - s * .98, y - s * .95, x - s * .5, y - s * 1.12, x, y - s * 1.12); c.bezierCurveTo(x + s * .5, y - s * 1.12, x + s * .98, y - s * .95, x + s, y); c.closePath(); c.stroke();
  c.fillStyle = COR.mata; c.beginPath(); c.moveTo(x - s * .2, y); c.lineTo(x - s * .2, y - s * .34); c.quadraticCurveTo(x, y - s * .62, x + s * .2, y - s * .34); c.lineTo(x + s * .2, y); c.closePath(); c.fill();
}
// o símbolo: a clareira com a casa no meio da mata fechada
export function simbolo(T, simples = T < 90) {
  const [e, c] = tela(T, T), k = simples ? 1 : .955; if (!simples) { const [l, d] = tela(T, T); emblema(d, T, false); c.translate(T * (1 - k) / 2, T * (1 - k) / 2); c.scale(k, k); for (let i = 0; i < 24; i++) c.drawImage(l, Math.cos(i / 3.82) * T * .022, Math.sin(i / 3.82) * T * .022); c.globalCompositeOperation = 'source-in'; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = COR.papel; c.fillRect(0, 0, T, T); c.globalCompositeOperation = 'source-over'; c.translate(T * (1 - k) / 2, T * (1 - k) / 2); c.scale(k, k); }
  emblema(c, T, simples); return e;
}
function emblema(c, T, simples) {
  const R = rng(1628), m = T / 2; c.fillStyle = COR.papel; c.beginPath(); c.arc(m, m, m * .72, 0, 7); c.fill(); c.lineWidth = T / 260;
  const n = simples ? 12 : 26; for (let i = 0; i < n; i++) { const a = i / n * 6.283; moita(c, R, m + Math.cos(a) * m * .78, m + Math.sin(a) * m * .78, m * (simples ? .2 : .17), VERDES[i % 2]); }
  casa(c, m, m * (simples ? 1.42 : 1.38), m * (simples ? .56 : .5)); c.lineWidth = T / 260; for (let i = -3; i <= 3; i++) moita(c, R, m + i * m * .17, m * (1.5 - Math.abs(i) * .03), m * .17, VERDES[i & 1]); c.strokeStyle = '#0d1407'; c.lineWidth = T / 300;
  const tp = simples ? ['larga', 'roseta'] : ['larga', 'roseta', 'palma', 'larga', 'capim', 'samambaia'], q = simples ? 9 : 19; for (let i = 0; i < q; i++) { const k = i * 5 % q / q * 6.283 + .3; PLANTAS[tp[i % tp.length]](c, R, m + Math.cos(k) * m * .74, m + Math.sin(k) * m * .74, k + (R() - .5) * 1.1, m * (simples ? .25 : .24)); }
}
// cortina de mata: k = 1 fecha a tela toda, k = 0 deixa só a moldura, k = -1 some
export class Cortina {
  constructor(sem = 42) { const R = rng(sem), T = 460; this.sp = []; for (const t of ['larga', 'palma', 'roseta', 'samambaia', 'larga', 'capim', 'taquara', 'moita', 'moita', 'moita', 'moita']) { const [e, c] = duas(T, T); c.lineWidth = 2.4; if (t === 'moita') { for (let i = 0; i < 9; i++) moita(c, R, T / 2 + (R() - .5) * T * .5, T / 2 + (R() - .5) * T * .5, T * .2, VERDES[R() * 2 | 0]); } else PLANTAS[t](c, R, T / 2, T * .86, -1.57, T * .62); juntar(c); this.sp.push([t, e]); }
    this.l = []; const mo = this.sp.filter(s => s[0] === 'moita'), pl = this.sp.filter(s => s[0] !== 'moita'); for (const [q, l, cam] of [[44, mo, 0], [46, pl, 1]]) for (let i = 0; i < q; i++) { const a = i * 2.39996 + cam, r = Math.sqrt((i + .5) / q); this.l.push({ e: l[R() * l.length | 0][1], a, r, s: cam ? .62 + R() * .3 : .72 + R() * .2, g: cam ? a - 1.57 + (R() - .5) * 1.2 : R() * 6.3, cam, t: R() }); } this.l.sort((a, b) => a.cam - b.cam || b.r - a.r); }
  desenhar(c, W, H, k, bal = 0) {
    if (k <= -.99) return; const M = Math.max(W, H), S = Math.min(M * .5, Math.max(W, H) * .42) / 460; if (k > .985) { c.fillStyle = COR.mata; c.fillRect(0, 0, W, H); }
    for (const q of this.l) { const f = Math.min(1, Math.max(-1, k * 1.25 - q.t * .25 * (k > 0 ? 1 : 0))), borda = (f >= 0 ? 1.02 + (q.r * .95 - 1.02) * f : 1.02 - f * .75) + (1 - Math.max(0, f)) * .1 * q.t, ca = Math.cos(q.a), sa = Math.sin(q.a), esc = 1 / Math.max(Math.abs(ca), Math.abs(sa)) , mol = f < 1 ? 1 + (esc - 1) * (1 - Math.max(0, f) * .55) * .92 : 1 + (esc - 1) * .4;
      const x = W / 2 + ca * borda * mol * W * .5, y = H / 2 + sa * borda * mol * H * .5, s = S * q.s * (f >= 0 ? .58 + .42 * f : .58); c.save(); c.translate(x, y); c.rotate(q.g + (q.cam ? (Math.PI) * 0 : 0) + bal * (q.t - .5)); c.scale(s, s); c.drawImage(q.e, -230, q.cam ? -300 : -230); c.restore(); }
  }
}
// faixa verde-escura de borda rasgada, como borda de papel
export function rasgada(c, x, y, w, h, cor, R, d = 7) { c.beginPath(); const n = Math.ceil(w / (d * 2.4)); for (let i = 0; i <= n; i++) c.lineTo(x + w * i / n, y + (i % 2 ? d : 0) * (.4 + R())); for (let i = n; i >= 0; i--) c.lineTo(x + w * i / n, y + h - (i % 2 ? d : 0) * (.4 + R())); c.closePath(); c.fillStyle = cor; c.fill(); }
