// HALCYON SURVEY — render: everything the eye sees in the playfield.
// One job: draw the sector on a 1280x720 canvas with procedural art only.
// No image files, no network: gradients, arcs, polygons and glow.

import { VIEW_W } from './config.js';
import { shipSpeed } from './flight.js';

// --- background -----------------------------------------------------------

function drawBackground(ctx, world, state) {
  // Deep-space wash: near-black blue with a violet nebula and a teal one.
  const g = ctx.createLinearGradient(0, 0, 0, 440);
  g.addColorStop(0, '#05070f');
  g.addColorStop(0.6, '#0a0d24');
  g.addColorStop(1, '#120e2a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 52, VIEW_W, 388);

  nebula(ctx, 220, 150, 260, 'rgba(124, 58, 237, 0.20)');
  nebula(ctx, 980, 110, 300, 'rgba(45, 212, 191, 0.12)');
  nebula(ctx, 640, 330, 320, 'rgba(234, 88, 12, 0.10)');

  // Faint nav grid.
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 80; x < VIEW_W; x += 80) { ctx.moveTo(x, 52); ctx.lineTo(x, 440); }
  for (let y = 52; y < 440; y += 64) { ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); }
  ctx.stroke();

  // Stars, two parallax layers.
  for (const s of world.stars) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = s.layer === 0 ? '#cbd5e1' : '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Dust streaks drifting across the sector.
  ctx.lineWidth = 1;
  for (const p of world.particles) {
    ctx.strokeStyle = `rgba(165, 243, 252, ${p.a})`;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 0.4, p.y - p.vy * 0.4);
    ctx.stroke();
  }
}

function nebula(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// --- planets / sites ------------------------------------------------------

const SITE_COLORS = {
  ice: ['#7dd3fc', '#0ea5e9', '#e0f2fe'],
  crystal: ['#f0abfc', '#c026d3', '#fdf4ff'],
  desert: ['#fdba74', '#ea580c', '#ffedd5'],
  storm: ['#fde047', '#ca8a04', '#fefce8'],
  ringed: ['#c4b5fd', '#7c3aed', '#ede9fe'],
};

function drawSite(ctx, site, state) {
  const [c1, c2, c3] = SITE_COLORS[site.kind];
  // Atmosphere halo.
  const halo = ctx.createRadialGradient(site.x, site.y, site.r * 0.7, site.x, site.y, site.r * 1.7);
  halo.addColorStop(0, c1 + '55');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(site.x, site.y, site.r * 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Body.
  const body = ctx.createRadialGradient(site.x - site.r * 0.3, site.y - site.r * 0.3, site.r * 0.1, site.x, site.y, site.r);
  body.addColorStop(0, c3);
  body.addColorStop(0.45, c1);
  body.addColorStop(1, c2);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(site.x, site.y, site.r, 0, Math.PI * 2);
  ctx.fill();

  // Bands / features per kind.
  ctx.save();
  ctx.beginPath();
  ctx.arc(site.x, site.y, site.r, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  if (site.kind === 'ice' || site.kind === 'storm' || site.kind === 'ringed') {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(site.x, site.y + i * site.r * 0.32, site.r * 0.95, site.r * 0.16, 0.12, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (site.kind === 'crystal') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.6;
      const px = site.x + Math.cos(a) * site.r * 0.55;
      const py = site.y + Math.sin(a) * site.r * 0.55;
      ctx.beginPath();
      ctx.moveTo(px, py - 9);
      ctx.lineTo(px + 6, py + 6);
      ctx.lineTo(px - 6, py + 6);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (site.kind === 'desert') {
    ctx.fillStyle = 'rgba(120, 53, 15, 0.35)';
    ctx.beginPath();
    ctx.arc(site.x + site.r * 0.3, site.y + site.r * 0.25, site.r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(site.x - site.r * 0.35, site.y - site.r * 0.3, site.r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Ring for the ringed world.
  if (site.kind === 'ringed') {
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(site.x, site.y, site.r * 1.65, site.r * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(237, 233, 254, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(site.x, site.y, site.r * 1.85, site.r * 0.5, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Survey ring: dashed scan circle, gold while scanning, green when done.
  const ringR = site.r + 26;
  ctx.setLineDash([8, 7]);
  ctx.lineWidth = 2;
  if (site.scanned) {
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)';
    ctx.beginPath();
    ctx.arc(site.x, site.y, ringR, 0, Math.PI * 2);
    ctx.stroke();
    // Check mark.
    ctx.setLineDash([]);
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(site.x - 12, site.y);
    ctx.lineTo(site.x - 3, site.y + 9);
    ctx.lineTo(site.x + 14, site.y - 10);
    ctx.stroke();
  } else if (state.scanTarget === site) {
    // Gold progress arc + percentage.
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.beginPath();
    ctx.arc(site.x, site.y, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(site.x, site.y, ringR, -Math.PI / 2, -Math.PI / 2 + site.scan * Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // The percentage is drawn in a separate pass after the ship (see
    // drawScanPercent): here the label sat under the ship's nose and read
    // "CANNING 75%" on the cover shot. The tether stays here, under the ship.
    // Tether: dashed gold line from ship to site.
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(state.ship.x, state.ship.y);
    ctx.lineTo(site.x, site.y);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.beginPath();
    ctx.arc(site.x, site.y, ringR, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Site label — hidden in the hangar, where the title and contract card
  // would cover it; the planets themselves stay visible.
  if (state.mode !== 'hangar') {
    ctx.fillStyle = site.scanned ? '#4ade80' : '#e2e8f0';
    ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(site.name, site.x, site.y + ringR + 18);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
    ctx.font = '11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(site.scanned ? 'CHARTED ✓' : 'UNSURVEYED', site.x, site.y + ringR + 34);
  }
}

// --- rocks, depot, pickups -------------------------------------------------

function drawRock(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.rot);
  const g = ctx.createRadialGradient(-rock.r * 0.3, -rock.r * 0.3, rock.r * 0.1, 0, 0, rock.r);
  g.addColorStop(0, '#a8a29e');
  g.addColorStop(1, '#44403c');
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i < rock.verts; i++) {
    const a = (i / rock.verts) * Math.PI * 2;
    const rr = rock.r * (0.78 + 0.22 * Math.abs(Math.sin(rock.seed + i * 2.7)));
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(214, 211, 209, 0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawDepot(ctx, depot, state) {
  const pulse = 0.75 + 0.25 * Math.sin(state.clock * 2.4);
  const glow = ctx.createRadialGradient(depot.x, depot.y, 4, depot.x, depot.y, 74 * pulse);
  glow.addColorStop(0, 'rgba(250, 204, 21, 0.5)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(depot.x, depot.y, 74 * pulse, 0, Math.PI * 2);
  ctx.fill();
  // Station: hexagon hub + two tanks + beacon.
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    const px = depot.x + Math.cos(a) * 20;
    const py = depot.y + Math.sin(a) * 20;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(depot.x, depot.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(depot.x - 34, depot.y - 8, 12, 16);
  ctx.fillRect(depot.x + 22, depot.y - 8, 12, 16);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(depot.used ? 'DEPOT — EMPTY' : 'FUEL DEPOT +40', depot.x, depot.y + 38);
}

function drawPickup(ctx, p) {
  if (p.taken) return;
  const color = p.kind === 'fuel' ? '#facc15' : '#38bdf8';
  const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 26);
  glow.addColorStop(0, color + 'aa');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.kind === 'fuel' ? 'F' : 'D', p.x, p.y + 4);
}

// --- the ship ---------------------------------------------------------------

function drawShip(ctx, ship, state) {
  // Wake: fading cyan trail of past positions.
  if (ship.trail.length > 1) {
    for (let i = 1; i < ship.trail.length; i++) {
      const a = (i / ship.trail.length) * 0.75;
      ctx.strokeStyle = `rgba(34, 211, 238, ${a})`;
      ctx.lineWidth = 1.5 + (i / ship.trail.length) * 6;
      ctx.beginPath();
      ctx.moveTo(ship.trail[i - 1].x, ship.trail[i - 1].y);
      ctx.lineTo(ship.trail[i].x, ship.trail[i].y);
      ctx.stroke();
    }
  }

  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);

  // Engine glow while thrusting.
  if (ship.thrusting) {
    const flame = ctx.createRadialGradient(0, 34, 2, 0, 44, 34);
    flame.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
    flame.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
    flame.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(0, 44, 12, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Faint shield ring.
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();

  // Hull: a long survey hull, ~90px nose to tail.
  const hull = ctx.createLinearGradient(0, -46, 0, 46);
  hull.addColorStop(0, '#f8fafc');
  hull.addColorStop(0.5, '#94a3b8');
  hull.addColorStop(1, '#475569');
  ctx.fillStyle = hull;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(13, -18);
  ctx.lineTo(20, 18);
  ctx.lineTo(10, 42);
  ctx.lineTo(-10, 42);
  ctx.lineTo(-20, 18);
  ctx.lineTo(-13, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cockpit canopy.
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.ellipse(0, -22, 7, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0e7490';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Survey dish + side pods.
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, 6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#64748b';
  ctx.fillRect(-26, 8, 8, 22);
  ctx.fillRect(18, 8, 8, 22);

  // Engine nozzles.
  ctx.fillStyle = '#f97316';
  ctx.fillRect(-9, 40, 7, 7);
  ctx.fillRect(2, 40, 7, 7);
  ctx.restore();

  // Speed readout tag under the ship, kept inside the playfield.
  ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SPD ${Math.round(shipSpeed(ship))}`, ship.x, Math.min(ship.y + 74, 432));
}

// --- popups + flare ---------------------------------------------------------

function drawPopups(ctx, state) {
  ctx.textAlign = 'center';
  for (const p of state.popups) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}

function drawFlareWash(ctx, state) {
  if (state.flareFlash <= 0) return;
  ctx.fillStyle = `rgba(249, 115, 22, ${state.flareFlash * 0.16})`;
  ctx.fillRect(0, 52, VIEW_W, 388);
}

// Scan progress, drawn after the ship so the label sits on top of the scene
// and is never covered by the ship's nose. It rides the tether midpoint,
// nudged toward the site so the pill clears the ship.
function drawScanPercent(ctx, world, state) {
  const site = state.scanTarget;
  if (!site || site.scanned) return;
  const pct = Math.round(site.scan * 100);
  if (pct <= 0) return;
  const dx = site.x - state.ship.x;
  const dy = site.y - state.ship.y;
  const dist = Math.hypot(dx, dy) || 1;
  const midX = (state.ship.x + site.x) / 2 + (dx / dist) * 40;
  const midY = (state.ship.y + site.y) / 2 - 12 + (dy / dist) * 40;
  const scanText = `SCANNING ${pct}%`;
  ctx.font = 'bold 17px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(scanText).width;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  ctx.fillRect(midX - tw / 2 - 10, midY - 17, tw + 20, 24);
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(midX - tw / 2 - 10, midY - 17, tw + 20, 24);
  ctx.fillStyle = '#facc15';
  ctx.fillText(scanText, midX, midY);
}

// --- the whole playfield ----------------------------------------------------

export function drawPlayfield(ctx, world, state) {
  drawBackground(ctx, world, state);
  for (const site of world.sites) drawSite(ctx, site, state);
  drawDepot(ctx, world.depot, state);
  for (const p of world.pickups) drawPickup(ctx, p);
  for (const rock of world.rocks) drawRock(ctx, rock);
  if (state.ship.alive) drawShip(ctx, state.ship, state);
  drawScanPercent(ctx, world, state);
  drawPopups(ctx, state);
  drawFlareWash(ctx, state);
}
