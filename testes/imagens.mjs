// refaz as sete imagens do README, em docs/screenshots. Uso: node ver.mjs <pasta> testes/imagens.mjs bonita
export default async ({ p, J }) => {
  const esp = t => p.waitForTimeout(t), tira = async n => { await p.mouse.move(760, 4); await esp(300); await p.screenshot({ path: `docs/screenshots/${n}.jpg`, type: 'jpeg', quality: 86 }); console.log(n); }, some = () => p.addStyleTag({ content: '#avisos{visibility:hidden}' }), correr = f => J(f);
  await esp(3500); await tira('cover'); await p.click('.ir'); await some(); await esp(2500);
  await J(() => { const j = aldeia.jogo, s = j.s; j.tr.falta = 1e9; const falta = ['agua', 'terra', 'ervas', 'trancado', 'rastro']; for (const k of falta) { const a = j.livres.find(p => !s.par(p) && !s.alunos(p).length && s.mestres(p, k).length); if (a) s.andarCom(a, s.mestres(a, k)[0], k); } });
  await J(() => { aldeia.jogo.rec.madeira += 300; aldeia.jogo.rec.taquara += 300; for (const [t, x, z] of [['rede', 14, 24], ['horta', -14, 34], ['araca', 12, 36]]) { const l = aldeia.jogo.acharLugar(t, x, z); if (l && aldeia.jogo.montar(t, l.x, l.z, .3) !== false) { const o = aldeia.jogo.obras.at(-1); if (o) aldeia.jogo.terminar(o); } } aldeia.jogo.rec.madeira -= 200; aldeia.jogo.rec.taquara -= 200; });
  await J(() => { for (let k = 0; k < 95 * 20; k++) aldeia.avancar(.05, false); aldeia.ir(0, 24, 62); }); await esp(2500); await tira('village');
  const menu = async (g, k) => { if (!await p.locator(`#sub [data-k=${k}]`).isVisible()) await p.click(`#barra [data-g=${g}]`); await p.click(`#sub [data-k=${k}]`); await esp(700); };
  await menu('comida', 'coleta'); await J(() => aldeia.ir(0, 8, 78)); await esp(1800); await tira('gathering'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  await menu('gente', 'trab'); await tira('work'); await p.keyboard.press('Escape');
  await J(() => { const j = aldeia.jogo; for (let k = 0; k < 300 * 20 && !(j.s.roda && j.s.disse && j.hora > .72); k++) aldeia.avancar(.05, false); const v = j.s.sentam[0]; aldeia.ir(0, 28, 24); }); await esp(1500); await tira('night');
  await J(() => { const j = aldeia.jogo; for (let k = 0; k < 560 * 20; k++) aldeia.avancar(.05, false); for (let k = 0; k < 400 * 20 && !(j.hora > .2 && j.hora < .5); k++) aldeia.avancar(.05, false); aldeia.ir(0, 24, 40); });
  await menu('gente', 'saber'); await p.click('[data-s=ervas]'); await esp(500); await tira('knowledge'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  await J(() => { const j = aldeia.jogo, q = j.gente.filter(p => !p.velho && !p.crianca && p.fez).sort((a, b) => b.fez.size - a.fez.size)[0]; aldeia.ir(q.x, q.z, 26); aldeia.abrirPessoa(q); }); await esp(1500); await tira('person');
};
