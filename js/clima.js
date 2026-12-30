// O tempo da aldeia: os dois tempos do ano, um vento só, a chuva e a cheia do rio. Regras puras, e todos os números moram aqui.
// Dos dois tempos há fonte (ara pyau, quente e de plantio; ara yma, frio e de espera). O tamanho deles, os ventos, as chuvas e as cheias são ajuste do jogo.
import { POVO } from './povo.js';
import { clamp, lerp, liso } from './util.js';
import { VILA, rioDist } from './mapa.js';
const CULTIVOS = POVO.cultivos;
export const NUM = {
  dias: 3, // dias de cada tempo
  chuva: { pyau: { cada: [250, 400], dura: [55, 80], forca: 1 }, yma: { cada: [420, 640], dura: [70, 100], forca: .6 }, primeira: 300, junta: 24 },
  vento: { pyau: { forca: [.4, .8], muda: [70, 130] }, yma: { forca: [.65, .95], muda: [110, 190] }, avesso: .15 }, // avesso: a chance de um dia sair diferente do costume
  roca: { pyau: 1.12, yma: .74, raiz: .94, chuva: 1.3 }, raizes: ['mandioca', 'cara', 'batata'],
  peixe: { pyau: 1.05, yma: .9, cheia: 1.35 }, // cheia: quanto rende o rio logo depois dela
  coleta: { pinhao: { pyau: .55, yma: 1.8 }, urupe: { pyau: 1.15, yma: .8 }, caracol: { pyau: .85, yma: .7, molhado: 4 } }, // a pressa com que cada lugar se refaz
  ica: { dura: 85, lugares: 3 }, cheiro: { perto: .3, longe: .28, bando: 2.6 }, // bando: quantas células a mais ou a menos eles abrem
  olho: .22, // chuva cheia: quanto o bando deixa de ver
  cheia: { chance: .6, avisa: 40, dura: 75, baixa: 45, barro: 170, perto: 15, solo: 1.25 },
};
const PI = Math.PI, volta = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Clima {
  constructor(j, dia = 1) { this.j = j; this.s = 9176 + (j.R.ler() >>> 0) % 65536; this.zero = dia; this.dia = dia; this.avesso = false; this.a = 2.2; this.alvo = 2.2; this.f = .5; this.fAlvo = .5; this.muda = 60; this.chuva = 0; this.est = 'limpo'; this.t = NUM.chuva.primeira; this.molhado = 0; this.agua = 0; this.rio = 'calmo'; this.rioT = 0; this.barro = 0; this.farta = 0; this.jaCheia = -1; this.chuvas = 0; this.ica = null; }
  // sorte própria: o tempo não mexe no acaso do resto da partida
  sorte() { let t = this.s = this.s + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  entre([a, b]) { return lerp(a, b, this.sorte()); }
  get ano() { return (Math.max(0, this.j.dia - this.zero + this.j.hora) / (NUM.dias * 2)) % 1; } // de 0 a 1: a primeira metade é ara pyau
  get ara() { return this.ano < .5 ? 'pyau' : 'yma'; }
  get frio() { const u = this.ano, e = .06; return u < .25 ? 1 - liso(-e, e, u) : u < .75 ? liso(.5 - e, .5 + e, u) : 1 - liso(1 - e, 1 + e, u); } // muda aos poucos, para a luz e a mata
  get vx() { return Math.sin(this.a) * this.f; } get vz() { return Math.cos(this.a) * this.f; } // para onde o vento sopra
  get chove() { return this.chuva > .35; }
  get alagado() { return this.agua > .3; }
  // quanto o cheiro de a chega em b: 1 a favor do vento, -1 contra. A chuva lava
  cheiro(a, b) { const x = b.x - a.x, z = b.z - a.z, d = Math.hypot(x, z) || 1; return (x * this.vx + z * this.vz) / d * (1 - this.chuva * .85); }
  fareja(p, b) { const c = this.cheiro(p, b); return 1 + (c > 0 ? c * NUM.cheiro.perto : c * NUM.cheiro.longe); }
  // o fogo da aldeia chamando o bando, ou levado para longe dele: células a mais ou a menos nesta visita
  chama(q) { const j = this.j, fogo = .75 + (j.tem('moquem') ? .15 : 0) + (j.tem('farinha') ? .1 : 0) + (j.v.festa > 0 ? .3 : 0); return Math.round(this.cheiro(VILA, q) * fogo * NUM.cheiro.bando); }
  roca(cult) { const k = NUM.roca, b = this.ara === 'yma' ? NUM.raizes.includes(cult) ? k.raiz : (CULTIVOS[cult]?.geada ?? 1) * k.yma : k.pyau; return b * lerp(1, k.chuva, this.chuva); }
  get peixe() { return NUM.peixe[this.ara] * (this.farta > 0 ? NUM.peixe.cheia : 1); }
  coleta(tipo) { const k = NUM.coleta[tipo]; return k ? k[this.ara] * (k.molhado && this.molhado > 0 ? k.molhado : 1) : 1; }
  // ---------- o que muda com as horas ----------
  passo(dt) {
    const j = this.j, ara = this.ara; if (this.antes && this.antes !== ara) j.avisar('ara', { ara }); this.antes = ara; if (j.dia !== this.dia) { this.dia = j.dia; this.avesso = this.sorte() < NUM.vento.avesso; }
    this.soprar(dt, ara); this.chover(dt, ara); this.encher(dt, ara); if (this.molhado > 0) this.molhado -= dt; if (this.barro > 0) this.barro -= dt; if (this.farta > 0) this.farta -= dt;
    if (this.ica && (this.ica.t -= dt) <= 0) { const l = this.ica.l; this.ica = null; j.c.pontos = j.c.pontos.filter(q => !l.includes(q)); if (l.includes(j.c.alvo)) j.c.alvo = null; for (const p of j.gente) if (l.includes(p.faz?.q)) p.faz = null; j.avisar('icaFoi'); }
  }
  soprar(dt, ara) {
    const jeito = this.avesso ? ara === 'yma' ? 'pyau' : 'yma' : ara, k = NUM.vento[jeito];
    if (this.est === 'limpo' && (this.muda -= dt) < 0) { this.muda = this.entre(k.muda); this.fAlvo = this.entre(k.forca); this.alvo = jeito === 'yma' ? PI + (this.sorte() - .5) * 1.1 : this.alvo + (this.sorte() - .5) * 2.6; } // no frio vem quase sempre do sul
    const d = volta(this.alvo - this.a), v = this.est === 'junta' ? .16 : .045; this.a = volta(this.a + clamp(d, -v * dt, v * dt)); this.f += clamp(this.fAlvo - this.f, -.03 * dt, .03 * dt);
  }
  chover(dt, ara) {
    const k = NUM.chuva[ara], j = this.j; this.t -= dt; const cheia = this.est === 'chove' ? this.forca : 0; this.chuva += clamp(cheia - this.chuva, -dt / 14, dt / 9); if (this.chuva < .001) this.chuva = 0;
    if (this.t > 0) return; if (this.est === 'limpo') { this.est = 'junta'; this.t = NUM.chuva.junta; this.alvo = volta(this.a + (this.sorte() < .5 ? -1 : 1) * (1.2 + this.sorte())); this.fAlvo = 1; j.avisar('vaiChover'); } // o vento vira pouco antes
    else if (this.est === 'junta') { this.est = 'chove'; this.t = this.entre(k.dura); this.forca = k.forca * (.8 + this.sorte() * .2); this.chuvas++; this.fAlvo = k.forca * .8; j.avisar('chuva'); if (ara === 'pyau') { const n = (j.dia - this.zero) / (NUM.dias * 2) | 0; if (this.rio === 'calmo' && this.jaCheia !== n && this.chuvas > 1 && this.sorte() < NUM.cheia.chance) { this.jaCheia = n; this.rio = 'avisa'; this.rioT = NUM.cheia.avisa; if (j.s.tem('agua3')) j.avisar('rioSobe'); } } }
    else { this.est = 'limpo'; this.t = this.entre(k.cada); this.muda = 20; this.molhado = 150; j.avisar('estiou'); if (ara === 'pyau' && j.hora > .06 && j.hora < .72) this.voar(); }
  }
  // depois da chuva, no tempo quente, a içá sai voando: dura pouco
  voar() { const j = this.j, l = []; for (let i = 0; i < 40 && l.length < NUM.ica.lugares; i++) { const g = this.sorte() * 6.283, r = 15 + this.sorte() * 12, x = VILA.x + Math.cos(g) * r, z = VILA.z + Math.sin(g) * r; if (rioDist(x, z) < 5 || j.m.barra(x, z, 1.2) || j.c.pontos.some(q => Math.hypot(q.x - x, q.z - z) < 7) || j.m.pecas.some(o => Math.hypot(o.x - x, o.z - z) < o.r + 1.5) || j.v.talhoes.some(t => Math.hypot(t.x - x, t.z - z) < t.r + 1) || [...j.m.emVolta(x, z, 1.6)].some(a => a.viva)) continue; l.push({ id: j.id++, tipo: 'ica', x, z, g: this.sorte() * 6, n: 1, farto: 1, passa: true }); } if (!l.length) return; j.c.pontos.push(...l); this.ica = { t: NUM.ica.dura, l }; j.avisar('ica'); }
  encher(dt) { // o rio avisa, cobre a beira e volta para o leito
    const j = this.j, k = NUM.cheia; if (this.rio === 'calmo') { this.agua = Math.max(0, this.agua - dt / k.baixa); return; } this.rioT -= dt;
    if (this.rio === 'avisa') { this.agua = Math.min(.18, this.agua + dt * .006); if (this.rioT <= 0) { this.rio = 'cheio'; this.rioT = k.dura; j.avisar('cheia'); } }
    else if (this.rio === 'cheio') { this.agua = Math.min(1, this.agua + dt / 16); if (this.rioT <= 0) { this.rio = 'baixa'; this.rioT = k.baixa; } }
    else { this.agua = Math.max(0, this.agua - dt / k.baixa); if (this.agua <= 0) { this.rio = 'calmo'; this.barro = k.barro; this.farta = 160; let n = 0; for (const t of j.v.talhoes) if (rioDist(t.x, t.z) < k.perto) { t.solo = Math.max(t.solo, k.solo); n++; } j.avisar('baixou', { n }); } }
  }
}
