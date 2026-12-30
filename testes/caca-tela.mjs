// o bicho abatido, o bicho carregado, o filhote e os bichos na visão da mata. Uso: node ver.mjs fotos/caca testes/caca-tela.mjs bonita
export default async ({ p, foto, J }) => {
  await p.click('.ir'); await p.waitForTimeout(2400); await J(() => { const j = aldeia.jogo; j.rec.comida = 900; const l = ['veado', 'capivara', 'anta', 'queixada', 'paca'].map(t => j.v.bichos.find(b => b.tipo === t)); l.forEach((b, i) => { b.x = -19 + i * 2.6; b.z = 29; b.rumo = 1.2; b.est = i === 1 ? 'cai' : 'pasta'; b.t = i === 1 ? 1 : 99; b.anda = 0; b.k = i === 3 ? .45 : 1; }); j.caca.slice(0, 2).forEach((c, i) => { c.x = -17 + i * 4; c.z = 33; c.rumo = 1.2; c.leva = l[[0, 4][i]]; }); aldeia.ir(-14, 30.5, 11); });
  await p.keyboard.press('Space'); await p.waitForTimeout(1500); await foto('c1-carrega'); await p.keyboard.press('Space'); await p.click('#tempo [data-a=mata]'); await p.waitForTimeout(900); await foto('c2-mata');
};
