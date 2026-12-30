// os dois tempos, o vento, a chuva, o cheiro e a cheia, em cenas montadas. Uso: node ver.mjs pasta testes/tempo.mjs bonita
export default async ({ p, foto, J }) => {
  let erros = 0; p.on('pageerror', e => { erros++; console.log('ERRO', e.message); }); p.on('console', m => { if (m.type() === 'error') { erros++; console.log('CONSOLE', m.text().slice(0, 700)); } }); await p.click('#capa .ir'); await p.waitForTimeout(1200);
  await J(() => { const j = aldeia.jogo; j.tr.falta = 1e9; j.rec.comida = 900; window.fixo = o => { j.clima.passo = () => Object.assign(j.clima, o); }; });
  const cena = async (n, dia, o, [x, z, d], hora = .3, ms = 2600) => { await J(([dia, o, x, z, d, h]) => { const j = aldeia.jogo; j.dia = dia; j.hora = h; fixo(o); aldeia.ir(x, z, d); }, [dia, o, x, z, d, hora]); await p.waitForTimeout(ms); await foto(n); return J(() => Math.round(aldeia.fps)); };
  const L = [0, 27, 62], seco = { chuva: 0, agua: 0, est: 'limpo', a: 1.4, f: .5 };
  await cena('t1-pyau', 2, seco, L); await cena('t2-yma', 5, { ...seco, a: 3.1, f: .9 }, L); console.log('fps na chuva', await cena('t3-chuva', 2, { ...seco, chuva: 1, est: 'chove', f: .9, a: 2 }, L)); await cena('t4-chuva-perto', 2, { ...seco, chuva: 1, est: 'chove', f: .9, a: 2 }, [2, 27, 22]); await cena('t5-garoa-noite', 5, { ...seco, chuva: .6, est: 'chove', f: .6, a: 3 }, L, .92);
  await cena('t6-rio', 2, seco, [18, 30, 46]); await cena('t7-avisa', 2, { ...seco, agua: .16, rio: 'avisa' }, [18, 30, 46], .3, 6500); console.log('fps na cheia', await cena('t8-cheia', 2, { ...seco, agua: 1, rio: 'cheio', chuva: .7, a: 1 }, [18, 30, 46], .3, 5000));
  await J(() => { const j = aldeia.jogo; fixo({ chuva: 0, agua: 0, rio: 'calmo' }); j.clima.voar(); const q = j.clima.ica?.l[0]; if (q) aldeia.ir(q.x, q.z, 15); }); await p.waitForTimeout(2000); await foto('t9-ica');
  await p.keyboard.down('c'); await cena('ta-cheiro', 2, { ...seco, a: 1.2, f: .5 }, [0, 27, 92]); await cena('tb-cheiro-sul', 5, { ...seco, a: 3.1, f: .95 }, [0, 14, 92]); await p.keyboard.up('c');
  await p.setViewportSize({ width: 420, height: 800 }); await p.waitForTimeout(700); await foto('tc-420'); console.log(erros ? erros + ' falhas' : 'tudo certo'); process.exitCode = erros ? 1 : 0;
};
