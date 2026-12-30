// o vento de perto e de longe, em vários rumos e forças. Uso: node ver.mjs pasta testes/vento.mjs bonita
export default async ({ p, foto, J }) => {
  let erros = 0; p.on('pageerror', e => { erros++; console.log('ERRO', e.message); }); p.on('console', m => { if (m.type() === 'error') { erros++; console.log('CONSOLE', m.text().slice(0, 700)); } }); await p.click('#capa .ir'); await p.waitForTimeout(1200);
  await J(() => { const j = aldeia.jogo; j.tr.falta = 1e9; j.rec.comida = 900; window.fixo = o => { j.clima.passo = () => Object.assign(j.clima, o); }; j.hora = .3; });
  const cena = async (n, a, f, [x, z, d], ms = 2200) => { await J(([a, f, x, z, d]) => { fixo({ chuva: 0, agua: 0, est: 'limpo', a, f }); aldeia.ir(x, z, d); }, [a, f, x, z, d]); await p.waitForTimeout(ms); await foto(n); };
  await cena('w0-fumaca', 1.4, .5, [0, 27, 26]); await cena('w1-fumaca-forte', 1.4, .95, [0, 27, 26]);
  await p.keyboard.down('c'); await cena('w2-leste', 1.4, .5, [0, 27, 92]); await foto('w2b-leste'); await cena('w3-norte', 3.1, .95, [0, 14, 92]); await cena('w4-perto', 1.9, .7, [4, 27, 46]); await cena('w5-oeste', 4.6, .7, [0, 27, 92]); console.log('fps', await J(() => Math.round(aldeia.fps))); await p.keyboard.up('c');
  console.log(erros ? erros + ' falhas' : 'tudo certo'); process.exitCode = erros ? 1 : 0;
};
