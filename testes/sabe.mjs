// ajudas para os testes: juntar aprendiz e quem sabe, dar e tirar lições
import { LICOES, doRamo } from '../js/saberes.js';
export const junta = (j, p, s) => { const m = j.s.mestres(p, s)[0]; return m ? j.s.andarCom(p, m, s) : 'ninguém para mostrar ' + s; };
export const da = (j, p, s, n = 6) => { j.s.dar(p, doRamo(s).slice(0, n)); j.s.mudou(); }, limpa = (j, p) => { p.fez = new Set(); p.ouviu = new Set(); p.sabe = {}; j.s.mudou(); };
export const tira = (j, id) => { for (const p of j.s.todos) { p.fez?.delete(id); p.ouviu?.delete(id); j.s.contar(p); } j.s.mudou(); return LICOES[id]; };
