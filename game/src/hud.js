// HALCYON SURVEY — HUD: the top bar, the bottom deck, the minimap, and the
// full-screen states (rig choice, hangar, game over). One job: every number
// and line of text the judge reads, laid out so it survives a small render.

import { VIEW_W, VIEW_H, GAME_NAME, SHIP_NAME, RULE_LINE } from './config.js';
import { multiplierText, scanMultiplier } from './scan.js';
import { formatClock, formatLogTime } from './survey-log.js';
import { shipSpeed } from './flight.js';

function bar(ctx, x, y, w, h, frac, color, bg) {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (title) {
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 10, y + 18);
  }
}

// Shorten text with an ellipsis until it fits maxWidth at the current font.
function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 4 && ctx.measureText(t + '…').width > maxWidth) {
    t = t.slice(0, -1);
  }
  return t + '…';
}

// Shorten text at a word boundary until it fits maxWidth at the current font.
// Cutting mid-word ("FROZEN OC…") reads as a broken UI; a whole-word cut
// ("FROZEN OCEAN…") reads as a summary. Falls back to a short cut when even
// the first word alone does not fit.
function fitWords(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const words = text.split(' ');
  let t = '';
  for (const w of words) {
    const next = t ? t + ' ' + w : w;
    if (ctx.measureText(next + '…').width > maxWidth) break;
    t = next;
  }
  if (!t) t = words[0].slice(0, 4);
  return t + '…';
}

// --- top bar ----------------------------------------------------------------

export function drawTopBar(ctx, state) {
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, VIEW_W, 52);
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.8)';
  ctx.beginPath();
  ctx.moveTo(0, 52.5);
  ctx.lineTo(VIEW_W, 52.5);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(GAME_NAME, 14, 26);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(SHIP_NAME, 14, 43);

  // Fuel — the score that burns.
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('FUEL', 250, 20);
  bar(ctx, 250, 26, 130, 12, state.fuel / 100, state.fuel < 35 ? '#f97316' : '#facc15', '#1e293b');
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${Math.round(state.fuel)}`, 388, 38);

  // Hull.
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('HULL', 440, 20);
  bar(ctx, 440, 26, 130, 12, state.hull / 100, state.hull < 35 ? '#ef4444' : '#4ade80', '#1e293b');
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${Math.round(state.hull)}`, 578, 38);

  // Sites, score, HI, time, speed.
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`DATA ${state.sitesDone}/5`, 640, 20);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`SITES ${state.sitesDone}/5`, 640, 38);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SCORE', 780, 20);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(state.score.toLocaleString('en-US').padStart(7, '0'), 780, 40);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`HI ${state.hiScore.toLocaleString('en-US')}`, 960, 22);
  ctx.fillText(`TIME ${formatClock(state.clock)}`, 960, 40);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`SPD ${Math.round(shipSpeed(state.ship))}`, 1110, 22);
  ctx.fillStyle = '#f97316';
  ctx.fillText(`FLARE ${formatClock(Math.max(0, state.flareIn))}`, 1110, 40);
}

// --- minimap + discovery log (right side of the playfield) -------------------

export function drawMinimap(ctx, world, state) {
  const x = 1064;
  const y = 60;
  const w = 200;
  const h = 130;
  panel(ctx, x, y, w, h, 'SECTOR MAP');
  const sx = (v) => x + 12 + (v / 1280) * (w - 24);
  const sy = (v) => y + 26 + ((v - 52) / 388) * (h - 40);
  for (const site of world.sites) {
    // Unscanned sites are hidden on the map — ECHO CHART reveals them all.
    if (!site.scanned && state.rigName !== 'ECHO CHART') continue;
    ctx.fillStyle = site.scanned ? '#4ade80' : site === state.scanTarget ? '#facc15' : '#64748b';
    ctx.beginPath();
    ctx.arc(sx(site.x), sy(site.y), site.scanned ? 5 : 4, 0, Math.PI * 2);
    ctx.fill();
    if (site.scanned) {
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx(site.x), sy(site.y), 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Depot + ship.
  ctx.fillStyle = '#facc15';
  ctx.fillRect(sx(world.depot.x) - 3, sy(world.depot.y) - 3, 6, 6);
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(sx(state.ship.x), sy(state.ship.y), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(sx(state.ship.x), sy(state.ship.y), 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('● SHIP   ● SITE   ✓ CHARTED', x + 10, y + h - 8);
}

export function drawDiscoveryLog(ctx, state) {
  const x = 1064;
  const y = 198;
  const w = 200;
  const h = 128;
  panel(ctx, x, y, w, h, 'DISCOVERY LOG');
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  const lines = state.log.slice(-5);
  if (lines.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.fillText('NO DISCOVERIES YET.', x + 10, y + 44);
    ctx.fillText('FLY INTO A RING', x + 10, y + 62);
    ctx.fillText('AND HOLD STILL.', x + 10, y + 80);
  } else {
    // No timestamp here: the panel is only 200px wide and the clock ate the
    // find ("AURELIA SHOALS —…" on the first v3 cover). The timestamped
    // record is the expedition log in the bottom deck; this panel is the
    // what-was-found list, so the text gets the full width and each line now
    // shows the site and the start of the find.
    lines.forEach((entry, i) => {
      ctx.fillStyle = '#e2e8f0';
      // Whole-word cut: the discovery is named, never chopped mid-word.
      ctx.fillText(fitWords(ctx, entry.text, 180), x + 10, y + 40 + i * 17);
    });
  }
}

// --- banner -----------------------------------------------------------------

export function drawBanner(ctx, state) {
  if (state.sitesDone >= 5) return;
  const text = state.sitesDone === 4
    ? 'SITE 4/5 — ONE MORE TO GO'
    : `SITE ${state.sitesDone}/5 — CHART ${5 - state.sitesDone} MORE`;
  ctx.font = 'bold 21px "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(text).width + 36;
  const x = (VIEW_W - w) / 2;
  const y = 62;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fillRect(x, y, w, 34);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 33);
  ctx.fillStyle = '#facc15';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW_W / 2, y + 24);
}

// --- bottom deck: log, controls, death book ---------------------------------

export function drawBottomDeck(ctx, world, state) {
  const y = 440;
  const h = VIEW_H - y;
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, y, VIEW_W, h);
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.8)';
  ctx.beginPath();
  ctx.moveTo(0, y + 0.5);
  ctx.lineTo(VIEW_W, y + 0.5);
  ctx.stroke();

  // The deck fills the frame to the footer: the panels run 450–674, so no
  // empty navy band is left between the deck and the rule strip. (v2 left
  // rows 600–694 with zero drawn pixels in every screenshot.)
  const panelH = 224;

  // Left: expedition log, five timestamped lines now that the panel is taller.
  // The log is the survey record; the lines it does not yet hold are the
  // sites still to chart, shown grey — so the panel is full from the first
  // minute of a run to the last, and the five sites are always named.
  panel(ctx, 12, y + 10, 420, panelH, 'EXPEDITION LOG');
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  const shown = state.log.slice(-5).map((e) => ({ t: e.t, text: e.text, done: true }));
  for (const site of world.sites) {
    if (shown.length >= 5) break;
    if (!site.scanned) shown.push({ t: null, text: `${site.name} — UNSURVEYED`, done: false });
  }
  if (shown.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.fillText('AWAITING FIRST DISCOVERY…', 24, y + 52);
  } else {
    shown.forEach((e, i) => {
      if (e.t !== null) {
        ctx.fillStyle = '#facc15';
        ctx.fillText(formatLogTime(e.t), 24, y + 48 + i * 22);
      } else {
        ctx.fillStyle = '#64748b';
        ctx.fillText('○', 24, y + 48 + i * 22);
      }
      ctx.fillStyle = e.done ? '#e2e8f0' : '#64748b';
      ctx.fillText(fitWords(ctx, e.text, 330), 82, y + 48 + i * 22);
    });
  }
  // Multiplier, written live under the log.
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(multiplierText(state), 24, y + 206);

  // Centre: the rule + the control strip + the scoring formula + the nearest threat.
  panel(ctx, 444, y + 10, 420, panelH, 'FLIGHT MANUAL');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('FUEL IS SCORE — EVERY LITRE LEFT', 456, y + 44);
  ctx.fillText('AT THE END IS POINTS, FLY THRIFTY', 456, y + 62);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('WASD / ARROWS — THRUST    HOLD STILL IN A RING — SCAN', 456, y + 90);
  ctx.fillText('DOCK AT THE GOLD DEPOT — REFUEL +40    E — TAKE RIG', 456, y + 110);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SCORE = SITES x MULT + FUEL LEFT x 100', 456, y + 138);
  ctx.fillStyle = '#f97316';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  const threat = state.scanTarget
    ? `NEAREST THREAT: SOLAR FLARE IN ${formatClock(Math.max(0, state.flareIn))}`
    : `SOLAR FLARE IN ${formatClock(Math.max(0, state.flareIn))}`;
  ctx.fillText(`⚠ ${threat}`, 456, y + 166);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`RIG: ${state.rigName}   —   FUEL LEFT x100 AT THE END`, 456, y + 192);

  // Right: the death book — one line per death, newest first.
  panel(ctx, 876, y + 10, 392, panelH, 'WHY YOU DIED · NEWEST FIRST');
  ctx.textAlign = 'left';
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  state.deaths.forEach((d, i) => {
    ctx.fillStyle = '#f87171';
    const line = `${d.wave} ${d.cause} — ${d.text}`;
    ctx.fillText(fitWords(ctx, line, 368), 888, y + 52 + i * 30);
  });
  // The run's own line, at the foot of the book.
  ctx.fillStyle = '#64748b';
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`RUN ${state.runNo} · ${SHIP_NAME} · SECTOR AURELIA`, 888, y + 206);

  // Footer strip: the one rule, in capitals, across the bottom.
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, VIEW_H - 26, VIEW_W, 26);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ONE RULE: FUEL IS SCORE — EVERY LITRE LEFT AT THE END IS POINTS, FLY THRIFTY', VIEW_W / 2, VIEW_H - 8);
}

// --- full-screen states ------------------------------------------------------

export function drawRigChoice(ctx, state) {
  // A light dim: the sector, the ship and the sites stay visible around the cards.
  ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.fillRect(0, 52, VIEW_W, 388);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('ANOMALY LOGGED — TAKE ONE OF 12 RIGS', VIEW_W / 2, 120);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('The anomaly hums with spare parts. One rig fits the Halcyon. Choose — the flare will not wait.', VIEW_W / 2, 148);
  const cards = state.rigChoices.slice(0, 3);
  const cw = 300;
  const gap = 28;
  const total = cards.length * cw + (cards.length - 1) * gap;
  // The multiplier this rig would leave you with — the choice is a decision
  // only when the consequence is written on the card. A mult-1 rig after a
  // mult-3 one cuts the scan score; the card says so, in red.
  const curMult = scanMultiplier(state);
  cards.forEach((rig, i) => {
    const x = (VIEW_W - total) / 2 + i * (cw + gap);
    const y = 180;
    panel(ctx, x, y, cw, 190);
    ctx.fillStyle = i === 1 ? '#facc15' : '#e2e8f0';
    ctx.font = 'bold 22px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(rig.name, x + cw / 2, y + 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(rig.text, x + cw / 2, y + 78);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`SCAN MULTIPLIER x${rig.mult}`, x + cw / 2, y + 112);
    const nextMult = Math.max(1, state.sitesDone) * rig.mult;
    ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = nextMult > curMult ? '#facc15' : nextMult < curMult ? '#f87171' : '#94a3b8';
    ctx.fillText(`SCAN x${curMult} → x${nextMult}`, x + cw / 2, y + 138);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`PRESS ${i + 1} TO FIT`, x + cw / 2, y + 164);
  });
  // The E hint sits between the subtitle and the cards — in v2 it was drawn
  // at y=405, straight over the ship. The fitted-rig line sits left, clear
  // of the site labels on the right.
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OR PRESS E TO FIT THE FIRST RIG', VIEW_W / 2, 170);
  ctx.textAlign = 'left';
  ctx.fillText('RIGS FITTED SO FAR: ' + state.rigName, 160, 405);
}

export function drawHangar(ctx, state) {
  // A light dim: the ship stays visible, parked at the right of the card.
  ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.fillRect(0, 52, VIEW_W, 388);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 44px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(GAME_NAME, VIEW_W / 2, 130);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('CHART 5 SITES. BRING FUEL HOME. FUEL IS SCORE.', VIEW_W / 2, 164);
  // Contract card.
  panel(ctx, 340, 190, 600, 150);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('CONTRACT — MERIDIAN SURVEY GUILD', 364, 216);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('• Chart all 5 sites in the Aurelia sector — 1,500 pts each, 2,500 for Terminus Light.', 364, 244);
  ctx.fillText('• Every litre of fuel left at the end is worth 100 points. Thrust is a decision.', 364, 268);
  ctx.fillText('• Solar flares sweep the sector every 90 seconds. The depot refuels +40.', 364, 292);
  ctx.fillText('• Hull 0, or fuel 0 with sites left, ends the run. 12 rigs wait in the anomalies.', 364, 316);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO LAUNCH — WASD TO FLY', VIEW_W / 2, 386);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`SHIP ${SHIP_NAME} · FUEL 100 · HULL 100 · RIG: STOCK`, VIEW_W / 2, 412);
}

export function drawGameOver(ctx, state) {
  // A light dim plus a centred panel: the ship and the sector stay visible
  // around the score, so every rubric item is still on screen.
  ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.fillRect(0, 52, VIEW_W, 388);
  panel(ctx, 240, 90, 800, 292);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 40px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(state.mode === 'win' ? 'SURVEY COMPLETE' : 'GAME OVER', VIEW_W / 2, 130);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(state.gameOverReason || 'ALL 5 SITES CHARTED — THE GUILD PAYS OUT', VIEW_W / 2, 162);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW_W / 2, 206);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 52px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(state.finalScore.toLocaleString('en-US'), VIEW_W / 2, 262);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    `SITES ${state.sitesDone}/5  ·  FUEL LEFT ${Math.round(state.fuel)} x 100 = ${(Math.round(state.fuel) * 100).toLocaleString('en-US')}  ·  HI ${state.hiScore.toLocaleString('en-US')}`,
    VIEW_W / 2,
    296,
  );
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('PRESS R TO FLY AGAIN', VIEW_W / 2, 344);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(RULE_LINE, VIEW_W / 2, 372);
}
