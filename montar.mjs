// Junta tudo em um único jogar.html, que abre com dois cliques e sem internet.
import { build } from 'esbuild'; import fs from 'fs';
fs.writeFileSync('js/sons-dados.js', 'export const SONS = ' + JSON.stringify(Object.fromEntries(fs.readdirSync('som').filter(f => f.endsWith('.ogg')).sort().map(f => [f.slice(0, -4), fs.readFileSync('som/' + f).toString('base64')]))) + ';\n');
const r = await build({ entryPoints: ['js/main.js'], bundle: true, minify: !process.argv.includes('claro'), format: 'iife', charset: 'utf8', write: false, target: 'es2022' }), js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const fonte = (pac, nome, pesos) => pesos.map(p => `@font-face{font-family:"${nome}";font-weight:${p};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${pac}/files/${pac}-latin-${p}-normal.woff2`).toString('base64')}) format("woff2")}`).join('\n');
const css = fonte('alegreya', 'Alegreya', [700, 800]) + fonte('alegreya-sans', 'Alegreya Sans', [400, 500, 700]) + fs.readFileSync('estilo.css', 'utf8');
// o arquivo circula sozinho: leva o aviso da licença do jogo, as licenças de terceiros e a AGPL inteira
const ler = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trim(), LICENCAS = `Mata Fechada: Kurityva
© 2026 Game Studio 42

This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU Affero General Public License for more details.

${[ler('LICENSING.md'), ler('THIRD-PARTY.md'), ler('LICENSE')].join('\n\n' + '='.repeat(56) + '\n\n')}`; if (/<\/script|<!--/i.test(LICENCAS)) throw new Error('as licenças quebrariam a página');
fs.writeFileSync('jogar.html', fs.readFileSync('index.html', 'utf8').replace('/*ESTILO*/', () => css).replace('<!--LICENCAS-->', () => `<script type="text/plain" id="licencas">\n${LICENCAS}\n</script>`).replace('<!--JOGO-->', () => `<script>requestAnimationFrame(() => setTimeout(() => {${js}}));</script>`)); // a espera aparece antes de o jogo montar a aldeia
// --prova: um arquivo à parte, em que o bando chega logo
if (process.argv.includes('--prova')) fs.writeFileSync('prova.html', fs.readFileSync('jogar.html', 'utf8').replace('<script>', () => '<script>window.PROVA=true</script><script>'));
// --site: a versão do link público, com as licenças junto
if (process.argv.includes('--site')) { fs.rmSync('_site', { recursive: true, force: true }); fs.mkdirSync('_site'); fs.copyFileSync('jogar.html', '_site/index.html'); for (const f of ['LICENSE', 'LICENSING.md', 'THIRD-PARTY.md']) fs.copyFileSync(f, '_site/' + f); }
console.log('jogar.html pronto,', (fs.statSync('jogar.html').size / 1e6).toFixed(1), 'MB');
