# Twin Picture Hunt

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/asfel307/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/asfel307/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)

A spot-the-difference game with two near-identical, hand-drawn-in-code pictures
side by side. Every scene is painted procedurally on a 1280x800 canvas: no
image files, no fonts to download, no network requests, no libraries.

## How to play

- Click a difference on **either** picture to ring it on both. Find them all
  before the countdown timer runs out.
- A find scores 100 points plus a streak bonus of 25 per consecutive find.
  Finishing a level adds a time bonus of 10 points per second left.
- A wrong click costs 5 seconds and 50 points, breaks your streak, and leaves
  a red X where you clicked.
- Hints ring one unfound difference in amber. You get 3 per level.
- The big counter at the bottom always shows how many differences are left,
  next to a progress dot for each one.

### Controls

| Input | Action |
| --- | --- |
| Mouse / touch | Click a difference on either picture |
| Arrow keys / WASD | Move the aiming ring (Shift = faster) |
| Enter / Space | Mark the spot under the ring |
| Tab | Switch the ring to the other picture |
| H | Use a hint |
| P / Esc | Pause or resume |
| M | Mute or unmute |
| R | Restart the level |
| 1 / 2 / 3 | Jump to a level |
| ? | Help screen |

## Levels

1. **Sunny Park Picnic** - 5 differences, 90 seconds. A kite, an apple tree,
   a bench cat, a picnic blanket and a duck pond.
2. **Seaside Market Morning** - 7 differences, 120 seconds. A lighthouse, a
   sailboat, a palm tree, a beach umbrella and an ice-cream stall.
3. **Cozy Kitchen Tea Time** - 9 differences, 150 seconds. Curtains, a wall
   clock, storage jars, hanging pans, a birthday cake and a cat with a bow.

Differences include objects vanishing, colors changing, an object moving, an
object growing, and small details changing (clock hands, a lamp switching on).

## Features

- Three fully procedural scenes with dozens of drawn details each
- Numbered green markers on both pictures, progress dots, remaining counter
- Countdown timer with last-seconds ticks, score, streaks, limited hints
- Wrong-click penalty with a red X marker and a "-5s" label
- Title, help, pause, level-complete, game-won (with star rating) and
  time-up screens
- Synthesized WebAudio sound effects, no audio files
- Full keyboard play as well as mouse and touch
- Deterministic screenshot staging via `?shot=board|hint|level2|win&seed=1`

## Run it

Serve the `game/` folder with any static HTTP server and open it in a desktop
browser, for example:

```sh
cd game
python3 -m http.server 8080
# then open http://localhost:8080
```

Hand the entry in (copies `game/` and `screenshots/` to the output directory
and writes `dossier.json`):

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## File structure

```
main.ts                 hand-in program (copies game/ + screenshots/, writes dossier.json)
shots.json              screenshot name to staging query mapping
screenshots/             4 PNG screenshots, 1280x800 (1-board.png is the cover)
game/index.html         page shell with the 1280x800 canvas
game/src/layout.js      stage geometry, panel positions, palette
game/src/primitives.js  shared canvas drawing helpers
game/src/differences.js the three levels and their difference lists
game/src/scenes-park.js    Level 1 scene painter
game/src/scenes-beach.js   Level 2 scene painter
game/src/scenes-kitchen.js Level 3 scene painter
game/src/hud.js         top HUD bar and bottom remaining-counter bar
game/src/render.js      panels, markers, hint ring, overlays
game/src/sound.js       synthesized WebAudio effects
game/src/main.js        game state, input, scoring, main loop, shot staging
vendor/makefun-game.ts  vendored make.fun dossier library (not game code)
```

## License

MIT. See [LICENSE](LICENSE).
