// a pintura de quem está no grupo: de perto, de longe, de costas e nas duas visões. Uso: node ver.mjs pasta testes/pintura.mjs bonita
export default async ({ p, foto, J }) => {
  let erros = 0; p.on('pageerror', e => { erros++; console.log('ERRO', e.message); }); p.on('console', m => { if (m.type() === 'error') { erros++; console.log('CONSOLE', m.text().slice(0, 700)); } }); await p.click('#capa .ir'); await p.waitForTimeout(1200);
  await J(() => { const j = aldeia.jogo; j.tr.falta = 1e9; j.hora = .3; j.formar(0, 32); j.caca.forEach((c, i) => { c.x = c.ax; c.z = c.az; c.rumo = .3; }); });
  await J(() => aldeia.ir(0, 32, 15)); await p.waitForTimeout(2200); await foto('p1-perto'); await J(() => aldeia.ir(0, 30, 46)); await p.waitForTimeout(1800); await foto('p2-longe'); await p.keyboard.down('c'); await p.waitForTimeout(1500); await foto('p3-mata'); await p.keyboard.up('c');
  await J(() => { const q = [...aldeia.jogo.caca][0]; q.x = q.ax = 0; aldeia.jogo.hora = .95; }); await p.waitForTimeout(1500); await foto('p4-noite');
  console.log(erros ? erros + ' falhas' : 'tudo certo'); process.exitCode = erros ? 1 : 0;
};
