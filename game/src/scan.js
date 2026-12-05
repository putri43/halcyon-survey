// HALCYON SURVEY — the scan: hold the ring, fill the arc, bank the find.
// One job: turn proximity + patience into a discovery. The scan is the
// game's central mechanic, and it is drawn as art: a gold arc + a tether.

import { TUNE } from './config.js';
import { shipSpeed } from './flight.js';

// Advance the scan of the nearest unscanned site in range. Returns the site
// that just completed this tick, or null.
export function stepScan(state, world, dt) {
  const ship = state.ship;
  if (!ship.alive) return null;
  let best = null;
  let bestDist = Infinity;
  for (const site of world.sites) {
    if (site.scanned) continue;
    const d = Math.hypot(site.x - ship.x, site.y - ship.y) - site.r;
    if (d < bestDist) {
      bestDist = d;
      best = site;
    }
  }
  state.scanTarget = best && bestDist < TUNE.scanRange * (state.rigScanRangeFactor ?? 1) ? best : null;
  if (!state.scanTarget) return null;
  const speed = shipSpeed(ship);
  // Drifting fast frays the tether: scanning slows while moving — unless
  // QUIET DRIVE is fitted, which is exactly what its card promises.
  const moveFactor = state.rigName === 'QUIET DRIVE' ? 1 : speed > 60 ? TUNE.scanMovePenalty : 1;
  // GOLD TETHER doubles scan speed while moving, as its card says.
  const rigFactor = state.rigName === 'GOLD TETHER' && speed > 60 ? 2 : 1;
  state.scanTarget.scan = Math.min(
    1,
    state.scanTarget.scan + TUNE.scanSpeed * moveFactor * rigFactor * dt,
  );
  if (state.scanTarget.scan >= 1) {
    const site = state.scanTarget;
    site.scanned = true;
    state.sitesDone += 1;
    const mult = scanMultiplier(state);
    // DEEP SCANNER pays +500 per site; LUCKY SEVEN doubles every 3rd site.
    const base = site.points * mult + (state.rigSiteBonus ?? 0);
    const gained = state.rigName === 'LUCKY SEVEN' && state.sitesDone % 3 === 0 ? base * 2 : base;
    state.score += gained;
    state.popups.push({
      x: site.x,
      y: site.y - site.r - 18,
      text: `+${gained.toLocaleString('en-US')}`,
      life: 1.6,
      max: 1.6,
    });
    state.log.push({
      t: state.clock,
      text: `${site.name} — ${site.find}`,
    });
    // Every second discovery logs an anomaly: the player takes one rig.
    if (state.sitesDone % 2 === 0 && state.sitesDone < 5) {
      state.pendingRig = true;
    }
    state.scanTarget = null;
    return site;
  }
  return null;
}

// SCAN x12 = SITES 4 x RIG 3 — the multiplier, written live on the cover.
export function scanMultiplier(state) {
  const rigMult = state.rigMult ?? 1;
  return Math.max(1, state.sitesDone) * rigMult;
}

export function multiplierText(state) {
  // The sites count is the true count: in v2 it read SITES 1 with DATA 0/5,
  // because the formula floors the multiplier at 1 for the first site.
  return `SCAN x${scanMultiplier(state)} = SITES ${state.sitesDone} x RIG ${state.rigMult ?? 1}`;
}

// Floating score popups drift up and fade.
export function stepPopups(state, dt) {
  for (const p of state.popups) {
    p.y -= 14 * dt;
    p.life -= dt;
  }
  state.popups = state.popups.filter((p) => p.life > 0);
}
