// HALCYON SURVEY — flight: thrust, drift, and the cost of burning.
// One job: move the ship. Thrust costs fuel; fuel is score, so every burn
// is a decision the player can feel.

import { TUNE, VIEW_W, VIEW_H } from './config.js';

export function newShip(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2, // nose up
    trail: [], // past positions, drawn as the cyan wake
    thrusting: false,
    alive: true,
  };
}

// input: { up, down, left, right } — true while the key is held.
export function stepFlight(ship, input, state, dt) {
  if (!ship.alive) return;
  let ax = 0;
  let ay = 0;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  const mag = Math.hypot(ax, ay);
  ship.thrusting = mag > 0 && state.fuel > 0;
  if (ship.thrusting) {
    const burn = state.rigFuelFactor ?? 1;
    ax = (ax / mag) * TUNE.thrustAccel;
    ay = (ay / mag) * TUNE.thrustAccel;
    ship.vx += ax * dt;
    ship.vy += ay * dt;
    state.fuel = Math.max(0, state.fuel - TUNE.thrustFuelPerSec * burn * dt);
    // Nose follows the thrust direction.
    ship.angle = Math.atan2(ay, ax) + Math.PI / 2;
  }
  // Drift: velocity decays slowly, never to zero on its own. ION SAIL
  // removes the decay: the ship coasts forever without burning fuel.
  const drag = state.rigDrag ?? TUNE.drag;
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > TUNE.maxSpeed) {
    ship.vx = (ship.vx / speed) * TUNE.maxSpeed;
    ship.vy = (ship.vy / speed) * TUNE.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The sector is bounded: bounce softly off the playfield walls.
  const minY = 56;
  const maxY = 436;
  if (ship.x < 24) { ship.x = 24; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > VIEW_W - 24) { ship.x = VIEW_W - 24; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < minY) { ship.y = minY; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > maxY) { ship.y = maxY; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // Keep the wake: past positions while moving, fading out while still.
  // The wake is the visible proof of thrust and drift.
  const spd = Math.hypot(ship.vx, ship.vy);
  if (spd > 25) {
    ship.trail.push({ x: ship.x, y: ship.y });
    if (ship.trail.length > 40) ship.trail.shift();
  } else {
    ship.trailFade = (ship.trailFade ?? 0) + 1;
    if (ship.trailFade % 30 === 0 && ship.trail.length > 0) ship.trail.shift();
  }
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

// An autopilot that plays the real rule forward: thrust toward a target,
// brake inside the scan ring, hold still while scanning.
export function autopilotInput(ship, targetX, targetY) {
  const dx = targetX - ship.x;
  const dy = targetY - ship.y;
  const dist = Math.hypot(dx, dy);
  const speed = shipSpeed(ship);
  const input = { up: false, down: false, left: false, right: false };
  if (dist < 26) {
    // Inside the ring: brake against the drift, then hold.
    if (speed > 24) {
      if (ship.vx > 12) input.left = true;
      if (ship.vx < -12) input.right = true;
      if (ship.vy > 12) input.up = true;
      if (ship.vy < -12) input.down = true;
    }
    return input;
  }
  // Cruise: thrust toward the target, ease off when close so we do not overshoot.
  const want = Math.min(1, dist / 120);
  if (want < 0.25 && speed > 90) return input; // coast in
  if (dx > 18) input.right = true;
  if (dx < -18) input.left = true;
  if (dy > 18) input.down = true;
  if (dy < -18) input.up = true;
  return input;
}
