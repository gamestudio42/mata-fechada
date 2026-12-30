// colher na mata pela tela, até a comida chegar e o lugar cansar
export default async ({ p, foto, J }) => {
  const ok = (n, v) => console.log(v ? 'PASSA' : 'FALHA', n, v); await p.click('.ir'); await p.waitForTimeout(500); await p.keyboard.press('6'); await p.waitForTimeout(1500);
  const alvo = await J(() => { const q = aldeia.jogo.c.pontos.find(q => q.tipo === 'erva'); aldeia.ir(q.x, q.z, 40); return { id: q.id, x: q.x, z: q.z }; }); await p.waitForTimeout(1500);
  const t = await J(a => aldeia.naTela(a.x, aldeia.altura(a.x, a.z) + .5, a.z), alvo), [x, y] = Array.isArray(t) ? t : [t.x, t.y]; await p.mouse.click(x, y); await p.waitForTimeout(300); ok('escolheu a erva', await J(a => aldeia.jogo.c.alvo?.id === a.id, alvo));
  await J(() => { aldeia.vel = 3; }); let pose = false; for (let i = 0; i < 60; i++) { await p.waitForTimeout(400); if (!pose && await J(a => aldeia.jogo.gente.some(g => g.faz?.q?.id === a.id && g.pose === 'licenca'), alvo)) { pose = true; await foto('licenca'); } if (await J(() => aldeia.jogo.c.mate > 0)) break; }
  ok('pediu licença', pose); ok('trouxe mate', await J(() => aldeia.jogo.c.mate)); ok('lugar descansando', await J(a => aldeia.jogo.c.pontos.find(q => q.id === a.id).n < .9, alvo));
  ok('avisa lugar cansado', await J(() => { const q = aldeia.jogo.c.pontos[0]; q.n = .1; return aldeia.jogo.c.ir(q) === 'cansado' && aldeia.jogo.c.ir(q) === 'indo'; })); await foto('fim');
};
