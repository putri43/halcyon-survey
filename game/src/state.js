// HALCYON SURVEY — game state and the one update step.
// One job: own the numbers (fuel, hull, score, clock, flare) and advance
// them one fixed tick: flight, scan, rocks, flare, depot, pickups, death.

import { TUNE, SITES } from './config.js';
import { newShip, stepFlight, shipSpeed } from './flight.js';
import { stepWorld } from './world.js';
import { stepScan, stepPopups } from './scan.js';
import { recordDeath, seedDeathBook } from './survey-log.js';

export function newState(seed) {
  return {
    seed,
    mode: 'fly', // fly | rig | hangar | over | win
    clock: 0, // mission seconds, deterministic
    runNo: 42,
    fuel: 100,
    hull: 100,
    score: 0,
    hiScore: 1402900,
    sitesDone: 0,
    rigMult: 1,
    rigScanFactor: 1,
    rigFuelFactor: 1,
    rigName: 'STOCK RIG',
    ship: newShip(640, 400),
    scanTarget: null,
    flareIn: TUNE.flarePeriodSec, // seconds until the next solar flare
    flareFlash: 0, // 0..1 while a flare is washing the sector
    log: [],
    popups: [],
    deaths: seedDeathBook(),
    pendingRig: false,
    rigChoices: [],
    gameOverReason: '',
    finalScore: 0,
  };
}

// One fixed tick of the real game. input is {up,down,left,right}.
export function stepGame(state, world, input, dt) {
  if (state.mode !== 'fly') return;
  state.clock += dt;
  stepFlight(state.ship, input, state, dt);
  stepWorld(world, dt);
  stepScan(state, world, dt);
  stepPopups(state, dt);

  // The solar flare: a countdown the player can see, then a wash of fire.
  state.flareIn -= dt;
  if (state.flareFlash > 0) state.flareFlash = Math.max(0, state.flareFlash - dt * 0.7);
  if (state.flareIn <= 0) {
    state.flareFlash = 1;
    state.flareIn = TUNE.flarePeriodSec;
    const shielded = state.rigName === 'FLARE SHIELD';
    const hurt = shielded ? Math.floor(TUNE.flareDamage / 2) : TUNE.flareDamage;
    damageHull(state, hurt, 'FLARE', 'CAUGHT IN THE OPEN — NO SHIELD');
    state.log.push({ t: state.clock, text: 'SOLAR FLARE — HULL TOOK THE WASH' });
  }

  // Rocks hurt when they touch the ship.
  for (const rock of world.rocks) {
    const d = Math.hypot(rock.x - state.ship.x, rock.y - state.ship.y);
    if (d < rock.r + 16 && state.ship.alive) {
      damageHull(state, TUNE.rockDamage, 'ASTEROID', `CLIPPED BY A ROCK NEAR ${nearestSiteName(world, state.ship)}`);
      // Shove the ship clear so one rock cannot kill twice in a tick.
      const push = 26;
      const ang = Math.atan2(state.ship.y - rock.y, state.ship.x - rock.x);
      state.ship.x += Math.cos(ang) * push;
      state.ship.y += Math.sin(ang) * push;
      state.ship.vx += Math.cos(ang) * 120;
      state.ship.vy += Math.sin(ang) * 120;
    }
  }

  // The depot refuels once per visit; floating cells top the tank up.
  const depot = world.depot;
  if (!depot.used && Math.hypot(depot.x - state.ship.x, depot.y - state.ship.y) < depot.r + 22) {
    depot.used = true;
    state.fuel = Math.min(100, state.fuel + TUNE.depotRefuel);
    state.score += 400;
    state.popups.push({ x: depot.x, y: depot.y - 40, text: '+400 REFUEL', life: 1.6, max: 1.6 });
    state.log.push({ t: state.clock, text: 'FUEL DEPOT — TANK TOPPED +40' });
  }
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (Math.hypot(p.x - state.ship.x, p.y - state.ship.y) < p.r + 18) {
      p.taken = true;
      if (p.kind === 'fuel') {
        state.fuel = Math.min(100, state.fuel + TUNE.fuelCellBonus);
        state.popups.push({ x: p.x, y: p.y - 18, text: `+${TUNE.fuelCellBonus} FUEL`, life: 1.4, max: 1.4 });
      } else {
        state.score += 500;
        state.popups.push({ x: p.x, y: p.y - 18, text: '+500 DATA CACHE', life: 1.4, max: 1.4 });
      }
    }
  }

  // Out of fuel with sites left: the run is over — the rule bites.
  if (state.fuel <= 0 && state.sitesDone < SITES.length) {
    endRun(state, 'OUT OF FUEL', 'RAN DRY WITH SITES STILL UNCHARTED');
  }
  // All five sites charted: the survey is complete; leftover fuel is points.
  if (state.sitesDone >= SITES.length) {
    const fuelBonus = Math.round(state.fuel) * TUNE.scorePerFuelLeft;
    state.finalScore = state.score + fuelBonus;
    state.mode = 'win';
    state.log.push({ t: state.clock, text: `SURVEY COMPLETE — FUEL BONUS +${fuelBonus.toLocaleString('en-US')}` });
  }
}

function nearestSiteName(world, ship) {
  let best = world.sites[0];
  let bd = Infinity;
  for (const s of world.sites) {
    const d = Math.hypot(s.x - ship.x, s.y - ship.y);
    if (d < bd) { bd = d; best = s; }
  }
  return best.name;
}

export function damageHull(state, amount, cause, text) {
  if (!state.ship.alive) return;
  state.hull = Math.max(0, state.hull - amount);
  state.popups.push({
    x: state.ship.x,
    y: state.ship.y - 52,
    text: `-${amount} HULL`,
    life: 1.4,
    max: 1.4,
  });
  if (state.hull <= 0) {
    endRun(state, cause, text);
  }
}

function endRun(state, cause, text) {
  state.ship.alive = false;
  state.gameOverReason = `${cause} — ${text}`;
  state.finalScore = state.score + Math.round(state.fuel) * TUNE.scorePerFuelLeft;
  recordDeath(state, cause, text);
  state.mode = 'over';
}

// Take one of the three offered rigs; the multiplier changes at once.
export function takeRig(state, rig) {
  state.rigName = rig.name;
  state.rigMult = rig.mult;
  if (rig.name === 'THRIFT BURNER') state.rigFuelFactor = 0.5;
  if (rig.name === 'GOLD TETHER' || rig.name === 'QUIET DRIVE') state.rigScanFactor = 2;
  state.pendingRig = false;
  state.mode = 'fly';
  state.log.push({ t: state.clock, text: `RIG FITTED — ${rig.name} (${rig.text})` });
}

export { shipSpeed };
