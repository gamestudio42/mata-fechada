<p align="center"><img src="identidade/icone-192.png" alt="" width="110"></p>

<h1 align="center">Mata Fechada: Kurityva</h1>

<p align="center"><strong>Care for a village in the forest, pass its knowledge on, and keep the trail from reaching it.</strong></p>

<p align="center">
  <a href="https://gamestudio42.com.br/mata-fechada/"><img src="https://img.shields.io/badge/Play-3f8a22?style=for-the-badge&labelColor=18260c&color=3f8a22" alt="Play Mata Fechada"></a>
  <a href="https://github.com/gamestudio42/mata-fechada/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/gamestudio42/mata-fechada/ci.yml?branch=main&style=for-the-badge&labelColor=18260c&label=CI" alt="CI status"></a>
  <a href="https://github.com/gamestudio42"><img src="https://img.shields.io/badge/Game_Studio_42-18260c?style=for-the-badge&labelColor=18260c&color=1f4f9c" alt="Game Studio 42"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-AGPL--3.0--or--later-f6e36a?style=for-the-badge&labelColor=18260c" alt="License: AGPL-3.0-or-later"></a>
</p>

<p align="center">
  Kurityva is a fictional Guarani village in the Guairá, in what is now Paraná, Brazil, around 1628. Fish, hunt,
  plant, gather, hold feasts and pass knowledge on, while armed bands cut a trail towards the village.
  Low-poly 3D. In Portuguese. Play in the browser, or download one file and play offline.
</p>

<p align="center">
  <a href="https://gamestudio42.com.br/mata-fechada/"><img src="docs/screenshots/cover.jpg" alt="The title, in letters made of leaves, over the village seen from above and framed by forest" width="800"></a>
</p>

> **Alpha 0.2.0.** The game saves itself at every dawn, in your browser. Balance is still being tested, and things may
> change or break, saved games included. It shows attacks, people being captured and death, without blood; adults go bare-chested.

## About the history

The village and its people are fiction, inspired by the Guarani of the Guairá. The game mixes what comes from sources with
things invented for play, and some details still need checking, including the Guarani words, which need a speaker's
reading. The [manual](docs/manual.pt-BR.md) (Portuguese) says which is which.

## Manual

- **[Manual do jogo](docs/manual.pt-BR.md)** (Portuguese): controls, knowledge, and what is history or invention.

## See the work

<table>
<tr>
<td align="center" width="50%" valign="top">
<img src="docs/screenshots/village.jpg" alt="The village seen from above, with long thatched houses, a yard, a burnt garden and the river" width="460"><br>
The village: long houses, the yard, the garden and the river.
</td>
<td align="center" width="50%" valign="top">
<img src="docs/screenshots/night.jpg" alt="People around the fire at night" width="460"><br>
By day the young follow those who know. By night the stories go around the fire.
</td>
</tr>
<tr>
<td align="center" width="50%" valign="top">
<img src="docs/screenshots/knowledge.jpg" alt="The knowledge screen, with six lessons in each kind of knowledge and who is walking with whom" width="460"><br>
Knowledge lives in people, and can be lost.
</td>
<td align="center" width="50%" valign="top">
<img src="docs/screenshots/person.jpg" alt="The card of one person, with the seven kinds of knowledge" width="460"><br>
Each person has a family, an age and a calling.
</td>
</tr>
<tr>
<td align="center" width="50%" valign="top">
<img src="docs/screenshots/gathering.jpg" alt="Gathering places marked in the forest" width="460"><br>
The forest needs time to rest after each harvest.
</td>
<td align="center" width="50%" valign="top">
<img src="docs/screenshots/work.jpg" alt="Round tokens with faces, sorted by task" width="460"><br>
Drag a face to choose what each person does.
</td>
</tr>
</table>

## Play

Open **[gamestudio42.com.br/mata-fechada](https://gamestudio42.com.br/mata-fechada/)**, or download [jogar.html](jogar.html) and double-click it: the whole game is in that
file and works offline.

| Action | How |
| --- | --- |
| Walk around | Drag, or `WASD` |
| Zoom | Mouse wheel |
| Turn and tilt | Drag with the right button, or `Q` `E` `T` `G` |
| Tasks | `1` to `7`, `B` to build, `Esc` to let go |
| Turn a piece | `R` |
| Forest sight | Hold `C` |
| Pause | `Space` |

## Report a problem

This is an alpha, so reports help a lot, and so do corrections about history and language.
[Open an issue here](https://github.com/gamestudio42/mata-fechada/issues/new/choose), in Portuguese or English. An issue needs a free GitHub account and is
public: leave out personal details.

## Develop

Requires Node.js 22+.

```sh
npm install
npm run montar   # writes jogar.html
npm run site     # also writes _site, the version for the public link
```

`jogar.html` is generated from `index.html`, `estilo.css`, `js/`, `som/` and three.js: edit the source, never the file.
Every push to `main` rebuilds the game for GitHub Pages, and CI checks that `jogar.html` matches the source. The version
notes are in [CHANGELOG.md](CHANGELOG.md).

## Licence

The code is `AGPL-3.0-or-later` ([LICENSE](LICENSE)). See [LICENSING.md](LICENSING.md) for the exceptions and
[THIRD-PARTY.md](THIRD-PARTY.md) for the parts from Paiol and Retomada, the recordings, three.js and the fonts.
