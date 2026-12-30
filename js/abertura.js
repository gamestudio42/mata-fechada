// A abertura: a mata fechada, a vinheta do estúdio, a mata que se abre sobre a aldeia e o título que cresce.
import { Cortina, Titulo, simbolo } from './marca.js';
import { Vinheta, sonoplastia, DURA } from './vinheta.js';
const $ = s => document.querySelector(s), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, suave = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
export class Abertura {
  // fases: espera (a placa ainda prepara a aldeia), porta (à espera do clique), vinheta, abrindo, titulo, saindo, fora
  constructor(som, { direto, pronto }) {
    this.som = som; this.pronta = !pronto; pronto?.then(() => { this.pronta = true; if (this.fase === 'espera') this.abrir(); }); this.direto = direto || quieto; this.e = $('#mata'); this.c = this.e.getContext('2d'); this.cor = new Cortina(); this.fase = 'fora'; this.t = 0; this.pq = -1; const i = document.createElement('link'); i.rel = 'icon'; i.href = simbolo(64).toDataURL(); document.head.append(i);
    $('#porta .simbolo').append(simbolo(420)); $('#entrar').onclick = () => this.vinheta(); this.e.onclick = () => { if (this.fase === 'vinheta') this.abrir(); }; addEventListener('keydown', e => { if (this.fase === 'vinheta' && ['Escape', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); this.abrir(); } }, true); addEventListener('resize', () => { this.pq = -1; if (this.tit && this.fase !== 'fora') this.titulo(9); });
  }
  get tampa() { return this.fase === 'espera' || this.fase === 'porta' || this.fase === 'vinheta'; } // nada da aldeia aparece: não precisa desenhar o 3D
  comecar() { let viu = this.direto; try { viu ||= localStorage.getItem('mata-abertura') === '1'; } catch { } if (viu) this.abrir(); else this.ir('porta'); }
  ir(f) { this.fase = f; this.t = 0; this.pq = -1; document.body.dataset.fase = f; this.e.hidden = f === 'fora'; if (f === 'porta') $('#entrar').focus({ preventScroll: true }); }
  async vinheta() { try { localStorage.setItem('mata-abertura', '1'); } catch { } if (this.fase === 'vinheta' || this.indo) return; this.indo = true; this.v ||= new Vinheta(); await Promise.all([Promise.race([this.som.ligar().catch(() => { }), new Promise(r => setTimeout(r, 2500))]), document.fonts?.load('800 92px Alegreya')]); this.indo = false; this.ir('vinheta'); this.calar = sonoplastia(this.som); }
  abrir() { if (this.t < DURA - .1) this.calar?.(); this.calar = null; if (!this.pronta) return this.ir('espera'); this.ir('abrindo'); this.titulo(this.direto ? 9 : 0); if (this.direto) this.ir('titulo'); }
  titulo(t) { const L = Math.min(660, innerWidth * .9, innerHeight * .92) * Math.min(2, devicePixelRatio || 1) | 0; this.tit = new Titulo(L); this.tit.crescer(t); const h = $('#titulo'); h.querySelector('canvas')?.remove(); h.append(this.tit.e); }
  sair() { this.ir('saindo'); if (this.direto) this.ir('fora'); }
  quadro(dt) {
    if (this.fase === 'fora' || this.fase === 'espera') return; this.t += Math.min(dt, .1); const { fase: f, t, e, c } = this, D = Math.min(1.5, devicePixelRatio || 1) * (innerWidth > 2000 ? .75 : 1), W = Math.round(innerWidth * D), H = Math.round(innerHeight * D), novo = e.width !== W || e.height !== H; if (novo) { e.width = W; e.height = H; this.pq = -1; }
    const q = Math.floor(t * (f === 'abrindo' || f === 'saindo' ? 24 : 12)); if (q === this.pq || (f === 'titulo' && this.pq >= 0)) return; this.pq = q; const s = q / (f === 'abrindo' || f === 'saindo' ? 24 : 12);
    if (f === 'vinheta') { this.v.desenhar(c, W, H, Math.min(s, DURA)); const k = s - (DURA - .75); if (k > 0) this.cor.desenhar(c, W, H, suave(k / .7) * 2 - 1); if (s >= DURA) this.abrir(); return; }
    c.clearRect(0, 0, W, H); if (f === 'porta') this.cor.desenhar(c, W, H, 1);
    if (f === 'abrindo') { this.cor.desenhar(c, W, H, 1 - suave((s - .15) / 1.5)); this.tit.crescer((s - .7) * 1.35); if (s > .7 + this.tit.fim / 1.35 + .1) this.ir('titulo'); } if (f === 'titulo') this.cor.desenhar(c, W, H, 0); if (f === 'saindo') { this.cor.desenhar(c, W, H, -suave(s / .8)); if (s > .8) this.ir('fora'); }
  }
}
