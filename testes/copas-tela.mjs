// as copas na mata, de perto, de longe e no pinhal. Uso: node ver.mjs pasta testes/copas-tela.mjs bonita
export default async ({ p, foto, J }) => {
  let erros = 0; p.on('pageerror', e => { erros++; console.log('ERRO', e.message); }); await p.click('#capa .ir'); await p.waitForTimeout(1200); await J(() => { aldeia.jogo.tr.falta = 1e9; aldeia.jogo.hora = .3; });
  for (const [n, x, z, d] of [['aldeia', -3, 26, 78], ['mata', -40, 20, 62], ['alto', -60, -30, 150], ['perto', -34, -8, 34], ['pinhal', -62, -52, 60], ['brejo', -90, 10, 60]]) { await J(a => aldeia.ir(...a), [x, z, d]); await p.waitForTimeout(1900); await foto('c-' + n); console.log(n, 'fps', Math.round(await J(() => aldeia.fps)), 'triângulos', await J(() => { aldeia.r.info.autoReset = true; aldeia.r.setRenderTarget(null); aldeia.r.render(aldeia.cena, aldeia.cam); return aldeia.r.info.render.triangles; })); }
  console.log(erros ? erros + ' falhas' : 'PASSA as copas'); process.exitCode = erros ? 1 : 0;
};
