// As regras. Não desenha nada: a tela lê este estado e os acontecimentos em `ev`.
import { clamp, lerp, rng } from './util.js';
import { Vida } from './vida.js';
import { Saberes, ajuda, sabeLicao } from './saberes.js';
import { Trilhas } from './trilha.js';
import { Coleta } from './coleta.js';
import { Clima } from './clima.js';
import { POVO } from './povo.js';
import { PES, PERTO, LONGE, foraDoLugar, madura } from './plantas.js';
import { PECAS, DESEJOS, DESEJOS_NOVA, TAREFAS } from './pecas-dados.js';
import { Mapa, VILA, ROCA, TAQUARAIS, LARES, casasIniciais, porta, naCasa, cel, cx, cz, rioDist, rioX, rioMeia, rocaDist } from './mapa.js';

export const OBRAS = {
  cerca: { n: 'Paliçada', madeira: 3, taquara: 0, tempo: 5, vida: 150 },
  arm: { n: 'Fosso escondido', madeira: 1, taquara: 6, tempo: 9, vida: 1 },
  muda: { n: 'Fechar com mudas', madeira: 0, taquara: 0, tempo: 32, vida: 1 },
  espinho: { n: 'Cerca de espinhos', madeira: 0, taquara: 0, fibra: 3, tempo: 8, vida: 9 },
  jirau: { n: 'Jirau de arqueiro', madeira: 8, taquara: 4, tempo: 12, vida: 110 },
};
export const KITS = { ...OBRAS, ...PECAS };
const NOMES = POVO.nomes;
const CACA = POVO.cacadores;
export const TRABALHOS = { roca: 'Roça', pesca: 'Pesca', madeira: 'Lenha e toras', taquara: 'Taquara', coleta: 'Coleta na mata', obra: 'Construir' };
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2, dist = (a, b) => Math.sqrt(d2(a, b));

export class Jogo {
  constructor(semente = 7) { this.dia = 1; this.conta = { peixe: 0, caca: 0, saber: 0, guerreiro: 0 }; for (const k of [...Object.keys(POVO.cultivos), ...Object.keys(POVO.coletas)]) this.conta[k] = 0;
    casasIniciais(); this.R = rng(semente); this.m = new Mapa(); this.casas = DESEJOS.map(l => ({ des: [...l], k: 0, ganhou: [], pausa: 0 })); this.atendidos = 0; this.t = 0; this.ev = []; this.rec = { madeira: 34, taquara: 26, comida: 46, fibra: 0, timbo: 0, tinta: 0 }; this.telhado = this.folha = this.semente = 0; this.terras = PERTO; this.paz = 0; this.berco = 0; this.obras = []; this.inim = []; this.flechas = []; this.id = 1;
    this.gente = []; this.livreNome = 0; for (let i = 0; i < 14; i++) this.nascer(VILA.x + Math.cos(i * 2.4) * (3 + i * .35), VILA.z + Math.sin(i * 2.4) * (3 + i * .35)); this.trabs = { roca: 3, pesca: 3, madeira: 2, taquara: 2, coleta: 2 }; this.repartir();
    this.caca = CACA.map(([nome, m], i) => ({ id: this.id++, nome, mulher: m, cacador: true, lar: i, x: 15 + i * 1.3, z: 21, rumo: 3.1, vida: 100, est: 'ok', cd: i * .3, tiro: -9, anda: 0 })); this.cg = { x: 17, z: 21, segura: false }; this.formar(17, 21);
    this.fase = 'preparo'; this.levados = 0; this.salvos = 0; this.cortadas = 0; this.derrotados = 0; this.fim = null; this.hora = .13; this.acolhidos = 0;
    this.v = new Vida(this); this.c = new Coleta(this); this.s = new Saberes(this); this.tr = new Trilhas(this); this.clima = new Clima(this); this.perigos = null;
    // umas árvores já escolhidas na beira da clareira, para o trabalho começar sozinho
    const beira = this.m.arvores.filter(a => a.dentro && a.x < -8 && a.z > 22 && a.z < 52).sort((a, b) => dist(a, VILA) - dist(b, VILA)); for (const a of beira.slice(0, 6)) a.marca = true; this.c.completar();
  }
  nascer(x, z, lar, cresce) { const usados = new Set([...this.gente, ...(this.caca || [])].map(p => p.nome)); for (let i = 0; i < NOMES.length && usados.has(NOMES[this.livreNome % NOMES.length][0]); i++) this.livreNome++; const [nome, m] = NOMES[this.livreNome++ % NOMES.length], p = { id: this.id++, nome, mulher: m, x, z, rumo: this.R() * 6, vida: 100, est: 'ok', lar: lar ?? this.casaVazia(), job: 'obra', faz: null, leva: null, t: 0, anda: 0, dentro: false }; if (cresce) { p.crianca = true; p.cresce = cresce; p.job = 'crianca'; } this.gente.push(p); return p; }
  casaVazia() { const n = this.casas.map((_, i) => this.gente.filter(p => p.lar === i).length); return n.indexOf(Math.min(...n)); }
  custo(tipo) { const k = KITS[tipo]; return tipo === 'canoa' && madura(this, 'timbauva') ? { ...k, madeira: 4 } : k; } // a timbaúva crescida já é meia canoa
  // casa nova e gente nova: a aldeia passa a conhecer mais mata
  conhecer() { const n = clamp(PERTO + (this.casas.length - DESEJOS.length) * 9 + Math.max(0, this.total - 23) * 1.6, PERTO, LONGE); if (n <= this.terras) return; const a = this.terras; this.terras = n; const l = [...new Set(this.c.pontos.filter(q => { const d = dist(q, VILA); return d >= a && d < n; }).map(q => q.tipo))]; if (l.length) this.avisar('terras', { l }); }
  tem(tipo) { return this.obras.some(o => o.tipo === tipo && o.pronta); }
  moradores(i) { return [...this.gente, ...this.caca].filter(p => p.lar === i); }
  desejo(i) { const c = this.casas[i]; return c.pausa > 0 ? null : c.des[c.k] || null; }
  // ---------- peças da aldeia, postas à mão ----------
  podePeca(tipo, x, z, menos = null) {
    const k = PECAS[tipo], r = k.r, m = this.m, vd = Math.hypot(x - VILA.x, z - VILA.z), rio = rioDist(x, z); if (vd > (k.roca || k.pe ? this.terras : 44)) return 'Longe demais da aldeia'; if (k.pe && rio >= 1) { const f = foraDoLugar(this, tipo, x, z); if (f) return f; }
    if (k.rio) { if (rio < .4) return 'Um pouco mais para fora da água'; if (rio > 4.6) return 'Precisa ficar na beira do rio'; } else if (rio < (k.pe ? 1 : r * .7 + 1)) return 'Perto demais da água';
    if (vd < r + 2.4) return 'Deixe o pátio livre em volta do fogo'; if (Math.hypot(x - 6.6, z - 28.4) < r + 2.2) return 'Aqui a aldeia guarda a madeira'; if (naCasa(x, z, r * .8) >= 0) return 'Perto demais de uma casa'; if (LARES.some((_, i) => { const p = porta(i); return Math.hypot(p.x - x, p.z - z) < r + .7; })) return 'Deixe a porta da casa livre';
    if (this.obras.some(o => o !== menos && Math.hypot(o.x - x, o.z - z) < (PECAS[o.tipo] ? (PECAS[o.tipo].r + r) * .86 : r + 1.2))) return 'Já tem uma coisa aqui'; if (rocaDist(x, z) < r * .5 || this.v.talhoes.some(t => Math.hypot(t.x - x, t.z - z) < r + 3.3)) return 'Aqui já tem roça'; if (k.pe && this.c.pontos.some(q => Math.hypot(q.x - x, q.z - z) < r + 1.4)) return 'Já tem uma coisa aqui'; if (this.tr.perto(x, z, r + 1)) return 'Aqui passa a trilha deles. Feche antes'; if (TAQUARAIS.some(t => Math.hypot(t.x - x, t.z - z) < r + 2.6)) return 'Aqui é o taquaral';
    if ([...m.emVolta(x, z, k.pe ? 1.5 : r + .8)].some(a => a.viva)) return 'Tem uma árvore aqui. Corte antes'; if (menos) return null; if (this.rec.madeira < this.custo(tipo).madeira) return 'Falta madeira'; if (this.rec.taquara < k.taquara) return 'Falta taquara'; if (k.tinta && this.rec.tinta < k.tinta) return 'Falta tinta. Colha a casca do catiguá'; return null;
  }
  montar(tipo, x, z, g = 0) { const mot = this.podePeca(tipo, x, z); if (mot) return mot; const k = PECAS[tipo]; this.rec.madeira -= this.custo(tipo).madeira; this.rec.taquara -= k.taquara; if (k.tinta) this.rec.tinta -= k.tinta; const o = { id: this.id++, tipo, peca: true, c: -1, x, z, g, r: k.r, feito: 0, pronta: false, vida: 1, max: 1, gente: 0, idade: 0 }; this.obras.push(o); this.m.pecas.push(o); this.avisar('obra', { o }); return null; }
  mover(o, x, z, g) { if (PES[o.tipo] && o.pronta) return 'Já criou raiz aqui'; if (o.lar !== undefined || !this.obras.includes(o)) return 'Já tem gente morando aqui'; const mot = this.podePeca(o.tipo, x, z, o); if (mot) return mot; o.x = x; o.z = z; o.g = g; this.soltarObra(o); this.avisar('moveu', { o }); return null; }
  acharLugar(tipo, x0 = VILA.x, z0 = VILA.z) { for (let i = 0; i < 1500; i++) { const a = i * 2.39996, r = Math.sqrt(i) * 1.1, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, m = this.podePeca(tipo, x, z); if (!m || m.startsWith('Falta')) return { x, z }; } return null; }
  desejos(dt) {
    this.casas.forEach((c, i) => { if (c.pausa > 0) { if ((c.pausa -= dt) <= 0 && c.des[c.k]) this.avisar('quer', { i, kit: c.des[c.k] }); return; } const t = c.des[c.k]; if (!t) return; const T = TAREFAS[t]; let o = null; if (T) { if (c.base === undefined) c.base = this.conta[T.conta]; if (this.conta[T.conta] - c.base < T.quanto) return; c.base = undefined; } else { o = this.obras.find(o => o.tipo === t && o.pronta && o.dono === undefined); if (!o) return; o.dono = i; } c.ganhou.push(t); c.k++; c.pausa = 22; this.atendidos++; this.avisar('atendeu', { i, kit: t, o }); });
  }
  avisar(tipo, dado = {}) { if (tipo === 'chegou' || tipo === 'pegou' || tipo === 'levou') this.paz = -1; this.ev.push({ tipo, ...dado }); }
  get livres() { return this.gente.filter(p => !p.posto && !p.velho && !p.crianca && p.est !== 'levado' && p.job !== 'mata'); }
  // quem virou guerreiro pode sair com o grupo de caça, e voltar
  entrar(p) { const cabe = this.s.tem('certeira0') ? 8 : 6; if (this.caca.length >= cabe) return cabe === 8 ? 'O grupo já tem oito pessoas' : 'Sem quem saiba fazer arco de pindó, o grupo é de seis'; if (!p.guerreiro) return 'Ainda falta aprender'; if (p.posto) return `${p.nome} está no jirau`; this.s.soltar(p); p.era = undefined; this.mudar(p, 'caca'); if (p.leva && p.leva.k in this.rec) this.rec[p.leva.k] += p.leva.n; if (p.leva) { this.rec.fibra += p.leva.fibra || 0; this.rec.comida += p.leva.mais || 0; } p.leva = null; this.gente.splice(this.gente.indexOf(p), 1); Object.assign(p, { cacador: true, cd: 1, tiro: -9, dentro: false, usa: null }); this.caca.push(p); this.repartir(); this.formar(this.cg.x, this.cg.z); return null; }
  sair(p) { if (this.caca.length <= 3) return 'O grupo precisa de pelo menos três pessoas'; if (p.leva || this.v.cacada) return 'Espere o grupo voltar da mata'; this.s.soltar(p); this.caca.splice(this.caca.indexOf(p), 1); p.cacador = false; p.job = 'obra'; p.faz = null; this.gente.push(p); this.repartir(); this.formar(this.cg.x, this.cg.z); return null; }
  get total() { return this.gente.length + this.caca.length; }
  repartir() { // cada um no seu trabalho, mexendo no menor número de pessoas
    const l = this.livres.sort((a, b) => (b.era ? 1 : 0) - (a.era ? 1 : 0)), q = { ...this.trabs }; let soma = q.madeira + q.taquara + q.roca + q.pesca + q.coleta; for (const k of ['coleta', 'taquara', 'madeira', 'pesca', 'roca']) while (soma > l.length && q[k] > 0) { q[k]--; this.trabs[k]--; soma--; }
    q.obra = l.length - soma; const sobra = []; for (const p of l) if (q[p.job] > 0) q[p.job]--; else sobra.push(p); for (const p of sobra) { const k = Object.keys(q).find(k => q[k] > 0) || 'obra'; q[k]--; this.mudar(p, k); }
    this.construtores = l.filter(p => p.job === 'obra').length;
  }
  trabalho(k, n) { const l = this.livres.length, s = this.trabs.madeira + this.trabs.taquara + this.trabs.roca + this.trabs.pesca + this.trabs.coleta; if (n > 0 && s >= l || n < 0 && this.trabs[k] <= 0) return false; this.trabs[k] += n; this.repartir(); return true; }
  porEm(p, k, aula = false) { // põe esta pessoa neste trabalho
    if (p.crianca) return `${p.nome} ainda é criança`; if (p.velho) return 'Quem já envelheceu agora ensina'; if (p.posto) return `${p.nome} está no jirau`; if (p.job === k) return null; if (this.trabs[p.job] > 0) this.trabs[p.job]--; if (k in this.trabs) this.trabs[k]++; this.mudar(p, k); this.repartir(); if (!aula) this.s.mudouTrabalho(p); return null;
  }
  mudar(p, k) { // troca de trabalho: o que já estava no cesto vai para a aldeia
    this.largar(p); if (p.cesto && !p.leva && p.est !== 'levado') { const n = p.job === 'pesca' ? p.cesto * (this.tem('moquem') ? 1.3 : .9) : p.carga || 0; if (n || p.erva || p.fio) p.leva = { k: 'comida', n, pesca: p.job === 'pesca', coleta: p.job === 'coleta', mate: p.erva || 0, fibra: p.fio || 0 }; } p.cesto = p.carga = p.erva = p.fio = 0; p.job = k;
  }
  largar(p) { if (p.faz?.v) p.faz.v.dono = null; if (p.faz?.a) p.faz.a.dono = null; if (p.faz?.o) p.faz.o.gente--; p.faz = null; }
  // ---------- ordens ----------
  marcar(a, v = !a.marca) { if (!a.viva || !a.dentro || a.cresce < .9 || a.marca === v) return false; a.marca = v; if (!v && a.dono) this.largar(a.dono); return true; }
  podeObra(tipo, c) { // devolve o motivo de não poder, ou null
    if (c < 0) return 'Fora do mapa'; const x = cx(c), z = cz(c), m = this.m; if (m.base[c] > 1e5) return rioDist(x, z) < 0 ? 'Não dá para construir na água' : 'Já tem uma casa aqui'; if (this.obras.some(o => o.c === c)) return 'Este lugar já está ocupado'; if (tipo === 'muda') return this.tr.perto(x, z) ? null : 'Plante na trilha que eles abriram';
    if (tipo !== 'jirau' && m.mata[c] && [...m.emVolta(x, z, 1.1)].some(a => a.viva)) return 'Tem uma árvore aqui. Corte antes'; if (tipo === 'jirau' && this.tr.perto(x, z, 2.4)) return 'Faça ao lado da trilha, não em cima'; if (tipo === 'jirau' && this.obras.some(o => o.tipo === 'jirau' && Math.hypot(o.x - x, o.z - z) < 5)) return 'Perto demais de outro jirau'; if (this.m.pecas.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 1.2)) return 'Este lugar já está ocupado';
    const k = OBRAS[tipo]; if (this.rec.madeira < k.madeira) return 'Falta madeira'; if (this.rec.taquara < k.taquara) return 'Falta taquara'; if (this.rec.fibra < (k.fibra || 0)) return 'Falta fibra. Plante caraguatá'; if (tipo === 'jirau' && !this.livres.some(p => p.est === 'ok')) return 'Falta gente livre para ser arqueiro'; return null;
  }
  construir(tipo, c) { const mot = this.podeObra(tipo, c); if (mot) return mot; const k = OBRAS[tipo], forte = (tipo === 'cerca' || tipo === 'jirau') && madura(this, 'guajuvira') ? 1.35 : 1; this.rec.madeira -= k.madeira; this.rec.taquara -= k.taquara; this.rec.fibra -= k.fibra || 0; const o = { id: this.id++, tipo, c, x: cx(c), z: cz(c), feito: 0, pronta: false, vida: k.vida * forte, max: k.vida * forte, gente: 0, cd: 0, tiro: -9 }; this.obras.push(o); if (tipo === 'cerca') this.m.cerca[c] = o; if (tipo === 'arm') this.m.arm[c] = o; this.avisar('obra', { o }); return null; }
  desfazer(o) { if (o.lar !== undefined || !this.obras.includes(o)) return; const k = KITS[o.tipo], v = o.pronta ? .5 : 1; this.rec.madeira += Math.floor(k.madeira * v); this.rec.taquara += Math.floor(k.taquara * v); this.rec.fibra += Math.floor((k.fibra || 0) * v); this.tirar(o); }
  tirar(o) { this.obras.splice(this.obras.indexOf(o), 1); if (o.peca && this.m.pecas.includes(o)) this.m.pecas.splice(this.m.pecas.indexOf(o), 1); if (this.m.cerca[o.c] === o) this.m.cerca[o.c] = null; if (this.m.arm[o.c] === o) this.m.arm[o.c] = null; for (const p of this.gente) if (p.faz?.o === o) { p.faz = null; } if (o.arq) { o.arq.posto = null; o.arq.noAlto = false; o.arq = null; this.repartir(); } this.m.refazer(); this.avisar('sumiu', { o }); }
  mandar(x, z) { if (rioDist(x, z) < .6 || Math.hypot(x - VILA.x, z - VILA.z) > this.terras + 12) return false; this.v.cacada = null; this.cg.mandado = true; this.formar(x, z); return true; }
  formar(x, z) { this.cg.x = x; this.cg.z = z; this.caca.forEach((c, i) => { c.ax = x + (i % 2 ? 1.1 : -1.1); c.az = z - 1 + (i >> 1) * 2.1; }); }
  // ---------- o tempo ----------
  passo(dt) {
    if (this.fim) { this.t += dt; this.tr.passo(dt); return; } this.t += dt; this.m.campos(); this.clima.passo(dt); this.perigos?.passo(dt);
    this.rec.comida = Math.max(0, this.rec.comida - dt * .02 * (this.total - this.gente.filter(p => p.velho || p.crianca).length * .6) * (this.tem('barro') ? .85 : 1) * (this.telhado > 0 ? .92 : 1)); if (this.telhado > 0) this.telhado = Math.max(0, this.telhado - dt / 900 * (this.clima.chove ? this.s.tem('trancado2') ? 4 : 9 : 1)); if (this.folha > 0) this.folha = Math.max(0, this.folha - dt / 900); for (const o of this.m.pecas) if (o.pronta) { o.idade += dt * (PES[o.tipo] && !this.s.tem('terra5') ? .7 : 1); if (o.tipo === 'horta') this.rec.comida += dt * .03; else if (o.tipo === 'abelha' || o.tipo === 'araca' && o.idade > 150) this.rec.comida += dt * .018; } this.desejos(dt); this.v.passo(dt); this.c.passo(dt); this.s.passo(dt); this.fome = this.rec.comida <= 0;
    this.hora += dt * (this.hora > .84 || this.hora < .05 ? 1 / 170 : 1 / 330); if (this.hora >= 1) { this.hora %= 1; this.dia++; this.s.amanhecer(); this.nascimentos(); this.conhecer(); this.avisar('dia'); }
    for (const p of this.gente) this.pessoa(p, dt); for (const c of this.caca) this.cacador(c, dt); for (const o of this.obras) if (o.tipo === 'jirau') this.jirau(o, dt); this.tr.passo(dt); this.voar(dt);
    if (this.total < 9 && !this.fim) { this.fim = 'perdeu'; this.avisar('fim'); }
  }
  // com comida sobrando e a aldeia em paz, de tempos em tempos nasce uma criança. A casa nova continua sendo o jeito rápido
  nascimentos() { this.paz++; const n = this.gente.filter(p => p.crianca).length; if (this.fim || this.tr.b || this.paz < 2 || this.dia < this.berco || n >= 4 || this.total >= 60 || this.rec.comida < this.total * 7) return; const l = this.casas.map((_, i) => this.moradores(i).filter(p => p.est === 'ok').length), i = l.indexOf(Math.min(...l.filter(k => k >= 2 && k < 8))); if (i < 0) return; const h = porta(i), p = this.nascer(h.x, h.z, i, this.dia + 6); p.colo = this.dia + 1; p.dentro = true; this.berco = this.dia + 3; this.s.inclinar(p); this.repartir(); this.avisar('nasceu', { p }); }
  // ---------- gente da aldeia ----------
  andar(p, x, z, dt, vel, livre) { // devolve verdadeiro ao chegar
    if (this.perigos) vel *= .5 + .5 * this.perigos.freio(p); const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < .35) { p.anda = 0; return true; } const v = Math.min(d, vel * dt), nx = p.x + dx / d * v, nz = p.z + dz / d * v; let gx = nx, gz = nz;
    if (!livre && this.m.barra(p.x + dx / d * 1.1, p.z + dz / d * 1.1) && d > 1.1 || p.volta > 0) { // contorna a casa, sempre pelo mesmo lado
      const g = Math.atan2(dx, dz), livreEm = q => !this.m.barra(p.x + Math.sin(q) * 1.1, p.z + Math.cos(q) * 1.1); let q = g;
      if (!livreEm(g)) { p.volta = .5; if (!p.ladoD) p.ladoD = [.4, .8, 1.2, 1.6, 2].map(k => livreEm(g + k) ? 1 : livreEm(g - k) ? -1 : 0).find(k => k) || 1; for (let k = 0; k < 9; k++) { q = g + p.ladoD * k * .35; if (livreEm(q)) break; } } else if ((p.volta -= dt) <= 0) { p.volta = 0; p.ladoD = 0; }
      gx = p.x + Math.sin(q) * v; gz = p.z + Math.cos(q) * v; }
    const fx = gx - VILA.x, fz = gz - VILA.z, fd = Math.hypot(fx, fz); if (fd < 1.6 && fd > .01) { const l = fx * dz - fz * dx > 0 ? 1 : -1, k = v / fd; gx = VILA.x + fx / fd * 1.6 + l * fz * k * -1; gz = VILA.z + fz / fd * 1.6 + l * fx * k; } // ninguém pisa na fogueira
    p.rumo = Math.atan2(gx - p.x, gz - p.z); p.x = gx; p.z = gz; p.anda = vel; return false;
  }
  get cura() { return 1 + Math.min(1, this.s.maior('ervas')) * (this.s.tem('ervas5') ? 1 : .6) + (this.folha > 0 ? .6 : 0); }
  get entrega() { return { x: VILA.x + 4.5, z: VILA.z + 1 }; }
  // quem topa com o enxame corre para longe dele
  correr(p, dt) { if (!(p.corre > 0)) return false; p.corre -= dt; const d = Math.hypot(p.dx, p.dz) || 1; p.sentado = false; p.pose = null; this.andar(p, p.x + p.dx / d * 6, p.z + p.dz / d * 6, dt, 4.6); return true; }
  pessoa(p, dt) {
    if (p.colo > this.dia && p.est === 'ok' && !this.tr.refugio) { p.dentro = true; p.anda = 0; return; } if (p.colo) { p.colo = 0; p.dentro = false; }
    if (p.corre > 0 && p.est === 'ok' && !p.posto && !p.barco) { this.correr(p, dt); return; }
    p.usa = null; if (p.sentado && !this.s.naRoda(p)) p.sentado = false; if (p.barco && p.est !== 'levado' && (p.job !== 'pesca' || p.est !== 'ok' || p.posto || this.v.festa > 0 || this.v.timbo > 0 || this.tr.refugio || this.s.naRoda(p) || p.medo)) return this.v.encostar(p, dt); if (this.v.festa > 0 && !p.posto && p.est === 'ok') { const l = this.gente; return this.v.dancar(p, l.indexOf(p), l.length, dt); } if (this.v.timbo > 0 && !p.posto && p.est === 'ok' && !p.velho && !p.crianca) return this.v.bater(p, dt);
    if (p.est === 'ok' && !p.posto && this.tr.refugio) { const R = this.tr.refugio, a = p.id * 2.4, r = Math.sqrt(p.id % 23) * .95; p.leva = null; p.dentro = p.sentado = false; if (this.andar(p, R.x + Math.cos(a) * r, R.z + Math.sin(a) * r, dt, p.velho ? 3 : 3.9)) { p.moita = true; p.pose = 'espreita'; } return; }
    if (this.s.naRoda(p)) return this.s.sentar(p, dt);
    if (p.est === 'levado') { const e = p.por; p.x += (e.x - Math.sin(e.rumo) * 1.1 - p.x) * clamp(dt * 6); p.z += (e.z - Math.cos(e.rumo) * 1.1 - p.z) * clamp(dt * 6); p.rumo = e.rumo; p.anda = e.anda; return; }
    if (p.est === 'ferido') { this.largar(p); p.leva = null; const h = p.casa ||= porta(p.lar); if (this.andar(p, h.x, h.z, dt, 2)) { p.dentro = true; p.vida += dt * (this.tem('rede') ? 3.8 : 2.4) * this.cura; if (p.vida >= 100) { p.vida = 100; p.est = 'ok'; p.dentro = false; } } return; }
    if (p.posto) { const o = p.posto; if (!p.noAlto && this.andar(p, o.x + .8, o.z + .8, dt, 3.7)) { p.noAlto = true; } if (p.noAlto) { p.x = o.x; p.z = o.z; p.anda = 0; } return; }
    const vel = 3.5 * (this.fome ? .65 : 1); let medo = null; for (const e of this.inim) if (e.est !== 'cai') { const d = d2(e, p); if (d < (p.faz ? 64 : 150) || p.medo && d < 600) { medo = e; break; } }
    if (medo) { if (!p.medo) this.largar(p); p.leva = p.medo ? p.leva : null; p.medo = true; if (p.barco) return this.v.encostar(p, dt); const h = p.foge1 ||= this.tr.fuga(p, medo); if (this.andar(p, h.x, h.z, dt, p.velho ? 2.5 : 3.4)) { if (h.casa) p.dentro = true; else if (this.inim.some(e => e.est !== 'cai' && d2(e, p) < 60)) p.foge1 = null; else { p.moita = true; p.pose = 'espreita'; } } return; } if (p.medo) { p.medo = p.dentro = p.moita = false; p.foge1 = null; }
    if (p === this.s.sabio && this.hora > .04 && this.hora < .16) { let q = p.borda; if (q?.dia !== this.dia) { const a = this.m.arvores.filter(a => a.viva && a.dentro).sort((a, b) => d2(a, VILA) - d2(b, VILA))[this.dia % 5]; if (a) { const d = Math.hypot(a.x - VILA.x, a.z - VILA.z); q = p.borda = { dia: this.dia, x: a.x + (VILA.x - a.x) / d * 2.2, z: a.z + (VILA.z - a.z) / d * 2.2, a }; } } if (q) { p.dentro = false; if (this.andar(p, q.x, q.z, dt, vel * .8)) { p.rumo = Math.atan2(q.a.x - p.x, q.a.z - p.z); p.pose = 'licenca'; p.anda = 0; } return; } }
    if (p.leva) { const e = this.entrega; if (this.andar(p, e.x, e.z, dt, vel * .92)) { if (p.leva.k === 'palha') this.telhado = p.leva.meia ? Math.max(this.telhado, Math.min(.5, this.telhado + p.leva.n / 12)) : Math.min(1, this.telhado + p.leva.n / 12); else if (p.leva.k === 'folha') this.folha = Math.min(1, this.folha + p.leva.n / 2); else this.rec[p.leva.k] += p.leva.n; if (p.leva.palha) this.telhado = Math.min(1, this.telhado + p.leva.palha / 12); if (p.leva.fibra) this.rec.fibra += p.leva.fibra; if (p.leva.mais) this.rec.comida += p.leva.mais; if (p.leva.mate) this.c.mate = Math.min(6, this.c.mate + p.leva.mate); this.avisar('entrega', { p, ...p.leva }); p.leva = null; } return; }
    if (p.velho && this.s.guiar(p, dt, vel)) return; if (p.velho || p.crianca) return this.passear(p, dt, vel * (p.velho ? .62 : 1.7));
    if (p.job === 'madeira') return this.lenhar(p, dt, vel); if (p.job === 'mata') return this.s.naMata(p, dt, vel); if (p.job === 'taquara') return this.colher(p, dt, vel, 'taquara', 5, 3); if (p.job === 'roca') return this.v.rocar(p, dt, vel); if (p.job === 'pesca') return this.v.pescar(p, dt, vel); if (p.job === 'coleta') return this.c.trabalhar(p, dt, vel); this.obrar(p, dt, vel);
  }
  lenhar(p, dt, vel) {
    let f = p.faz; if (!f || !f.a?.viva || !f.a.marca) { this.largar(p); let m = null, md = 1e9; for (const a of this.m.dentro) if (a.marca && a.viva && !a.dono) { const d = d2(a, p) + d2(a, VILA) * .4; if (d < md) { md = d; m = a; } } if (!m) return this.passear(p, dt, vel); m.dono = p; const g = Math.atan2(VILA.x - m.x, VILA.z - m.z); f = p.faz = { a: m, x: m.x + Math.sin(g) * .95, z: m.z + Math.cos(g) * .95, t: 0 }; }
    if (!this.andar(p, f.x, f.z, dt, vel)) return; p.rumo = Math.atan2(f.a.x - p.x, f.a.z - p.z); p.pose = 'corta'; const b = Math.floor(f.t / .9); f.t += dt; if (Math.floor(f.t / .9) > b) this.avisar('machado', { x: p.x, z: p.z, a: f.a }); if (f.t > 6.3) { const a = f.a; this.largar(p); this.m.derrubar(a); this.cortadas++; p.leva = { k: 'madeira', n: 4 }; this.avisar('caiu', { a, de: p }); }
  }
  colher(p, dt, vel, k, tempo, n) {
    let f = p.faz; if (!f) { let x, z, pesca = false; if (k === 'taquara') { const v = TAQUARAIS[p.id % 3], g = this.R() * 6.28; x = v.x + Math.cos(g) * 2.6; z = v.z + Math.sin(g) * 2.6; } else if (p.id % 2) { pesca = true; z = 25 + this.R() * 11; x = rioX(z) - rioMeia(z) - 1.6; } else { x = ROCA.x + (this.R() - .5) * 11; z = ROCA.z + (this.R() - .5) * 11; } f = p.faz = { x, z, t: 0, pesca, olha: k === 'taquara' ? TAQUARAIS[p.id % 3] : null }; }
    if (!this.andar(p, f.x, f.z, dt, vel)) return; if (f.olha) p.rumo = Math.atan2(f.olha.x - p.x, f.olha.z - p.z); if (f.pesca) p.rumo = 1.57; p.pose = f.pesca ? 'pesca' : k === 'taquara' ? 'corta' : 'roca'; f.t += dt; if (f.pesca) { if (this.tem('canoa')) tempo = 4; if (this.tem('moquem')) n += 2; } else if (k === 'comida' && this.tem('farinha')) n += 2; if (f.t > tempo) { p.faz = null; p.leva = { k, n, pesca: f.pesca }; }
  }
  obrar(p, dt, vel) {
    let f = p.faz; if (!f) { let m = null, md = 1e9; const guia = this.s.par(p)?.m?.faz?.o; for (const o of this.obras) { const quer = !o.pronta || o.tipo === 'arm' && !o.armada && this.rec.taquara >= 2 || !o.peca && o.tipo !== 'arm' && o.vida < o.max * .8 && this.fase === 'preparo'; if (!quer || o.gente >= 2) continue; const d = o === guia ? 0 : d2(o, p) * (1 + o.gente); if (d < md) { md = d; m = o; } } if (!m) return this.passear(p, dt, vel); m.gente++; let g = p.id * 2.4; if (m.peca) for (let k = 0; k < 14 && this.m.barra(m.x + Math.cos(g) * (m.r + .35), m.z + Math.sin(g) * (m.r + .35), .7); k++) g += .9; const rr = m.peca ? m.r + .35 : 1.2; f = p.faz = { o: m, x: m.x + Math.cos(g) * rr, z: m.z + Math.sin(g) * rr, t: 0 }; if (m.peca && m.tipo === 'canoa') { f.x = Math.min(f.x, m.x - .6); } }
    if (!this.andar(p, f.x, f.z, dt, vel)) return; const o = f.o; p.rumo = Math.atan2(o.x - p.x, o.z - p.z); p.pose = 'obra'; const b = Math.floor(f.t / .8); f.t += dt; if (Math.floor(f.t / .8) > b) this.avisar('martelo', { x: p.x, z: p.z });
    if (!o.pronta) { o.feito += dt / KITS[o.tipo].tempo * (1 + ajuda(p, 'trancado')) * (sabeLicao(p, 'trancado0') ? 1.1 : 1) * (this.clima.chove && !this.s.tem('trancado4') ? .7 : 1); if (o.feito >= 1) this.terminar(o); } else if (o.tipo === 'arm') { o.rearma = (o.rearma || 0) + dt / 5; if (o.rearma >= 1) { if (this.rec.taquara >= 2) { this.rec.taquara -= 2; o.armada = true; this.lacar(o); } o.rearma = 0; this.soltarObra(o); this.m.refazer(); } } else { o.vida = Math.min(o.max, o.vida + dt * 14); if (o.vida >= o.max) this.soltarObra(o); }
  }
  lacar(o) { o.laco = this.rec.fibra >= 2; if (o.laco) this.rec.fibra -= 2; } // com fibra, o fosso segura por mais tempo
  soltarObra(o) { for (const p of this.gente) if (p.faz?.o === o) p.faz = null; o.gente = 0; }
  terminar(o) { if (o.tipo === 'muda') { this.soltarObra(o); this.obras.splice(this.obras.indexOf(o), 1); this.tr.plantar(o.x, o.z); this.avisar('plantouMata', { x: o.x, z: o.z }); return; } o.pronta = true; o.feito = 1; this.soltarObra(o); if (o.tipo === 'arm') { o.armada = true; this.lacar(o); } if (o.tipo === 'jirau') this.guarnecer(o); if (o.tipo === 'casa') this.morar(o); if (o.tipo === 'roca') { this.m.pecas.splice(this.m.pecas.indexOf(o), 1); this.obras.splice(this.obras.indexOf(o), 1); this.avisar('rocaNova', { t: this.v.abrir(o.x, o.z) }); } this.m.refazer(); this.avisar('pronta', { o }); }
  morar(o) { this.m.casaNova({ x: o.x, z: o.z, g: o.g, ...POVO.casaNova, vaos: 1 }); this.m.pecas.splice(this.m.pecas.indexOf(o), 1); const i = this.casas.push({ des: [...DESEJOS_NOVA], k: 0, ganhou: [], pausa: 20 }) - 1, l = []; o.lar = i; const cabe = this.s.tem('trancado3') ? 4 : 3; for (let k = 0; k < cabe; k++) l.push(this.nascer(-30 + k, 49, i)); this.s.trazer(l); this.repartir(); this.avisar('mudou', { i, nomes: l.map(p => p.nome) }); this.conhecer(); }
  guarnecer(o) { const l = this.livres.filter(p => p.est === 'ok'), p = l.sort((a, b) => (a.job === 'obra' ? 0 : 1) - (b.job === 'obra' ? 0 : 1) || d2(a, o) - d2(b, o))[0]; if (!p) return; this.largar(p); p.leva = null; p.dentro = false; p.medo = false; p.posto = o; o.arq = p; this.repartir(); }
  passear(p, dt, vel) { // sem trabalho, cada um vai aproveitar o que a aldeia tem
    if (this.s.praticar(p, dt, vel)) return; p.aula = false;
    let q = p.vai; if (!q || (p.t -= dt) < 0 || q.o && !this.obras.includes(q.o)) { if (!p.velho && (p.crianca || p.job === 'obra') && this.R() < .5) { // cada um acaba indo para perto do que gosta
        const a = this.R() * 6.28, v = p.voc, z0 = 25 + this.R() * 9, c = v === 'agua' ? [rioX(z0) - rioMeia(z0) - 2.6, z0] : v === 'terra' ? [ROCA.x + 9 + Math.cos(a) * 2, ROCA.z + Math.sin(a) * 4] : v === 'certeira' || v === 'tocaia' ? [this.cg.x + Math.cos(a) * 3, this.cg.z + Math.sin(a) * 3] : v === 'trancado' ? [VILA.x + 5 + Math.cos(a) * 1.5, VILA.z + 2 + Math.sin(a) * 1.5] : [VILA.x - 15 + Math.cos(a) * 2, VILA.z + Math.sin(a) * 6]; p.vai = { x: c[0], z: c[1], olha: v === 'agua' ? { x: c[0] + 9, z: z0 } : null }; p.t = 12 + this.R() * 12; return; }
      const l = this.m.pecas.filter(o => o.pronta && o.tipo !== 'canoa' && o.tipo !== 'roca' && !this.gente.some(g => g !== p && g.vai?.o === o && g.vai.o.tipo === 'rede')), o = this.R() < .72 && l.length ? l[this.R() * l.length | 0] : null, g = this.R() * 6.28;
      if (o) { const r = o.r * .72 + .75; let g = this.R() * 6.28; for (let k = 0; k < 14 && naCasa(o.x + Math.cos(g) * r, o.z + Math.sin(g) * r, .8) >= 0; k++) g += .9; q = { x: o.x + Math.cos(g) * r, z: o.z + Math.sin(g) * r, o }; } else { const r = 2.6 + this.R() * 4; q = { x: VILA.x + Math.cos(g) * r, z: VILA.z + Math.sin(g) * r }; } p.vai = q; p.t = 14 + this.R() * 16; }
    p.usa = null; if (this.andar(p, q.x, q.z, dt, vel * .45)) { const a = q.o || q.olha || VILA; p.rumo = Math.atan2(a.x - p.x, a.z - p.z); p.pose = { horta: 'roca', barro: 'obra', moquem: 'obra', farinha: 'obra', flechas: 'obra' }[q.o?.tipo] || 'para'; if (q.o?.tipo === 'rede') p.usa = q.o; } }
  // ---------- defesa ----------
  escondido(p, tiro) { return this.t - tiro > 2.6 - ajuda(p, 'tocaia') * 1.2 && this.m.cobertura(p.x, p.z) >= (sabeLicao(p, 'tocaia2') ? .34 : .42); }
  mirar(x, z, r, chama) { let m = null, md = r * r; for (const e of this.inim) { if (e.est === 'cai') continue; let d = (e.x - x) ** 2 + (e.z - z) ** 2; if (d > r * r) continue; if (e.preso1) d *= .25; else if (e.tipo === 'abre') d *= .55; if (d < md) { md = d; m = e; } } return m; }
  atirar(de, e, dano, y, escondido) { const d = dist(de, e), sur = escondido && this.t > e.alerta; this.flechas.push({ x: de.x, z: de.z, y, alvo: e, t: 0, T: .12 + d / 34, dano: dano * (sur ? 2 : 1), sur, x0: de.x, z0: de.z }); de.rumo = Math.atan2(e.x - de.x, e.z - de.z); this.avisar('flecha', { x: de.x, z: de.z }); }
  jirau(o, dt) {
    if (!o.pronta) return; if (!o.arq) { if ((o.cd -= dt) < 0) { o.cd = 3; this.guarnecer(o); } return; } if (!o.arq.noAlto) return; o.cob = this.m.cobertura(o.x, o.z); if ((o.cd -= dt) > 0) return; const e = this.mirar(o.x, o.z, 21); if (!e) { o.cd = .3; return; } const esc = this.escondido(o, o.tiro); this.atirar(o.arq, e, 17, 4.6, esc); o.tiro = this.t; o.cd = (2.5 + this.R() * .3) * (this.tem('flechas') ? .85 : 1);
  }
  cacador(c, dt) {
    if (c.barco) return this.v.encostar(c, dt); if (c.est === 'ok' && c.corre > 0) { c.cd -= dt; this.correr(c, dt); return; }
    if (c.est === 'ferido') { const h = porta(c.lar); if (this.andar(c, h.x, h.z, dt, 2.6)) { c.dentro = true; c.vida += dt * (this.tem('rede') ? 4.6 : 3) * this.cura; if (c.vida >= 100) { c.vida = 100; c.est = 'ok'; c.dentro = false; } } return; }
    if (this.s.naRoda(c)) return this.s.sentar(c, dt); c.sentado = false; c.cd -= dt; const e0 = this.entrega, foi = this.andar(c, c.leva ? e0.x + 1.5 : c.ax, c.leva ? e0.z + 1 : c.az, dt, // quem carrega a caça entrega antes de voltar ao grupo
      (this.cg.manso ? 1.9 : this.m.mata[Math.max(0, cel(c.x, c.z))] ? 3.9 : 4.6) * (c.leva ? .7 : 1)); if (!foi) return; if (c.leva) { this.v.chegouCaca(c); return; } c.pose = this.tr.b || this.v.cacada ? 'espreita' : 'para'; if (this.cg.segura || c.cd > 0) return; const e = this.mirar(c.x, c.z, sabeLicao(c, 'certeira1') ? 16.5 : 15.5); if (!e) return; const esc = this.escondido(c, c.tiro); this.atirar(c, e, 10 * (1 + ajuda(c, 'certeira') * .5) * (this.clima.chove && !this.s.tem('certeira4') ? .85 : 1), 1.5, esc); c.tiro = this.t; c.cd = (2.4 + this.R() * .5) * (this.tem('flechas') ? .85 : 1);
  }
  voar(dt) { for (const f of this.flechas) { f.t += dt; if (f.t >= f.T) { f.fora = true; const e = f.alvo; if (e.bicho) { this.v.acertou(f); continue; } if (e.ninho) { this.perigos?.soltar(e); continue; } if (f.nosso) { if (f.foi) this.acertarNosso(f.nosso, f.dano); continue; } if (e.est !== 'cai') this.ferir(e, f.dano, f.sur ? 'tocaia' : 'flecha'); } } this.flechas = this.flechas.filter(f => !f.fora); }
  ferir(e, dano, como) {
    const b = this.tr.b; if (b && !b.ouvido) { b.ouvido = true; this.avisar('encontro', { t: b.t }); } // a luta começou antes do primeiro machado
    e.vida -= dano; e.bateu = this.t; for (const o of this.inim) if (d2(o, e) < 120) o.alerta = this.t + 6; this.avisar('acerto', { x: e.x, z: e.z, como, dano });
    if (e.vida <= 0) { e.est = 'cai'; e.t = 0; this.derrotados++; this.soltarPreso(e); this.avisar('caiuInim', { e }); this.tr.caiu(e); }
  }
  soltarPreso(e) { const p = e.preso1; if (!p) return; e.preso1 = null; p.por = null; p.est = 'ok'; p.dentro = false; p.medo = true; this.salvos++; this.repartir(); this.avisar('salvou', { p }); }
  machucar(p, dano) { p.vida -= dano; if (p.vida <= 0 && p.est === 'ok') { p.est = 'ferido'; p.vida = 5; p.dentro = false; this.avisar('ferido', { p }); } }
  acertarNosso(a, dano) { if (a.o) { if (!this.obras.includes(a.o)) return; a.o.vida -= dano; a.o.bateu = this.t; if (a.o.vida <= 0) { const p = a.o.arq; this.tirar(a.o); if (p) { p.vida = 0; p.est = 'ferido'; p.vida = 5; this.repartir(); this.avisar('ferido', { p }); } this.avisar('rompeu', { x: a.o.x, z: a.o.z }); } } else this.machucar(a.p, dano); }
}
