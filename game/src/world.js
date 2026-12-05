// HALCYON SURVEY — the world: sites, rocks, depot, pickups, particles.
// One job: build a deterministic sector from a seed and keep its entities.

import { SITES, TUNE, VIEW_W, VIEW_H } from './config.js';
import { mulberry32, pickInt } from './rng.js';

export function buildWorld(seed) {
  const rand = mulberry32(seed);
  const sites = SITES.map((s) => ({
    ...s,
    scanned: false,
    scan: 0, // 0..1 progress on the current site
    anomaly: false,
  }));

  // An asteroid belt crossing the lower playfield, three sizes.
  const rocks = [];
  for (let i = 0; i < 14; i++) {
    const size = pickInt(rand, 0, 2); // 0 small, 1 medium, 2 large
    rocks.push({
      x: 40 + rand() * (VIEW_W - 80),
      y: 330 + rand() * 190,
      r: size === 0 ? 7 + rand() * 5 : size === 1 ? 14 + rand() * 6 : 22 + rand() * 8,
      vx: (rand() - 0.5) * 14,
      vy: (rand() - 0.5) * 8,
      rot: rand() * Math.PI * 2,
      spin: (rand() - 0.5) * 0.4,
      verts: 7 + pickInt(rand, 0, 3),
      seed: rand() * 1000,
    });
  }

  // The glowing fuel depot, parked low-left where a thrifty pilot can reach it.
  const depot = { x: 150, y: 392, r: 30, used: false };

  // Floating pickups: fuel cells and one data cache.
  const pickups = [
    { kind: 'fuel', x: 620, y: 300, r: 10, taken: false },
    { kind: 'fuel', x: 340, y: 260, r: 10, taken: false },
    { kind: 'data', x: 1120, y: 380, r: 10, taken: false },
  ];

  // Streak particles: dust and ice glinting across the sector.
  const particles = [];
  for (let i = 0; i < 26; i++) {
    particles.push({
      x: rand() * VIEW_W,
      y: 60 + rand() * 380,
      vx: (rand() - 0.5) * 22,
      vy: (rand() - 0.5) * 12,
      len: 6 + rand() * 18,
      a: 0.15 + rand() * 0.35,
    });
  }

  // Two star layers for parallax depth, plus a faint nav grid.
  const stars = [];
  for (let i = 0; i < 170; i++) {
    stars.push({
      x: rand() * VIEW_W,
      y: rand() * VIEW_H,
      r: rand() < 0.85 ? 1 : 2,
      a: 0.25 + rand() * 0.65,
      layer: rand() < 0.5 ? 0 : 1,
    });
  }

  return { sites, rocks, depot, pickups, particles, stars, seed };
}

// Move the drifting things one fixed step. Rocks wrap at the edges of the
// belt band (y 320..520) so the belt stays in the lower playfield — the old
// band (40..460) teleported rocks spawned at y 460..520 straight to the top.
export function stepWorld(world, dt) {
  for (const rock of world.rocks) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.rot += rock.spin * dt;
    if (rock.x < -40) rock.x = VIEW_W + 40;
    if (rock.x > VIEW_W + 40) rock.x = -40;
    if (rock.y < 320) rock.y = 520;
    if (rock.y > 520) rock.y = 320;
  }
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < 0) p.x = VIEW_W;
    if (p.x > VIEW_W) p.x = 0;
    if (p.y < 50) p.y = 440;
    if (p.y > 450) p.y = 50;
  }
}

// Count the entities a screenshot shows, for the density check.
export function entityCount(world, ship) {
  let n = world.sites.length + world.rocks.length + world.pickups.filter((p) => !p.taken).length;
  if (!world.depot.used) n += 1;
  if (ship) n += 1;
  return n;
}
