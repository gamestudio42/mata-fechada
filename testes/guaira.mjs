// fotos da aldeia do Guairá e da coleta. Uso: node ver.mjs pasta testes/guaira.mjs
export default async ({ p, foto, J }) => {
  await foto('0-capa'); await p.click('.ir'); await p.waitForTimeout(800); await J(() => { aldeia.jogo.hora = .42; });
  for (const [n, x, z, d] of [['1-aldeia', -2, 28, 74], ['2-casa', -2, 16, 34], ['3-roca', -31, 37, 32], ['4-pinhal', -34, 10, 52], ['5-banhado', 24, -4, 40], ['6-rio', 26, 30, 50], ['7-longe', -4, 22, 125]]) { await J(v => aldeia.ir(...v), [x, z, d]); await p.waitForTimeout(1600); await foto(n); }
  await p.keyboard.press('6'); await p.waitForTimeout(1800); await foto('8-coleta');
  const q = await J(() => { const q = aldeia.jogo.c.pontos.find(q => q.tipo === 'urupe'); aldeia.ir(q.x, q.z, 24); return q.id; }); await p.waitForTimeout(1800); await foto('9-urupe');
  await p.keyboard.press('Escape'); await p.keyboard.press('2'); await p.waitForTimeout(1200); await foto('10-plantas');
};
