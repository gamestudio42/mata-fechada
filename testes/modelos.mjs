// bichos, casa e fogueira de perto, para conferir desenho e movimento. Uso: node ver.mjs fotos/modelos testes/modelos.mjs bonita
export default async ({ p, foto, J }) => {
  await p.click('.ir'); await p.waitForTimeout(2400); await J(() => { aldeia.jogo.rec.comida = 900; });
  const tipos = await J(() => [...new Set(aldeia.jogo.v.bichos.map(b => b.tipo))]); console.log(tipos.join());
  for (const t of tipos) { await J(t => { const l = aldeia.jogo.v.bichos.filter(b => b.tipo === t); l.forEach((b, i) => { b.x = -17 + (i % 3) * 2.6; b.z = 29 + (i / 3 | 0) * 2.6; b.rumo = 1.2 + i * 1.3; b.est = 'pasta'; b.t = 99; b.anda = [0, 1.1, 5][i % 3]; }); aldeia.ir(-14.4, 30.3, 9); }, t); await p.keyboard.press('Space'); await p.waitForTimeout(1500); await foto('m-' + t); await p.keyboard.press('Space'); await J(t => { for (const b of aldeia.jogo.v.bichos) if (b.tipo === t) { b.x = 60; b.z = -50; } }, t); }
  await J(() => aldeia.ir(-2, 20, 14)); await p.waitForTimeout(1500); await foto('m-fogueira'); await J(() => aldeia.ir(-2, 8, 26)); await p.waitForTimeout(1500); await foto('m-casa'); await J(() => aldeia.ir(-28, 36, 20)); await p.waitForTimeout(1500); await foto('m-roca'); await J(() => aldeia.ir(-30, 10, 34)); await p.waitForTimeout(1500); await foto('m-mata');
};
