# monsoon-pass-gp

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/sandytaztaz-hue/monsoon-pass-gp/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/sandytaztaz-hue/monsoon-pass-gp/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

MONSOON PASS GP — 6 stages, 8 drivers, 3 laps, 1 storm. Nadia "Monsoon" Prasetyo races a
mountain-pass championship against seven named rivals, drafting slipstreams into Monsoon
Surge nitro through rain cells, fog and lightning. Pseudo-3D mountain road, WebAudio
engine and rain, garage upgrades, championship standings and a hidden pro-team scout.

## Run it

```sh
python3 -m http.server 8123 --directory game
# then open http://127.0.0.1:8123/
```

Or with Node:

```sh
node serve.ts
# then open http://localhost:8080/game/
```

## How to play

Race 6 stages from the coast to the storm summit and back down the volcano side, 3 laps
each, against 7 AI rivals with their own driving styles. Tuck in behind a rival to fill
the boost meter — chain 3 drafts to arm a MONSOON SURGE, then hit SPACE for a nitro burst.
Rain cells sweep the road and cut grip unless Rain Wipers are fitted. Earn credits from
stage points and spend them on 6 garage upgrades between stages.

## Controls

- UP / W — accelerate
- DOWN / S — brake
- LEFT / RIGHT or A / D — steer
- SPACE — nitro / Monsoon Surge (when boost is full)
- P — pause, M — mute, Q — quit to title (from pause)
- Mouse — click every menu, garage and save-slot button

## Screenshots

Deterministic states: `?shot=start`, `?shot=race`, `?shot=finish`, `?shot=results`
(with `&seed=7`). See `shots.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=6sv3wnda&utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
