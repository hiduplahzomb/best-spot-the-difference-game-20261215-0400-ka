# ALMOST — Six Plates, Fifty-Four Differences

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hiduplahzomb/best-spot-the-difference-game-20261215-0400-ka/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hiduplahzomb/best-spot-the-difference-game-20261215-0400-ka/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two pictures sit side by side in a collector's atlas. One is the original.
The other is *almost* — nine small lies hiding in plain sight. Find all
fifty-four across six hand-drawn plates before the clock runs out.

## The six plates

1. **Kestrel Harbor, 6:47 PM** — dusk market, lighthouse, numbered sails
2. **Pinefall Cabin** — snow, smoke, a deer that may or may not keep its antlers
3. **Marigold Park** — autumn fountain, ducks, one suspicious kite
4. **Café Lumière, Morning** — menu prices, pastry case, the house cat
5. **The Clockmaker's Bench** — a wall of clocks, none quite agreeing
6. **Coralglass Reef** — turtle, treasure, and a clam with a secret

Every plate is drawn procedurally in canvas vector art — no images, no
libraries, no network. Each hides exactly **9 differences**: things missing,
colours swapped, counts changed, prices rewritten, reflections gone.

## How it plays

- **Click either picture** to mark a difference; rings land on both panels
  and the counter drops — *"3 of 9 found · 6 to go"*.
- **Wrong clicks cost**: a red X, a shake, −5 seconds, streak broken.
- **Streaks pay**: consecutive finds build a combo multiplier; finishing a
  plate banks a time bonus and earns 1–3 stars.
- **3 hints per plate** (8-second cooldown) pulse a ring around the area —
  they point, they never confess.
- **Magnifier**: hold **Z** or toggle the lens for a 2× glass that follows
  your cursor across both panels.
- **Keyboard**: arrow keys move the sighting crosshair, **Enter/Space**
  marks, **H** hint, **P** pause, **R** restart, **M** mute.
- Procedural WebAudio — soft chimes for finds, a dull thud for mistakes,
  a small fanfare when a plate is clean.

## Running it

Serve `game/` with any static file server and open `game/index.html` in a
desktop browser. It plays fully offline.

Hand in the entry the make.fun way:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes
`out/dossier.json` with the vendored `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
