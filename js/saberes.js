// Cultura oral. Cada saber são seis lições, e cada lição tem duas metades: a que se faz, de dia, e a que se ouve, na roda.
// Quem joga só escolhe quem anda com quem. O dia decide o que se aprende, e o que ninguém aprendeu vai embora com a pessoa. Regras puras.
import { sorte2 } from './util.js';
import { VILA, ROCA, rioX, rioMeia } from './mapa.js';
import { madura } from './plantas.js';
import { POVO } from './povo.js';
export const SABERES = POVO.saberes, LUTA = POVO.luta;
const VELHOS = POVO.velhos, RAMOS = Object.keys(SABERES), META = .5, CHEIO = .8; // três lições valem metade de um saber; cinco já valem inteiro
export const LICOES = {}; for (const s of RAMOS) POVO.licoes[s].forEach((l, i) => { LICOES[s + i] = { id: s + i, s, i, ...l }; });
export const doRamo = s => [0, 1, 2, 3, 4, 5].map(i => s + i), DA_PLANTA = {}; for (const id in LICOES) for (const k of LICOES[id].plantas) DA_PLANTA[k] = id;
// o trabalho em que cada saber se aprende. mata: junto do grupo de caça, ou na beira da mata com quem já envelheceu
export const ONDE = { agua: 'pesca', terra: 'roca', ervas: 'coleta', trancado: 'obra', rastro: 'mata', certeira: 'mata', tocaia: 'mata' };
export const NUM = { faz: 74, jaOuviu: 50, tenta: 230, beira: .75, caca: 1.8, perto: 17, conto: 9, contos: 6, some: 3, parente: 4 };
const TODAS = Object.keys(LICOES), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const sabeLicao = (p, id) => !!(p.fez?.has(id) && p.ouviu?.has(id));
export class Saberes {
  constructor(j) {
    this.j = j; this.pares = []; this.roda = 0; this.chamou = 0; this.perdidos = {}; this.memoria = []; this.hoje = []; this.fila = []; this.sentam = []; this.pedido = null; this.vivas = new Set(); this.olha = 0;
    VELHOS.forEach(([nome, m, s, d], i) => { const a = i * 1.25, p = { id: j.id++, nome, mulher: m, x: VILA.x + Math.cos(a) * 4, z: VILA.z + Math.sin(a) * 4, rumo: 0, vida: 100, est: 'ok', lar: i % j.casas.length, job: 'velho', velho: true, morre: d, faz: null, leva: null, t: 0, anda: 0, dentro: false, voc: s }; j.gente.push(p); this.dar(p, doRamo(s).filter(id => id !== 'trancado5')); });
    const [guia, b, c, e] = j.caca, tres = s => [0, 1, 3].map(i => s + i); this.dar(guia, [...doRamo('rastro').slice(0, 5), ...tres('certeira')]); this.dar(b, tres('certeira')); this.dar(c, tres('rastro')); this.dar(e, doRamo('tocaia').filter(id => id !== 'tocaia4')); guia.voc = 'rastro'; b.voc = 'certeira'; c.voc = 'rastro'; e.voc = 'tocaia';
    const quer = ['ervas', 'agua', 'certeira']; [2, 4, 7].forEach((d, i) => { const p = j.nascer(VILA.x - 4 + i * 2, VILA.z + 5, i, d); p.voc = quer[i]; }); for (const p of this.todos) { this.inclinar(p); if (p.velho) p.vocV = 1; else if (!p.crianca && !p.cacador && !j.caca.includes(p) && sorte2(p.id, 23) < .4) p.adulto = 3 + Math.floor(sorte2(p.id, 29) * 4); }
    this.sabio = j.gente.filter(p => p.velho).sort((a, b) => b.morre - a.morre)[0]; this.sabio.morre = Infinity; const outro = j.gente.filter(p => p.velho && p !== this.sabio).at(-1); this.dar(this.sabio, tres(outro.voc)); this.mudou();
  }
  // ---------- quem sabe o quê ----------
  fase(p) { return p.crianca ? 'crianca' : p.velho ? 'velho' : (p.adulto || 0) > this.j.dia ? 'jovem' : 'adulto'; }
  dar(p, ids) { this.inclinar(p); for (const id of ids) { p.fez.add(id); p.ouviu.add(id); } this.contar(p); }
  contar(p) { p.sabe = {}; for (const id of p.fez) if (p.ouviu.has(id)) { const s = LICOES[id].s; p.sabe[s] = (p.sabe[s] || 0) + 1 / 6; } }
  mudou() { this.vivas.clear(); const q = this.q = {}; for (const id of TODAS) q[id] = { n: 0, novos: 0, o: 0 }; for (const p of this.todos) for (const id of p.ouviu || []) if (p.fez.has(id)) { this.vivas.add(id); q[id].n++; if (!p.velho) q[id].novos++; } else q[id].o++; for (const id in this.perdidos) if (this.vivas.has(id)) delete this.perdidos[id]; }
  tem(id) { return this.vivas.has(id); } // alguém da aldeia sabe por inteiro
  conhece(tipo) { const l = DA_PLANTA[tipo]; return !l || this.vivas.has(l); } // e por isso a aldeia acha a planta no mapa
  sabem(id) { return this.todos.filter(p => sabeLicao(p, id)); }
  ouviram(id) { return this.todos.filter(p => p.ouviu?.has(id) && !p.fez.has(id)); }
  quantas(p, s) { return Math.round(this.nivel(p, s) * 6); }
  // para a folha: viva, risco (só quem envelheceu sabe), meia (só se ouviu contar), cai (perdida), nada (nunca se soube)
  estado(id) { const q = this.q[id]; return q.n ? q.novos ? 'viva' : 'risco' : q.o ? 'meia' : this.perdidos[id] ? 'cai' : 'nada'; }
  get todos() { return [...this.j.gente, ...this.j.caca].filter(p => p.est !== 'levado'); }
  nivel(p, s) { return p.sabe?.[s] || 0; }
  maior(s) { return Math.max(0, ...this.todos.map(p => this.nivel(p, s))); }
  quem(s) { return this.todos.filter(p => this.nivel(p, s) > 0).sort((a, b) => this.nivel(b, s) - this.nivel(a, s)); }
  risco(s) { return doRamo(s).filter(id => this.estado(id) === 'risco').length >= 3; }
  sohDele(p) { return TODAS.filter(id => sabeLicao(p, id) && !this.todos.some(q => q !== p && sabeLicao(q, id))); }
  // Xeramõi ou Xejaryi: chama a roda, avisa e pede licença à mata. Sem magia nem ataque. A morte dessa pessoa não é regra nem cena; se faltar (levada pelo bando), a aldeia fica sem os avisos
  escolherSabio() { if (this.sabio) return; const n = p => p.fez?.size || 0, p = this.j.gente.filter(p => p.velho && p.est !== 'levado').sort((a, b) => n(b) - n(a) || a.id - b.id)[0]; if (p) { this.sabio = p; p.morre = Infinity; this.j.avisar('sabio', { p }); } }
  // vocação: uma inclinação de cada pessoa. É invenção do jogo, e se descobre vendo o que ela faz
  inclinar(p) { p.fez ||= new Set(); p.ouviu ||= new Set(); p.sabe ||= {}; p.voc ||= RAMOS[Math.floor(sorte2(p.id, 17) * RAMOS.length) % RAMOS.length]; p.vocV ??= 0; }
  vocacao(p) { return p.vocV >= 1 ? p.voc : null; }
  observar(dt) { for (const p of this.todos) { if (!p.voc || !p.fez) this.inclinar(p); if (p.vocV >= 1) continue; const x = this.par(p), faz = LUTA.includes(p.voc) ? p.cacador || p.job === 'mata' || p.job === 'madeira' || p.job === 'taquara' : p.job === ONDE[p.voc], h = sorte2(p.id, 5); p.vocV += dt / (x?.s === p.voc ? 110 : p.crianca ? (420 + h * 400) * (madura(this.j, 'pitanga') ? .65 : 1) : faz ? 220 + h * 380 : 1100 + h * 1200); if (p.vocV >= 1) this.j.avisar('vocacao', { p }); } }
  // ---------- quem anda com quem ----------
  par(p) { return this.pares.find(x => x.a === p); }
  alunos(m) { return this.pares.filter(x => x.m === m); }
  leva(p) { return p === this.sabio ? 3 : 2; } // quantas pessoas cabem com cada uma
  falta(m, a, s) { return doRamo(s).filter(id => sabeLicao(m, id) && !a.fez?.has(id)); }
  // em que ramo os dois andam juntos: o pedido, a vocação, o trabalho de quem sabe, e o que está por um fio
  ramo(m, a, quer) {
    const ja = this.alunos(m).find(x => x.a !== a)?.s, l = RAMOS.filter(s => (!ja || s === ja) && (!(m.cacador || a.cacador) || LUTA.includes(s)) && this.falta(m, a, s).length); if (l.includes(quer)) return quer;
    const v = s => (this.vocacao(a) === s ? 4 : 0) + (m.job === ONDE[s] ? 3 : 0) + (LUTA.includes(s) && this.nivel(a, s) < META && this.luta(a) ? 2 : 0) + this.falta(m, a, s).filter(id => this.estado(id) === 'risco').length * .5; return l.sort((p, q) => v(q) - v(p))[0] || null;
  }
  podeAndar(a, m, s) {
    if (a === m) return 'É a mesma pessoa'; if (a.crianca) return `${a.nome} ainda é criança. Escuta na roda, e isso já é metade`; if (a.velho) return 'Quem já envelheceu agora ensina'; if (m.crianca) return `${m.nome} ainda é criança`; for (const p of [a, m]) if (p.posto) return `${p.nome} está no jirau`;
    if (!TODAS.some(id => sabeLicao(m, id) && !a.fez?.has(id))) return `${m.nome} não tem o que mostrar a ${a.nome}`; const l = this.alunos(m).filter(x => x.a !== a); if (l.length >= this.leva(m)) return `${m.nome} já leva ${this.leva(m) === 3 ? 'três' : 'duas'} pessoas`; const r = this.ramo(m, a, s); if (!r || s && r !== s && l.length) return a.cacador || m.cacador ? 'O grupo de caça só ensina e aprende o que é da mata' : `${m.nome} agora ensina ${SABERES[l[0]?.s]?.n.toLowerCase() || 'outra coisa'}`; return null;
  }
  // com quem esta pessoa pode andar, do que mais vale para o que menos vale
  mestres(a, s) { const v = m => { const r = this.ramo(m, a, s); return (this.vocacao(a) === r ? 3 : 0) + (m.velho ? 2 : 0) + this.falta(m, a, r).filter(id => this.estado(id) === 'risco').length * .5 + (m.velho && m.morre < 99 ? 2 / Math.max(1, m.morre - this.j.dia + 1) : 0); }; return this.todos.filter(m => m !== a && !this.podeAndar(a, m, s) && (!s || this.ramo(m, a, s) === s)).sort((p, q) => v(q) - v(p) || p.id - q.id); }
  andarCom(a, m, s) {
    const mot = this.podeAndar(a, m, s); if (mot) return mot; const r = this.ramo(m, a, s); if (this.par(a)) this.parar(a); this.trocar(a, r); if (!m.velho && !m.cacador) this.trocar(m, r); this.pares.push({ s: r, a, m, id: null, t: 0 }); return null;
  }
  // tentar sozinho pelo que se ouviu, quando ninguém mais sabe fazer
  podeTentar(a, id) { if (a.crianca || a.velho || a.posto) return `${a.nome} não pode tentar agora`; if (this.tem(id)) return 'Alguém ainda sabe. Melhor andar junto'; if (!a.ouviu?.has(id)) return `${a.nome} nunca ouviu contar`; if (a.fez.has(id)) return `${a.nome} já fez`; if (a.cacador && !LUTA.includes(LICOES[id].s)) return `${a.nome} está no grupo de caça`; return null; }
  tentar(a, id) { const mot = this.podeTentar(a, id); if (mot) return mot; if (this.par(a)) this.parar(a); const s = LICOES[id].s; this.trocar(a, s); this.pares.push({ s, a, m: null, id, t: 0 }); return null; }
  trocar(p, s) { if (p.cacador || p.velho) return; const k = ONDE[s]; if (p.job === k) return; p.era ??= p.job; this.j.porEm(p, k, true); }
  voltar(p) { const k = p.era; p.era = undefined; if (!k || p.velho || p.cacador || p.posto || !this.j.gente.includes(p) || p.job === k) return; this.j.porEm(p, k, true); }
  solta(x) { this.pares = this.pares.filter(y => y !== x); x.a.aula = false; this.voltar(x.a); if (x.m && !this.alunos(x.m).length) this.voltar(x.m); }
  parar(p) { const x = this.par(p); if (x) this.solta(x); }
  soltar(p) { for (const x of this.pares.filter(x => x.a === p || x.m === p)) this.solta(x); } // saiu da aldeia, ou mudou de vida
  mudouTrabalho(p) { p.era = undefined; for (const x of this.pares.filter(x => (x.a === p || x.m === p) && !p.cacador && !p.velho && p.job !== ONDE[x.s])) this.solta(x); } // quem joga mandou para outro serviço
  // ---------- de dia: fazer ----------
  serve(id) { const c = this.j.clima, q = LICOES[id].quando; return !q || (q === 'chuva' ? c.chove || c.molhado > 0 : q === 'claro' ? !c.chove && !c.alagado : q === 'trilha' ? this.j.tr.l.length > 0 : q === 'fosso' ? this.j.obras.some(o => o.tipo === 'arm' && o.pronta) : q === c.ara); }
  escolher(x) { const l = this.falta(x.m, x.a, x.s), k = x.a.faz?.q && DA_PLANTA[x.a.faz.q.tipo], n = id => this.q[id].n, v = id => (id === k ? 8 : 0) + (LICOES[id].quando ? 4 : 0) + (x.a.ouviu.has(id) ? 2 : 0) - n(id) * .3; return l.filter(id => this.serve(id)).sort((p, q) => v(q) - v(p) || p.localeCompare(q))[0] || null; }
  get parado() { const j = this.j; return this.roda > 0 || j.v.festa > 0 || j.v.timbo > 0 || !!j.tr.refugio || !!j.tr.b?.ouvido; }
  estudar(dt) {
    if (this.parado) return; for (const x of [...this.pares]) {
      const { a, m } = x; if (a.est !== 'ok' || m && m.est !== 'ok') continue; if (!a.cacador && a.job !== ONDE[x.s]) this.j.porEm(a, ONDE[x.s], true); if (m && !m.velho && !m.cacador && m.job !== ONDE[x.s]) this.j.porEm(m, ONDE[x.s], true);
      if (m) { if (!this.falta(m, a, x.s).length) { const r = this.alunos(m).length < 2 && this.ramo(m, a); if (r) { x.s = r; x.id = null; x.t = 0; this.trocar(a, r); if (!m.velho && !m.cacador) this.trocar(m, r); } else { this.solta(x); this.j.avisar('fimAula', { p: a, m }); } continue; } if (!x.id || !this.serve(x.id) || a.fez.has(x.id)) { const id = this.escolher(x); if (id !== x.id) { x.id = id; if (!id) continue; } } if (!x.id || dist(a, m) > NUM.perto) continue; } else if (!a.faz && !a.aula && !a.cacador) continue;
      if (a.dentro || a.medo || a.corre > 0) continue; x.t += dt * (a.voc === x.s ? 1.5 : .95) * (m?.voc === x.s ? 1.1 : 1) * (this.j.v.cacada && (a.cacador || a.job === 'mata') ? NUM.caca : a.aula ? NUM.beira : 1); if (x.t >= this.precisa(x)) { x.t = 0; const id = x.id; x.id = null; this.fazer(a, id, m); if (!m) this.solta(x); }
    }
  }
  precisa(x) { return !x.m ? NUM.tenta : x.a.ouviu?.has(x.id) ? NUM.jaOuviu : NUM.faz; }
  andou(x) { return Math.min(1, x.t / this.precisa(x)); }
  fazer(a, id, m) { const antes = this.nivel(a, LICOES[id].s); a.fez.add(id); if (!this.hoje.some(h => h.id === id)) this.hoje.push({ id, p: m || a }); this.j.avisar('fez', { p: a, m, id, ja: a.ouviu.has(id) }); this.completou(a, id, antes, m); }
  // o que se vive também ensina, e vira história na mesma noite
  viver(id, p) { if (!p || this.tem(id) || p.fez?.has(id)) return; this.inclinar(p); p.fez.add(id); this.hoje.push({ id, p }); this.j.avisar('viveu', { p, id }); }
  completou(p, id, antes, m) {
    if (!sabeLicao(p, id)) return; const s = LICOES[id].s, nova = !this.tem(id); this.contar(p); this.mudou(); const v = this.nivel(p, s); if (m) { const l = p.ensinado ||= []; l.push(m.nome); (m.ensinou ||= []).push([s, p.nome]); } if (nova) this.j.avisar('voltou', { p, id });
    if (antes < META && v >= META) { this.j.conta.saber++; this.j.avisar('metade', { p, s }); } else if (antes < CHEIO && v >= CHEIO) this.j.avisar('aprendeu', { p, s }); this.virar(p);
  }
  // ---------- onde cada um fica ----------
  // quem envelheceu acompanha quem aprende, sem pressa. Devolve verdadeiro se cuidou da pessoa
  guiar(m, dt, vel) {
    if (this.parado) return false; const x = this.alunos(m).find(x => x.a.est === 'ok'); if (!x) return false; const a = x.a; m.dentro = false; m.usa = null; if (a.cacador) { if (dist(a, VILA) > 46) return false; } else if (ONDE[x.s] === 'mata' || a.aula) return this.canto(m, x, dt, vel, 1.7);
    if (a.leva || dist(a, VILA) > 78) { m.anda = 0; m.pose = 'para'; return dist(m, VILA) > 9; } const g = m.id * 1.7, X = a.x + Math.cos(g) * 1.8, Z = a.z + Math.abs(Math.sin(g)) * 1.4 + .4; if (dist(m, a) > (m.anda ? 2.4 : 4.4)) { this.j.andar(m, Math.min(X, rioX(Z) - rioMeia(Z) - 1.4), Z, dt, vel * .86); return true; } m.anda = 0; m.rumo = Math.atan2(a.x - m.x, a.z - m.z); m.pose = 'mostra'; return true;
  }
  // o lugar de praticar quando não há serviço: a beira do rio, a roça, a borda da mata ou perto do fogo
  lugarDe(x) {
    const j = this.j, k = j.dia * 7 + x.s; if (x.lugar?.k === k) return x.lugar; const s = x.s; let q; if (s === 'agua') { const z = 30; q = { x: rioX(z) - rioMeia(z) - (j.clima.alagado ? 6 : 1.7), z, ox: rioX(z), oz: z }; } else if (s === 'terra') q = { x: ROCA.x + 8.4, z: ROCA.z + 1, ox: ROCA.x, oz: ROCA.z }; else if (s === 'trancado') q = { x: VILA.x + 5.4, z: VILA.z + 2.6, ox: VILA.x, oz: VILA.z };
    else { const l = j.m.arvores.filter(a => a.viva && a.dentro && !a.marca).sort((a, b) => dist(a, VILA) - dist(b, VILA)), a = l[(j.dia * 3 + RAMOS.indexOf(s) * 5) % Math.min(14, l.length)], d = dist(a, VILA) || 1; q = { x: a.x + (VILA.x - a.x) / d * 3, z: a.z + (VILA.z - a.z) / d * 3, ox: a.x, oz: a.z }; } return x.lugar = { k, ...q };
  }
  canto(p, x, dt, vel, lado) {
    const j = this.j, q = this.lugarDe(x), g = Math.atan2(q.ox - q.x, q.oz - q.z), n = p === x.m ? 0 : this.alunos(x.m).indexOf(x), X = q.x + Math.cos(g) * lado * (n ? -1 : 1), Z = q.z - Math.sin(g) * lado * (n ? -1 : 1); p.dentro = false; p.usa = null; if (!j.andar(p, X, Z, dt, vel * .9)) { if (p === x.a) p.aula = true; return true; } p.anda = 0; if (p === x.m && p.velho) { p.rumo = Math.atan2(x.a.x - p.x, x.a.z - p.z); p.pose = 'mostra'; return true; }
    p.aula = true; p.rumo = g; p.pose = { rastro: 'colhe', certeira: 'arco', tocaia: 'espreita', agua: 'pesca', terra: 'roca', trancado: 'obra', ervas: 'colhe' }[x.s]; if (x.s === 'certeira' && !(j.t - (p.tiro ?? -9) < 3.4)) p.tiro = j.t; return true;
  }
  meu(p) { return this.par(p) || this.alunos(p)[0]; }
  // sem serviço, quem está aprendendo pratica em vez de passear
  praticar(p, dt, vel) { const x = !this.parado && this.meu(p); if (!x || p.velho || p.job !== ONDE[x.s]) return false; return this.canto(p, x, dt, vel, p === x.a ? 0 : 1.7); }
  naMata(p, dt, vel) { // atrás do grupo de caça, ou na borda da mata
    const x = this.meu(p); if (!x) { this.voltar(p); if (p.job === 'mata') this.j.porEm(p, 'obra', true); return; } p.aula = false; if (this.parado) return this.j.passear(p, dt, vel); if (!x.m?.cacador || x.a !== p) return this.canto(p, x, dt, vel, p === x.a ? 0 : 1.7);
    const m = x.m, C = this.j.cg, n = this.alunos(m).indexOf(x), b = this.j.v.cacada?.b, g = b ? Math.atan2(m.x - b.x, m.z - b.z) : Math.atan2(VILA.x - C.x, VILA.z - C.z), X = m.x + Math.sin(g) * 2.6 + Math.cos(g) * (n ? -1.6 : 1.6), Z = m.z + Math.cos(g) * 2.6 - Math.sin(g) * (n ? -1.6 : 1.6); p.dentro = false; if (Math.hypot(p.x - X, p.z - Z) > (p.anda ? .6 : 2.2)) { this.j.andar(p, X, Z, dt, C.manso ? 1.9 : 4.7); return; } p.anda = 0; p.rumo = m.rumo; p.pose = b ? 'espreita' : 'para';
  }
  // ---------- de noite: ouvir ----------
  podeChamar() { if (this.roda > 0) return 'A roda já começou'; if (!this.sabio) return 'Sem quem chame, a roda é só no fim da tarde'; if (this.chamou === this.j.dia) return 'Já chamou hoje. No fim da tarde tem outra'; if (this.j.v.festa > 0) return 'Hoje é dia de festa'; if (this.j.tr.b?.ouvido) return 'Com o bando por perto, não'; return null; }
  chamar() { const m = this.podeChamar(); if (m) return m; this.chamou = this.j.dia; this.comecar(); return null; }
  pedir(id) { if (!this.tem(id)) return 'Ninguém sabe contar isso por inteiro'; this.pedido = this.pedido === id ? null : id; return null; }
  conta(id) { const l = this.sabem(id).concat(this.todos.filter(p => p.fez?.has(id) && !sabeLicao(p, id))); return l.find(p => p.velho && p.est === 'ok') || l.find(p => p.est === 'ok') || null; }
  comecar() {
    const j = this.j, fila = this.hoje.map(h => ({ id: h.id, p: h.fora ? this.sabio : this.todos.includes(h.p) ? h.p : this.conta(h.id) })); this.hoje = []; const poe = id => { if (!fila.some(f => f.id === id)) fila.push({ id, p: this.conta(id) }); }; if (this.pedido) poe(this.pedido); this.pedido = null;
    const soVelho = l => l.every(p => p.velho) ? 0 : 1, morre = l => Math.min(99, ...l.map(p => p.velho ? p.morre : 99)), quem = this.todos; for (const { id } of TODAS.filter(id => this.tem(id) && quem.some(p => !p.ouviu?.has(id))).map(id => { const l = this.sabem(id); return { id, a: soVelho(l), b: l.length + quem.filter(p => p.ouviu?.has(id)).length * .2, c: morre(l) }; }).sort((x, y) => x.a - y.a || x.b - y.b || x.c - y.c || x.id.localeCompare(y.id))) { if (fila.length >= NUM.some) break; poe(id); }
    this.fila = fila.filter(f => f.p && f.p.est === 'ok').slice(0, NUM.contos); if (!this.fila.length) return; const C = j.c; this.mate = C.mate >= 1; if (this.mate) C.mate--;
    this.sentam = [...new Set([...this.fila.map(f => f.p), ...this.pares.flatMap(x => [x.m, x.a]), ...j.gente.filter(p => p.velho || p.crianca && !(p.colo > j.dia) || p.job === 'obra' && !p.faz)])].filter(p => p && p.est === 'ok' && !p.posto).slice(0, 18); for (const p of this.sentam) if (j.gente.includes(p)) j.largar(p); this.roda = this.fila.length; this.espera = 0; this.t = 0; this.disse = false; j.avisar('roda', { n: this.fila.length, mate: this.mate });
  }
  acabar(era = this.roda > 0) { this.roda = 0; this.fila = []; this.sentam = []; for (const p of this.todos) p.sentado = false; if (era) this.j.avisar('fimRoda'); }
  naRoda(p) { return this.roda > 0 && this.sentam.includes(p) && p.est === 'ok' && !p.leva && !(p.cacador && (this.j.v.cacada || this.j.tr.b)) && !(p.posto && this.j.tr.b); }
  lugar(p) { const l = this.sentam, i = l.indexOf(p), dentro = Math.min(9, l.length), fora = i >= dentro, n = fora ? l.length - dentro : Math.max(dentro, 6), a = (fora ? i - dentro + .5 : i) / n * 6.283 + .5, r = fora ? 4.7 : 3.1; return { x: VILA.x + Math.cos(a) * r, z: VILA.z + Math.sin(a) * r }; }
  sentar(p, dt) { const l = this.lugar(p); p.dentro = p.noAlto = p.aula = false; if (Math.hypot(p.x - l.x, p.z - l.z) > .45) { p.sentado = false; p.pose = null; this.j.andar(p, l.x, l.z, dt, p.velho ? 2.4 : 3.8); } else { p.anda = 0; p.sentado = true; p.pose = this.fila[0]?.p === p ? 'conta' : 'senta'; p.rumo = Math.atan2(VILA.x - p.x, VILA.z - p.z); } }
  passo(dt) {
    if ((this.olha += dt) > 1) { this.observar(this.olha); this.estudar(this.olha); this.mudou(); this.olha = 0; }
    const j = this.j, h = j.hora; if (this.roda <= 0 && h > .7 && h < .72 && this.tarde !== j.dia && j.v.festa <= 0 && !j.tr.b?.ouvido && !j.tr.refugio) { this.tarde = j.dia; this.comecar(); }
    if (this.roda <= 0) return; this.espera += dt; const f = this.fila[0]; if (!f || j.v.festa > 0 || j.tr.b?.ouvido || this.espera > 150) return this.acabar(true);
    if (!f.p.sentado && this.espera < 40 || !this.sentam.some(p => p !== f.p && p.sentado)) return; if (!this.disse) { this.disse = true; j.avisar('conta', { p: f.p, id: f.id, s: LICOES[f.id].s, t: LICOES[f.id].fala }); }
    if ((this.t += dt * (this.mate ? 1.35 : 1)) < NUM.conto) return; this.t = 0; this.disse = false; this.fila.shift(); this.roda = this.fila.length; const l = this.sentam.filter(p => p.sentado && this.naRoda2(p)); let n = 0; for (const p of l) if (!p.ouviu.has(f.id)) { const antes = this.nivel(p, LICOES[f.id].s); p.ouviu.add(f.id); n++; this.completou(p, f.id, antes, this.par(p)?.m); } this.mudou(); j.avisar('ouviram', { id: f.id, n, p: f.p }); if (!this.roda) this.acabar(true);
  }
  naRoda2(p) { return p.est === 'ok' && this.todos.includes(p); }
  luta(p) { return LUTA.filter(s => this.nivel(p, s) >= META).length; }
  virar(p) { if (!p.guerreiro && !p.velho && !p.crianca && this.luta(p) === 3) { p.guerreiro = true; this.j.conta.guerreiro++; this.j.avisar('guerreiro', { p }); } }
  get guerreiros() { return this.todos.filter(p => p.guerreiro); }
  // ---------- o tempo de cada um ----------
  amanhecer() {
    const j = this.j; for (const p of j.gente) if (p.crianca && j.dia >= p.cresce) { p.crianca = false; p.adulto = j.dia + 4; p.job = 'obra'; j.repartir(); j.avisar('cresceu', { p, n: p.ouviu?.size || 0 }); } for (const p of this.todos) if (p.adulto === j.dia) { p.adulto = 0; if (!p.velho) j.avisar('adulto', { p }); } for (const p of [...j.gente]) if (p.velho && p.est !== 'levado') { if (j.dia >= p.morre + 1) this.morrer(p); else if (j.dia === p.morre) j.avisar('cansado', { p, so: this.sohDele(p) }); }
    if (j.dia >= 6 && j.dia % 3 === 0 && j.gente.filter(p => p.velho && p !== this.sabio).length < 3) { const l = j.gente.filter(p => this.fase(p) === 'adulto' && p.est === 'ok' && !p.posto && !p.guerreiro), sabe = p => p.fez?.size >= 5 ? 0 : 1, p = l.filter(p => !sabe(p) || !this.sabio).sort((a, b) => sabe(a) - sabe(b) || a.id - b.id)[0]; if (p) { this.parar(p); p.era = undefined; j.mudar(p, 'velho'); p.velho = true; p.morre = j.dia + 5; j.repartir(); j.avisar('envelheceu', { p }); } }
    this.mudou(); if (j.dia >= NUM.parente && (j.dia - NUM.parente) % 5 === 0 && !j.tr.b) this.parente();
    this.escolherSabio(); if (this.sabio) { const T = j.tr, s = RAMOS.find(s => this.risco(s) && !this.pares.some(x => x.s === s)); if (!T.b && T.falta < 330) j.avisar('conselho', { p: this.sabio, que: 'sonho' }); else if (s && j.dia % 2 === 0) j.avisar('conselho', { p: this.sabio, que: 'risco', s }); else if (j.v.talhoes.some(t => t.fase === 'vazio' && t.solo > .7)) j.avisar('conselho', { p: this.sabio, que: 'plantar' }); }
  }
  // um parente de outra aldeia dorme aqui e conta o que aqui ninguém sabe mais
  parente() { const l = TODAS.filter(id => !this.tem(id) && !LICOES[id].quando.match(/trilha|fosso/) && !this.ouviram(id).length), id = l.find(id => id === 'tocaia4') || l.sort((a, b) => (this.perdidos[b] ? 1 : 0) - (this.perdidos[a] ? 1 : 0) || a.localeCompare(b))[0]; if (!id || !this.sabio) return; this.hoje.push({ id, fora: true }); this.j.avisar('parente', { id }); }
  // quem chega para morar traz o que sabe
  trazer(l) { l.forEach((p, i) => { this.inclinar(p); if (i) return; const f = TODAS.filter(id => !this.tem(id)), id = f.find(id => this.perdidos[id]) || f[Math.floor(sorte2(p.id, 61) * f.length)]; if (id) { this.dar(p, [id]); this.j.avisar('trouxe', { p, id }); } else this.dar(p, doRamo(p.voc).slice(0, 2)); }); this.mudou(); }
  perder(p) { // o que só esta pessoa sabia: fica na história, se alguém ouviu, ou some
    if (this.sabio === p) this.sabio = null; const j = this.j, so = this.sohDele(p); this.soltar(p); this.sentam = this.sentam.filter(q => q !== p); this.fila = this.fila.filter(f => f.p !== p); for (const l of [j.gente, j.caca]) { const i = l.indexOf(p); if (i >= 0) l.splice(i, 1); } for (const id of so) this.perdidos[id] = p.nome; this.mudou(); return so.map(id => ({ id, s: LICOES[id].s, meia: this.ouviram(id).length > 0 }));
  }
  sair(p) { return this.perder(p); }
  morrer(p) { const j = this.j, perdas = this.perder(p); this.memoria.push({ nome: p.nome, lar: p.lar, sabia: { ...p.sabe }, ensinou: p.ensinou || [], dia: j.dia }); j.avisar('morreu', { p, perdas }); const n = j.nascer(VILA.x + 5, VILA.z + 3, p.lar, j.dia + 2); this.inclinar(n); j.repartir(); j.avisar('crianca', { p: n }); }
}
// quanto um saber ajuda: três lições ajudam pela metade, cinco ajudam por inteiro
export const ajuda = (p, s) => ((p.sabe?.[s] || 0) >= CHEIO ? 1 : (p.sabe?.[s] || 0) >= META - 1e-9 ? .5 : 0) + (p.voc === s ? .25 : 0);
