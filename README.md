[![Make the best space exploration game](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/putri43/halcyon-survey/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/putri43/halcyon-survey/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

# HALCYON SURVEY

Chart 5 sites in the Aurelia sector. Bring fuel home. **FUEL IS SCORE — every litre left at the end is points, fly thrifty.**

A complete desktop browser space exploration game: fly the survey ship SS Halcyon with WASD/arrows, hold still inside a site's ring to scan it, dodge the asteroid belt, dock at the gold fuel depot, and outrun the solar flare that sweeps the sector every 90 seconds. Every scan pays `sites × rig` — anomalies let you fit one of 12 rigs, and the multiplier is written live on screen. Run out of fuel with sites still uncharted and the run is over; chart all five and every litre left in the tank is worth 100 points.

## Play it

Open `game/index.html` from any static server (for example `node serve.ts`, then http://localhost:8080) in a desktop browser. No network, no build step — plain canvas, procedural art, synthesised sound.

- **WASD / arrows** — thrust (thrust burns fuel, and fuel is score)
- **Hold still in a ring** — scan; drifting fast frays the tether
- **E** — take a rig when an anomaly is logged (or press 1/2/3 on the choice screen)
- **Enter** — launch from the hangar · **R** — fly again after game over

## What the screenshots show

1. **Cover — late survey 4/5:** four sites charted, Terminus Light mid-scan at 82%, fuel 31, hull 64, score 1,284,400, flare in 0:42, `SCAN x12 = SITES 4 x RIG 3`.
2. **Anomaly logged — take one of 12 rigs:** three rigs offered, each with its multiplier.
3. **Hangar / contract:** the Meridian Survey Guild contract before launch.
4. **Game over:** final score with the fuel-left bonus broken out, and the death book.

## Structure

- `game/src/flight.js` — thrust, drift, and the cost of burning
- `game/src/scan.js` — the scan ring, the tether, the multiplier
- `game/src/world.js` — sites, rocks, depot, pickups, particles
- `game/src/state.js` — fuel, hull, score, flare, and one fixed tick
- `game/src/survey-log.js` — the discovery log and the book of the dead
- `game/src/render.js` — the sector, drawn procedurally on canvas
- `game/src/hud.js` — top bar, bottom deck, minimap, full-screen states
- `game/src/shots.js` — named screenshot scenes, staged by autopilot
- `game/src/rng.js` — seeded randomness · `game/src/config.js` — tuning
- `game/src/audio.js` — synthesised bleeps · `game/src/main.js` — loop + input

Screenshots are staged deterministically: `shots.json` names the four scenes (`?shot=cover|rigs|hangar|over&seed=20261204`), a seeded RNG and a fixed 1/60 timestep drive the autopilot, and the same seed always renders the same frame.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built in a post-open session for the make.fun best space exploration game bounty (4–7 Dec 2026).
