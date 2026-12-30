# Mata Fechada: Kurityva

Cuide de uma aldeia na mata, passe adiante o que ela sabe e não deixe a trilha chegar.

Kurityva é uma aldeia guarani fictícia, no Guairá, no atual Paraná, por volta de 1628. Você pesca, caça, planta, colhe, faz festa e ensina os mais novos, enquanto bandos de bandeirantes abrem uma trilha em direção à aldeia.

O conhecimento vive nas pessoas. De dia, quem aprende segue quem sabe no trabalho. De noite, ouve na roda da fogueira. O que ninguém aprendeu a tempo se perde.

Jogo 3D, em português, feito pelo Game Studio 42. É gratuito, tem código aberto e funciona sem internet.

## Jogar

- **No navegador:** https://gamestudio42.com.br/mata-fechada/
- **No computador, sem internet:** baixe o arquivo [jogar.html](../jogar.html) e abra com dois cliques.

A partida se guarda sozinha a cada amanhecer, só no seu navegador. O jogo não pede cadastro e não envia dados seus.

**Conteúdo:** o jogo mostra ataques, captura de pessoas para escravizar e morte por velhice ou em luta, sem sangue. Adultos aparecem com o peito nu, como contam os relatos da época.

## Comandos

| Para | Use |
| --- | --- |
| Andar pela mata | Arrastar ou `W` `A` `S` `D` |
| Aproximar | Roda do mouse |
| Girar e inclinar | Botão direito, ou `Q` `E` `T` `G` |
| Dar uma tarefa | `1` cortar, `2` plantar, `3` pescar, `4` caçar, `5` saberes, `6` colher, `7` defender, `B` construir |
| Girar uma peça | `R` |
| Visão da mata | Segurar `C` |
| Ver o chão da mata | `V` |
| Segurar as flechas do grupo | `F` |
| Pausar | `Espaço` |
| Largar | `Esc` |

O jogo ensina uma coisa por vez. “Já sei jogar” abre quase tudo de uma vez.

## Saberes

São sete saberes, com seis lições cada um. Você só escolhe quem vai junto com quem.

- **De dia se faz.** O dia decide a lição: rastro na chuva só aparece quando chove, pinhão só no tempo frio.
- **De noite se ouve.** Ouvir é a outra metade da lição, e criança também ouve.
- **A folha mostra o estado.** Verde: gente mais nova sabe. Laranja: só os mais velhos sabem. Só a metade de cima: ficou na história. Parda: foi embora com alguém.
- **Quem morre leva o que ninguém aprendeu.** O que alguém ouviu contar pode ser tentado de novo.
- **O mapa mostra só o que alguém da aldeia sabe.**

## O que é história e o que é invenção

A aldeia e as pessoas são ficção, inspiradas nos Guarani que viviam no Guairá. O jogo não representa uma aldeia real nem substitui a palavra dos povos guarani, que estão vivos e têm sua própria história para contar.

**Tem registro nas fontes**

- A casa longa para muitas famílias, com o telhado até o chão. As do jogo são menores que as dos relatos.
- A roça queimada, com plantas misturadas, e os cultivos dela.
- Papagaios nas casas, mel tirado do oco das árvores e danças para receber visitas, em aldeias guarani visitadas em 1541 e 1542 ([Cabeza de Vaca, *Comentarios*](https://www.biblioteca-antologica.org/es/wp-content/uploads/2017/05/CABEZA-DE-VACA-Comentarios.pdf), capítulos VI, VII e IX).
- Peixe pescado com flecha e assado no moquém, em palavras anotadas por Montoya no século XVII ([estudo sobre a língua da pesca](https://www.researchgate.net/publication/338468775_PIRATYPE_UMA_LINGUAGEM_DA_PESCA_E_DO_CONSUMO_DE_PEIXES_ENTRE_OS_GUARANI), páginas 39 e 40).
- Homens e mulheres guarani sem roupa e guerreiros pintados de vermelho, com penas de papagaio, vistos por [Cabeza de Vaca em 1542](https://archive.org/details/16thcentrelacibon05nbudrich).
- Bandeiras com muitos indígenas aliados, paliçada e fosso escondido.

**É registro de hoje, que pode não valer para 1628**

- Ara pyau e ara yma, os dois tempos do ano.
- Xeramõi e Xejaryi, tratamentos de respeito dos Guarani Mbya.
- Boa parte dos usos das plantas, anotados com Guarani de Misiones nos séculos XX e XXI: [fibras](https://revistas.unne.edu.ar/index.php/bon/article/download/1344/1116/3802), [telhado e construção](https://revistas.unne.edu.ar/index.php/bon/article/download/1362/1134/3820), [timbó](https://revistas.unne.edu.ar/index.php/bon/article/download/1360/1132/3818) e [frutas](https://periodicos.unb.br/index.php/ling/article/download/23636/23134).

**É invenção do jogo**

- Os sete saberes, as 42 lições, a vocação, a cor de cada família e todos os números. Não são o modo guarani de ensinar, e as falas não são provérbios guarani.
- Os apelidos tirados de plantas, escolhidos para não inventar nome espiritual.
- A trilha que avança aos poucos, as mudas que a fecham e a mata que engole o bandeirante.
- A casa de farinha como construção, a casa de abelha perto da porta, o poleiro das araras e os passos da dança.
- O pano na cintura, as contas, o pano que cobre crianças e jovens, e onde a pintura vai no corpo.
- O efeito de cada planta no jogo e a força dos ventos, das chuvas e da cheia.

O jogo não mostra ritos, não dá poder a divindades e não ensina a preparar nem a usar planta ou cogumelo.

**Leitura guarani:** ainda não foi feita. As palavras, os nomes e as falas em guarani vêm de livros e podem ter erros. Se você fala guarani e quiser corrigir, escreva em [Issues](https://github.com/gamestudio42/mata-fechada/issues).

## Achou um problema?

Conte em [Issues](https://github.com/gamestudio42/mata-fechada/issues). Correções de história e de língua são muito bem-vindas. A página é pública: não escreva dados pessoais.

## Para quem programa

Precisa de Node.js 22 ou mais novo.

```sh
npm ci
npm run montar   # refaz o jogar.html
npm run site     # monta também a versão do site, em _site
node testes/saberes.mjs
```

O `jogar.html` é gerado. Mude os arquivos de `js/`, `som/`, `estilo.css` e `index.html`, nunca ele. O que é próprio deste povo está em `js/povos/guarani.js`; as regras estão em `js/jogo.js`, `js/vida.js`, `js/saberes.js`, `js/coleta.js` e `js/trilha.js`.

## Licença

© 2026 Game Studio 42. O código é livre, sob [AGPL-3.0 ou posterior](../LICENSE). O nome, o título e o símbolo do Mata Fechada e o selo do Game Studio 42 são reservados. Os detalhes estão em [LICENSING.md](../LICENSING.md), e os créditos de letras, sons e bibliotecas, em [THIRD-PARTY.md](../THIRD-PARTY.md).
