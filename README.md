[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/theyschool/best-spot-the-difference-game/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/theyschool/best-spot-the-difference-game/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

# Twin Worlds — Spot the Difference

Two pictures, almost identical. Hunt every hidden difference before the clock
runs out. Six hand-composed scenes — Sunny Garden, Sandy Beach, Cozy Kitchen,
Night City, Harbor Dawn, Winter Market — every element painted from code on
canvas, no image files, no libraries, no network.

- Differences are seeded mutations: recolours, vanishing objects, growth,
  shrinkage, shifts and flips — fair, but never obvious.
- Click either panel; a find pops a ring, bursts particles and builds your
  combo multiplier. A wrong click costs 5 seconds and the combo.
- Three hints per scene with an 8-second cooldown, a draining time bar that
  turns red under 15 seconds, and ticking in the final ten.
- Sound is synthesised live with WebAudio oscillators. Keyboard: H hint,
  P pause, R restart, M mute. Clear all six worlds and the twins keep
  coming, denser and faster.

## Run it

Static files, no build step: `node serve.ts`, then open http://localhost:8080.
`main.ts` hands the entry in (copies `game/` + `screenshots/` to `/output`
and writes `dossier.json`).

## Layout

- `game/js/scenes.js` — the six scenes and their backdrops
- `game/js/painters.js` — every drawable element, drawn from primitives
- `game/js/differences.js` — seeded twin mutations
- `game/js/render.js` — panels, markers, hint pulse, particles
- `game/js/audio.js` — WebAudio sound effects
- `game/js/main.js` — game state, timer, combo, input

MIT licensed.
