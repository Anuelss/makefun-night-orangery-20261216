# The Night Orangery

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Anuelss/makefun-night-orangery-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Anuelss/makefun-night-orangery-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game built for [make.fun](https://make.fun): two
near-identical paintings of a glasshouse after dark hang side by side, and
ten small things differ between them — a lantern gone out, a cat fallen
asleep, a plaque that lost a letter. Find them all before the lantern timer
burns down.

Three evenings raise the difficulty: **Dusk** (bold changes), **Rain on
Glass** (quieter ones), and **Midnight** (small, sly changes with less time
and fewer hints). Click either picture, or steer the brass reticle with the
arrow keys and press Enter. Hints send a firefly circling the neighbourhood
of a hidden difference; wrong guesses cost lantern light; streaks pay more.

Everything is procedural canvas painting — no images, no libraries, no
network. The scene is drawn twice from one painter, with variant keys
switching exactly the details that differ.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Keys: arrows +
Enter to mark, `H` hint, `R` restart, `N` next evening, `1`–`3` evenings,
`M` mute.

## Layout

- `game/index.html` + `game/style.css` — the page and its frame
- `game/src/scenes.js` — the three evenings and their differences
- `game/src/paint.js` — the procedural orangery painter
- `game/src/main.js` — hunt state, HUD, markers, input, screenshot staging
- `game/src/audio.js` — WebAudio bells and thuds, made on the spot
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to the
  output and writes `dossier.json` with `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game mid-hunt

MIT licensed; see `LICENSE`.
