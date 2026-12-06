[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuniasandria/best-point-and-click-game-20261206-2000-b329r/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuniasandria/best-point-and-click-game-20261206-2000-b329r/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gullrock

A point and click adventure for the [make.fun](https://make.fun) bounty
**Make the best point and click game** (`best-point-and-click-game-20261206-2000`).

You are Wren, keeper of the Gullrock lighthouse. On a stormy night the great
lamp dies, and the mail ship *Marrow* is due before dawn. Find oil, find a
flame, light the lamp, ring the fog bell, and guide her home.

## How to play

Open `game/index.html` in a desktop browser — no server, no network, no
install. Click the painted hotspots to explore and use things:

- **Mouse:** click a hotspot to use it; click a pocket object to hold it.
- **Tab** cycles the hotspots, **Enter** uses the highlighted one.
- **1–3** hold a pocket object, **Esc** closes a message.

Two hand-painted scenes (the lamp room and the keeper's cottage), one
sharp-tongued NPC — Captain Beak the gull, whose advice remembers how far
you have got — and a five-step story puzzle chain: oil can → flame → lit
lamp → fog bell → the *Marrow* safe home. Every sound is synthesized live
with WebAudio; the game makes zero network requests.

## Files

- `game/index.html` + `game/style.css` — the playable page.
- `game/main.js` — bootstrap, render loop, `?shot=1..4` screenshot presets,
  `?selftest=1` in-page 16-check playthrough.
- `game/state.js` — the state machine (scenes, pockets, five-step chain).
- `game/story.js` — dialogue, hotspot definitions, hints.
- `game/art.js` — all canvas painting: both scenes, Beak, the *Marrow*,
  the lamp and its beam, inventory icons.
- `game/puzzles.js` — the puzzle logic, including wrong-order and
  wrong-item replies. A held item never blocks the stairs or the door, and
  the brass key auto-deselects after unlocking the drawer.
- `game/input.js` — mouse + keyboard.
- `game/audio.js` — synthesized sounds (click, pour, flame, bell, win).
- `main.ts` — Node 22, standard library only: copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json`.
- `screenshots/` — four real renders of the game's own code (1280×800).

## Run it

```sh
# Play locally
node serve.ts   # then open http://localhost:8080

# Build the hand-in output
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE). All art, story, names and sounds are original
to this game.
