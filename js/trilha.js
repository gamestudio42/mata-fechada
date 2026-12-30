// A trilha: os bandos vêm de tempos em tempos e abrem a mata, um trecho por visita, até a aldeia. O que fica abandonado fecha de novo. Regras puras.
import { clamp } from './util.js';
import { VILA, LARES, porta, cel, cx, cz, NX, NZ, X0, Z0, C, abertoDist, rioDist, naCasa } from './mapa.js';
import { ajuda, sabeLicao } from './saberes.js';
import { NUM } from './clima.js';
export const TIPO = { abre: { n: 'Quem abre a mata', vida: 58, vel: 2.7 }, facao: { n: 'Homem do bando, com facão', vida: 62, vel: 3.1 }, aliado: { n: 'Flecheiro do bando', vida: 50, vel: 3.2 }, arcabuz: { n: 'Homem do bando, com arcabuz', vida: 52, vel: 2.8 }, capitao: { n: 'O capitão do bando', vida: 200, vel: 2.7 } };
export const ORIGENS = [{ x: -26, z: -109, de: 'do norte' }, { x: -120, z: -105, de: 'do noroeste' }, { x: 16, z: -109, de: 'do norte, perto do rio' }];
const LARGO = 2.4, FECHA = 22, REPOUSO = 45, d2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2, dist = (a, b) => Math.sqrt(d2(a, b));
export class Trilhas {
  constructor(j) { this.j = j; this.l = []; this.b = null; this.visitas = 0; this.falta = Infinity; this.mudas = []; this.refugio = null; this.versao = 0; this.lembra = new Map(); }
  // ---------- o caminho ----------
  ponta(t) { const m = this.j.m; for (let i = 0; i < t.pts.length; i++) if (!t.pts[i].aberta || m.cerca[t.pts[i].c]?.pronta) return i; return t.pts.length; }
  avanco(t) { return clamp(this.ponta(t) / Math.max(1, t.borda)); }
  get maior() { return this.l.length ? Math.max(...this.l.map(t => this.avanco(t))) : 0; }
  planejar(t) { // refaz o que falta abrir: quem corta mata perto da aldeia encurta o caminho deles
    const m = this.j.m; m.campos(); const p = this.ponta(t), velhos = new Map(t.pts.slice(p).map(q => [q.c, q])), l = t.pts.slice(0, p); let c = l.length ? l.at(-1).c : cel(t.o.x, t.o.z); const vai = c => { const q = velhos.get(c) || { c, x: cx(c), z: cz(c), aberta: false }; velhos.delete(c); l.push(q); }; if (!l.length) vai(c);
    for (let i = 0; i < 300 && Math.hypot(cx(c) - VILA.x, cz(c) - VILA.z) > 6; i++) { c = m.seguinte(m.vila, c); if (c < 0) break; vai(c); }
    for (const q of velhos.values()) if (q.aberta) t.soltos.push(q); t.pts = l; const b = l.findIndex(q => abertoDist(q.x, q.z) < 1); t.borda = b < 0 ? l.length : Math.max(1, b); this.versao++;
  }
  nova() { const o = ORIGENS.find(o => !this.l.some(t => t.o.de === o.de)); if (!o) return null; const t = { id: this.j.id++, o, pts: [], soltos: [], borda: 1, parada: 0, corte: 0 }; this.planejar(t); this.l.push(t); return t; }
  recente(q) { return this.j.t - (this.lembra.get(q.c) ?? -1e9) < 600; } // o que fechou há pouco reabre mais depressa
  perto(x, z, r = 2.2) { for (const t of this.l) for (const q of t.pts) if (q.aberta && Math.hypot(q.x - x, q.z - z) < r) return { t, q }; return null; }
  arvores(q, viva) { return [...this.j.m.emVolta(q.x, q.z, LARGO)].filter(a => a.viva === viva); }
  fechar(q, muda) { q.aberta = false; q.muda = !!muda; this.lembra.set(q.c, this.j.t); const j = this.j; for (const a of this.arvores(q, false)) if (!j.obras.some(o => Math.hypot(o.x - a.x, o.z - a.z) < 1.5) && !this.l.some(t => t.pts.some(p => p.aberta && Math.hypot(p.x - a.x, p.z - a.z) < 1.6))) { j.m.renascer(a); this.mudas.push(a); j.avisar('renasceu', { a }); } this.versao++; }
  plantar(x, z) { for (const t of this.l) for (const q of t.pts) if (q.aberta && Math.hypot(q.x - x, q.z - z) < LARGO) this.fechar(q, true); this.limpar(); }
  limpar() { for (const t of [...this.l]) if (this.b?.t !== t && t.pts.every(q => !q.aberta) && !t.soltos.length) { this.l.splice(this.l.indexOf(t), 1); this.versao++; this.j.avisar('fechou', { t }); } }
  // ---------- o tempo ----------
  passo(dt) {
    const j = this.j; for (const a of this.mudas) a.cresce = Math.min(1, a.cresce + dt / 80); this.mudas = this.mudas.filter(a => a.viva && a.cresce < 1);
    for (const t of this.l) if (this.b?.t !== t && (t.parada += dt) > REPOUSO + FECHA) { t.parada -= FECHA; let q = t.soltos.pop(); if (!q) for (let i = t.pts.length - 1; i >= 0; i--) if (t.pts[i].aberta && !j.m.cerca[t.pts[i].c] && !j.m.arm[t.pts[i].c]) { q = t.pts[i]; break; } if (q) this.fechar(q); this.limpar(); }
    if (j.fim) { if (this.b) this.b.est = 'volta'; } else if (!this.b) { if (this.falta === Infinity) { if (j.atendidos >= 6 || j.t > 620) this.falta = 40; } else { const antes = this.falta, cedo = j.s.tem('rastro5') ? 58 : 32; this.falta -= dt; if (antes > cedo && this.falta <= cedo && j.s.maior('rastro') >= .5) j.avisar('sinalMata', { p: j.s.quem('rastro')[0] }); if (this.falta <= 0) this.chegar(); } }
    const b = this.b; if (!b) return; if (b.fila.length && (b.sai -= dt) < 0) { b.sai = 1.1; this.entrar(b.fila.shift()); }
    b.p = this.ponta(b.t); for (const e of [...j.inim]) this.anda(e, dt); j.inim = j.inim.filter(e => !e.some); const vivos = j.inim.filter(e => e.est !== 'cai');
    if (b.est === 'vem') {
      if (!b.fila.length && b.trocas > 0 && !vivos.some(e => e.tipo === 'abre')) { b.semT = (b.semT || 0) + dt; const e = vivos.find(e => (e.tipo === 'aliado' || e.tipo === 'facao') && !e.preso1 && e.preso <= 0); if (!e) b.trocas = 0; else if (b.semT > 7) { b.semT = 0; b.trocas--; e.tipo = 'abre'; e.alvo = e.quer = null; j.avisar('trocou', { e }); } }
      else if (!b.fila.length && !vivos.some(e => e.tipo === 'abre')) { b.est = 'volta'; if (vivos.length) j.avisar('semMachado'); } else if (b.p >= b.t.borda && !b.chegou) { b.chegou = true; j.fase = 'ataque'; j.avisar('chegou', { t: b.t }); } else if (b.feito >= b.jornada && !b.chegou) { b.est = 'volta'; j.avisar('basta', { t: b.t }); }
      if (b.chegou && !j.fim && vivos.some(e => Math.hypot(e.x - VILA.x, e.z - VILA.z) < 7)) { j.fim = 'perdeu'; j.avisar('fim'); b.est = 'volta'; }
    }
    if (!b.fila.length && !vivos.length) this.foram();
  }
  chegar() {
    const j = this.j; let t = null; if (!this.l.length || this.l.length < 2 && this.visitas >= 4 && j.R() < .5 || this.l.length < 3 && this.visitas >= 9 && j.R() < .3) t = this.nova(); if (!t) t = this.l.slice().sort((a, b) => this.avanco(b) - this.avanco(a))[j.R() < .65 ? 0 : this.l.length - 1]; this.planejar(t);
    const g = this.avanco(t), v = this.visitas++, nA = 2 + (g > .35) + (g > .7), nG = 1 + Math.round(g * 6) + Math.min(6, v / 2 | 0), nT = g > .3 ? 1 + Math.round(g * 2) : 0, resto = nG - nT, nI = Math.round(Math.max(0, resto) * .6), fila = []; for (let i = 0; i < nA; i++) fila.push('abre'); for (let i = 0; i < nI; i++) fila.push('aliado'); for (let i = 0; i < resto - nI; i++) fila.push('facao'); for (let i = 0; i < nT; i++) fila.push('arcabuz'); if (g > .6) fila.push('capitao');
    t.parada = 0; t.corte = 0; this.b = { t, est: 'vem', fila, tam: fila.length, baixas: 0, feito: 0, jornada: 20 + Math.round(g * 5 + Math.min(12, v * .7)) + j.clima.chama(t.pts[0]), cheiro: j.clima.chama(t.pts[0]), sai: 0, p: 0, g, quebrou: false, ouvido: false, trocas: Math.min(3, (g * 3 | 0) + (v / 4 | 0)) }; j.avisar('vem', { t });
  }
  entrar(tipo) { const j = this.j, k = TIPO[tipo], q = this.b.t.pts[0], n = j.inim.length; j.inim.push({ id: j.id++, tipo, n, x: q.x + (j.R() - .5), z: q.z - 1, rumo: 0, i: 0, vida: k.vida, max: k.vida, vel: k.vel * (.94 + j.R() * .12), est: 'marcha', cd: 1 + j.R() * 2, lado: (n % 2 ? 1 : -1) * (.3 + j.R() * .5), alerta: 0, preso: 0, t: 0, anda: 0, pensa: j.R() * .4 }); }
  foram() {
    const j = this.j, b = this.b; this.b = null; j.fase = 'preparo'; b.t.parada = 0; for (const o of j.obras) if (o.tipo === 'arm') o.vista = false; j.m.refazer(); this.falta = 200 + j.R() * 70 + (b.quebrou ? 70 : 0); this.limpar(); if (j.fim) return; { const l = j.caca.filter(c => c.est === 'ok').sort((a, b) => j.s.nivel(b, 'rastro') - j.s.nivel(a, 'rastro')); j.s.viver('rastro5', l[0]); } if (j.cg.mandado && !j.v.cacada) { j.cg.mandado = false; j.formar(17, 21); } j.avisar('foram', { t: b.t, quebrou: b.quebrou });
    if (b.quebrou && j.total < 34 && j.R() < .5) { if (j.rec.comida >= 18) { const l = []; for (let i = 0; i < 3; i++) l.push(j.nascer(-30 + i, 49)); j.s.trazer(l); j.acolhidos += 3; j.repartir(); j.avisar('acolheu', { nomes: l.map(p => p.nome) }); } else j.avisar('semComida'); }
  }
  caiu(e) { const b = this.b, j = this.j; if (!b) return; b.baixas++; if (!b.quebrou && (e.tipo === 'capitao' || b.baixas >= Math.ceil(b.tam * .6))) { b.quebrou = true; b.est = 'volta'; b.fila = []; j.avisar('debandou', { capitao: e.tipo === 'capitao' }); } }
  // ---------- quem anda na trilha ----------
  passoReto(e, x, z, dt, vel) { // anda direto, sem entrar em casa nem na água; devolve verdadeiro ao chegar
    const j = this.j, m = j.m, dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); if (d < .3) { e.anda = 0; return true; } let vx = dx / d, vz = dz / d; for (const o of j.inim) if (o !== e && o.est !== 'cai') { const a = e.x - o.x, b = e.z - o.z, q = a * a + b * b; if (q < 1.4 && q > 1e-4) { const w = .5 * (1.4 - q) / Math.sqrt(q); vx += a * w; vz += b * w; } }
    const c = cel(e.x, e.z), v = vel * (c >= 0 && m.mata[c] ? .72 : 1) * (j.perigos ? j.perigos.freio(e) : 1) * this.espinhos(e, dt), s = Math.min(d, v * dt), nx = e.x + vx * s, nz = e.z + vz * s, k = cel(nx, nz); if (k >= 0 && m.base[k] > 1e5) { const g = Math.atan2(dx, dz), l = e.lado > 0 ? 1 : -1; for (const w of [.6, 1.2, 1.8]) { const X = e.x + Math.sin(g + l * w) * s, Z = e.z + Math.cos(g + l * w) * s, q = cel(X, Z); if (q >= 0 && m.base[q] < 1e5) { e.x = X; e.z = Z; break; } } } else { e.x = nx; e.z = nz; }
    const r = Math.atan2(vx, vz), dr = r - e.rumo; e.rumo += Math.atan2(Math.sin(dr), Math.cos(dr)) * clamp(dt * 8); e.anda = v; return d < .5;
  }
  // o caraguatá plantado no caminho segura quem passa, até ser todo cortado
  espinhos(e, dt) { const j = this.j; for (const o of j.obras) if (o.tipo === 'espinho' && o.pronta && d2(o, e) < 2.6) { if ((o.vida -= dt) <= 0) { j.tirar(o); j.avisar('rompeu', { x: o.x, z: o.z }); } return .4; } return 1; }
  seguir(e, ate, dt, vel) { // pela trilha, de célula em célula
    const l = this.b.t.pts, fim = l.length - 1; ate = clamp(ate, 0, fim); e.i = clamp(e.i, 0, fim); const q = l[e.i]; if (d2(q, e) > 20) { let m = 0, md = 1e9; for (let i = 0; i <= Math.min(fim, this.b.p); i++) { const d = d2(l[i], e); if (d < md) { md = d; m = i; } } e.i = m; }
    const p = l[e.i], a = l[Math.max(0, e.i - 1)], b = l[Math.min(fim, e.i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z) || 1, x = p.x + (b.z - a.z) / L * e.lado, z = p.z - (b.x - a.x) / L * e.lado; const chegou = this.passoReto(e, x, z, dt, vel) || Math.hypot(x - e.x, z - e.z) < 1.1; if (!chegou) return false; if (e.i === ate) { e.anda = 0; return true; } e.i += Math.sign(ate - e.i); return false;
  }
  anda(e, dt) {
    const j = this.j, m = j.m, b = this.b; e.t += dt; if (e.est === 'cai') { e.anda = 0; if (e.t > 7) e.some = true; return; } if (e.preso > 0) { e.preso -= dt; e.anda = 0; e.pose = 'preso'; return; } if (j.perigos?.segura(e, dt)) return;
    for (const o of j.obras) if (o.tipo === 'arm' && o.armada) { const d = d2(o, e); if (d < 1.5 && !o.vista) { o.armada = false; e.preso = o.laco ? 4.4 : 2.6; j.avisar('armadilha', { x: o.x, z: o.z }); j.s.viver('trancado5', j.gente.filter(p => p.est === 'ok' && !p.velho && !p.crianca).sort((a, b) => (b.job === 'obra') - (a.job === 'obra') || j.s.nivel(b, 'trancado') - j.s.nivel(a, 'trancado'))[0]); j.ferir(e, 75, 'armadilha'); return; } if (d < 60 && !o.vista && !(e.olhou ||= new Set()).has(o.id)) { e.olhou.add(o.id); if (m.cobertura(o.x, o.z) < .3 || e.tipo === 'aliado' && j.R() < (j.s.tem('trancado5') ? .12 : .22)) { o.vista = true; j.avisar('viuArmadilha', { x: o.x, z: o.z }); } } }
    if (b.est === 'volta') { if (this.seguir(e, 0, dt, e.vel * (e.preso1 ? .8 : b.quebrou ? 1.3 : 1.05))) { e.some = true; const p = e.preso1; if (p) this.levar(p); } return; }
    if (e.preso1) { if (this.seguir(e, b.p - 5, dt, e.vel * .8)) e.pose = 'para'; return; }
    if (e.tipo === 'abre') return this.abrir(e, dt);
    e.cd -= dt; if ((e.pensa -= dt) < 0) { e.pensa = .35; e.alvo = this.escolher(e); if (e.tipo === 'facao' || e.tipo === 'capitao') e.quer = this.presa(e); }
    const al = e.alvo; if (al && (al.o ? j.obras.includes(al.o) : al.p.est === 'ok' && !al.p.dentro)) { const p = al.p, d = dist(p, e);
      if (e.tipo === 'arcabuz' || e.tipo === 'aliado') { const arc = e.tipo === 'arcabuz'; if (e.cd < 0) { e.anda = 0; e.pose = arc ? 'mira' : 'arco'; e.rumo = Math.atan2(p.x - e.x, p.z - e.z); e.mira = (e.mira || 0) + dt; if (e.mira > (arc ? 1.5 : .8)) { e.mira = 0; if (arc) { e.cd = 7 + j.R() * 2; const foi = j.R() < .6; j.avisar('tiro', { x: e.x, z: e.z, rumo: e.rumo }); if (foi) j.acertarNosso(al, 40); } else { e.cd = 3.2 + j.R(); j.flechas.push({ x: e.x, z: e.z, y: 1.5, alvo: p, nosso: al, foi: j.R() < .6, t: 0, T: .12 + d / 30, x0: e.x, z0: e.z, dano: 14 }); j.avisar('flecha', { x: e.x, z: e.z }); } } return; } e.mira = 0; }
      else if (d < 1.9) { e.anda = 0; e.pose = 'golpe'; e.rumo = Math.atan2(p.x - e.x, p.z - e.z); if (e.cd < 0) { e.cd = 1.1; j.avisar('golpe', { x: p.x, z: p.z }); j.acertarNosso(al, e.tipo === 'capitao' ? 24 : 14); } return; } else if (d < 14.5 && !this.longe(e)) { this.passoReto(e, p.x, p.z, dt, e.vel * 1.1); return; } }
    if (e.quer && this.pegavel(e.quer) && !this.longe(e)) return this.pegar(e, dt);
    if (this.seguir(e, b.p - 2 - (e.n % 4), dt, e.vel)) { e.pose = e.tipo === 'aliado' ? 'espreita' : 'para'; const o = b.t.pts[clamp(b.p, 0, b.t.pts.length - 1)]; e.rumo += Math.atan2(Math.sin(Math.atan2(o.x - e.x, o.z - e.z) + e.lado * 2 - e.rumo), Math.cos(Math.atan2(o.x - e.x, o.z - e.z) + e.lado * 2 - e.rumo)) * dt * 2; }
  }
  abrir(e, dt) {
    const j = this.j, m = j.m, b = this.b, t = b.t, i = b.p; if (e.i < i - 2 || i >= t.pts.length) { this.seguir(e, Math.min(i, t.pts.length) - 1, dt, e.vel); return; } const q = t.pts[i], ant = t.pts[Math.max(0, i - 1)], cerca = m.cerca[q.c];
    if (cerca?.pronta) { if (!this.passoReto(e, ant.x + e.lado, ant.z, dt, e.vel) && dist(e, cerca) > 2.6) return; e.anda = 0; e.pose = 'corta'; e.rumo = Math.atan2(cerca.x - e.x, cerca.z - e.z); cerca.vida -= dt * 5; cerca.bateu = j.t; this.bate(e, dt, cerca); if (cerca.vida <= 0) { j.tirar(cerca); j.avisar('rompeu', { x: cerca.x, z: cerca.z }); } return; }
    const l = this.arvores(q, true); if (l.length) { const a = l[e.n % l.length], g = Math.atan2(ant.x - a.x, ant.z - a.z) + (e.n % 2 ? .7 : -.7), x = a.x + Math.sin(g) * 1.05, z = a.z + Math.cos(g) * 1.05; if (!this.passoReto(e, x, z, dt, e.vel)) return; e.anda = 0; e.pose = 'corta'; e.rumo = Math.atan2(a.x - e.x, a.z - e.z); this.bate(e, dt, a); a.golpes = (a.golpes || 0) + dt; if (!b.ouvido && (b.surdo = (b.surdo || 0) + dt) > j.clima.chuva * 14) { b.ouvido = true; j.avisar('machadoLonge', { x: a.x, z: a.z, t }); } if (a.golpes > 1.5 + 8.5 * (a.cresce ?? 1)) { a.golpes = 0; m.derrubar(a); j.avisar('caiu', { a, de: e }); } return; }
    if (!this.passoReto(e, (q.x + ant.x) / 2 + e.lado, (q.z + ant.z) / 2, dt, e.vel) && dist(e, q) > 3) return; e.anda = 0; e.pose = 'golpe'; e.rumo = Math.atan2(q.x - e.x, q.z - e.z); if ((t.corte += dt / (abertoDist(q.x, q.z) < 1 ? 1.2 : this.recente(q) ? q.muda ? .9 : 2.6 : 5.2)) >= 1) { t.corte = 0; if (!q.aberta) { q.aberta = true; b.feito += this.recente(q) ? q.muda ? 0 : .65 : 1; this.versao++; } e.i = Math.max(e.i, i - 1); }
  }
  bate(e, dt, a) { if ((e.som = (e.som || 0) - dt) < 0) { e.som = .9; this.j.avisar('machado', { x: e.x, z: e.z, a, longe: true }); } }
  longe(e) { const l = this.b.t.pts; for (let i = 0; i <= Math.min(l.length - 1, this.b.p); i++) if (d2(l[i], e) < (this.b.chegou ? 900 : 260)) return false; return true; }
  // ---------- gente levada ----------
  pegavel(p) { return this.j.gente.includes(p) && !p.crianca && (p.est === 'ok' || p.est === 'ferido') && !p.posto && !p.moita && (!p.dentro || this.b.chegou); }
  presa(e) { const b = this.b, n = this.j.inim.filter(o => o.preso1).length; if (n >= (b.chegou ? 4 : b.g > .5 ? 2 : 1)) return null; let m = null, md = b.chegou ? 400 : 132; for (const p of this.j.gente) if (this.pegavel(p)) { const d = d2(p, e); if (d < md) { md = d; m = p; } } return m; }
  pegar(e, dt) { const j = this.j, p = e.quer; const D = dist(p, e); if (D > 1.1) this.passoReto(e, p.x, p.z, dt, e.vel * 1.6); else { e.anda = 0; e.pose = 'golpe'; } if (D > 2.2) { e.agarra = 0; return; } e.agarra = (e.agarra || 0) + dt; if (e.agarra < .9) return; e.agarra = 0; j.largar(p); p.leva = null; p.sentado = p.barco = false; j.s.soltar(p); const so = j.s.sohDele(p); p.est = 'levado'; p.dentro = p.medo = p.moita = false; p.foge1 = null; p.por = e; e.preso1 = p; e.quer = null; j.repartir(); j.avisar('pegou', { p, e, so }); }
  levar(p) { const j = this.j; p.est = 'ok'; j.levados++; const perdas = j.s.sair(p); j.repartir(); j.avisar('levou', { p, perdas }); }
  escolher(e) { // só enxerga quem não está escondido
    const j = this.j; let b = null, al = e.alerta > j.t, bd = e.tipo === 'arcabuz' ? al ? 361 : 289 : e.tipo === 'aliado' ? al ? 280 : 182 : al ? 200 : 60; bd *= 1 - j.clima.chuva * NUM.olho; for (const c of j.caca) if (c.est === 'ok' && !c.dentro && (!j.escondido(c, c.tiro) || e.alerta > j.t && j.t - c.tiro < 6 - ajuda(c, 'tocaia') * 2.5 - (sabeLicao(c, 'tocaia5') ? .8 : 0))) { const d = d2(c, e); if (d < bd) { bd = d; b = { p: c }; } }
    for (const o of j.obras) if (o.tipo === 'jirau' && o.pronta && o.arq?.noAlto && !j.escondido(o, o.tiro)) { const d = d2(o, e) * (o.cob >= .42 ? 1.7 : 1) * (e.tipo === 'arcabuz' ? 1 : 1.9); if (d < bd) { bd = d; b = { p: o, o }; } } return b;
  }
  // ---------- refúgio na mata ----------
  esconder(v) { const j = this.j; if (!v) { this.refugio = null; for (const p of j.gente) p.moita = false; return; } let m = null, mv = -1e9; for (let i = 0; i < 260; i++) { const a = i * 2.39996, r = 33 + (i % 9) * 2.5, x = VILA.x + Math.cos(a) * r, z = VILA.z + Math.sin(a) * r; if (z > 64 || rioDist(x, z) < 5 || abertoDist(x, z) < 3) continue; let q = 1e9; for (const t of this.l) for (const p of t.pts) if (p.aberta) q = Math.min(q, Math.hypot(p.x - x, p.z - z)); const n = j.m.cobertura(x, z) * 20 + Math.min(q, 60) * .5 - r * .2; if (n > mv) { mv = n; m = { x, z }; } } this.refugio = m; j.s.acabar(); for (const p of j.gente) { if (p.est === 'ok' && !p.posto) j.largar(p); } }
  // onde cada pessoa se esconde quando topa com o bando longe de casa
  fuga(p, e) { const m = this.j.m; if (Math.hypot(p.x - VILA.x, p.z - VILA.z) < 27) return { ...porta(p.lar), casa: true }; let b = null, bv = -1e9; for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 10 + (i % 3) * 5, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (cel(x, z) < 0 || rioDist(x, z) < 2 || naCasa(x, z, 1) >= 0) continue; const v = Math.hypot(x - e.x, z - e.z) + m.cobertura(x, z) * 16 - Math.hypot(x - VILA.x, z - VILA.z) * .15; if (v > bv) { bv = v; b = { x, z }; } } return b || { ...porta(p.lar), casa: true }; }
}
