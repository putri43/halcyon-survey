// HALCYON SURVEY — main: the game loop, input, and the shot hook.
// One job: run the game at a fixed 1/60 step, draw every frame, and stage
// a named screenshot scene when the URL asks for one (?shot=cover&seed=…).

import { VIEW_W, VIEW_H, FIXED_DT, SEED_DEFAULT, RIGS } from './config.js';
import { buildWorld } from './world.js';
import { newState, stepGame, takeRig } from './state.js';
import { drawPlayfield } from './render.js';
import {
  drawTopBar,
  drawMinimap,
  drawDiscoveryLog,
  drawBanner,
  drawBottomDeck,
  drawRigChoice,
  drawHangar,
  drawGameOver,
} from './hud.js';
import { stageShot } from './shots.js';
import { playScanTick, playDiscovery, playThrust, playAlarm, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || SEED_DEFAULT) || SEED_DEFAULT;

let world;
let state;
let staged = false;

if (shotName) {
  // Screenshot mode: stage the named scene, draw it once, flag ready.
  const stagedShot = stageShot(shotName, seed);
  world = stagedShot.world;
  state = stagedShot.state;
  staged = true;
  window.__shotReport = stagedShot.report;
} else {
  world = buildWorld(seed);
  state = newState(seed);
  state.mode = 'hangar';
}

// Play-test handle: inert unless ?debug=1. Lets a driver read live state
// (ship, sites, rig offer) while still steering with real key events.
if (params.get('debug') === '1') {
  window.__game = {
    get state() { return state; },
    get world() { return world; },
  };
}

// --- input ---------------------------------------------------------------

const keys = { up: false, down: false, left: false, right: false };

function readInput() {
  return { ...keys };
}

window.addEventListener('keydown', (e) => {
  unlockAudio();
  const k = e.key.toLowerCase();
  if (k === 'arrowup' || k === 'w') keys.up = true;
  if (k === 'arrowdown' || k === 's') keys.down = true;
  if (k === 'arrowleft' || k === 'a') keys.left = true;
  if (k === 'arrowright' || k === 'd') keys.right = true;
  if (k === 'enter' && state.mode === 'hangar') state.mode = 'fly';
  if (k === 'r' && (state.mode === 'over' || state.mode === 'win')) restart();
  if (state.mode === 'rig' && ['1', '2', '3'].includes(k)) {
    const rig = state.rigChoices[Number(k) - 1];
    if (rig) takeRig(state, rig);
  }
  // E takes the first offered rig — the manual says "E — TAKE RIG".
  if (k === 'e' && state.mode === 'rig' && state.rigChoices.length) {
    takeRig(state, state.rigChoices[0]);
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'arrowup' || k === 'w') keys.up = false;
  if (k === 'arrowdown' || k === 's') keys.down = false;
  if (k === 'arrowleft' || k === 'a') keys.left = false;
  if (k === 'arrowright' || k === 'd') keys.right = false;
});

function restart() {
  world = buildWorld(seed);
  state = newState(seed);
  state.mode = 'fly';
}

// --- draw ------------------------------------------------------------------

function draw() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawPlayfield(ctx, world, state);
  drawTopBar(ctx, state);
  drawMinimap(ctx, world, state);
  drawDiscoveryLog(ctx, state);
  if (state.mode === 'fly') drawBanner(ctx, state);
  drawBottomDeck(ctx, world, state);
  if (state.mode === 'rig') drawRigChoice(ctx, state);
  if (state.mode === 'hangar') drawHangar(ctx, state);
  if (state.mode === 'over' || state.mode === 'win') drawGameOver(ctx, state);
}

// --- loop ------------------------------------------------------------------

let acc = 0;
let last = performance.now();
let prevSites = 0;
let prevScan = 0;
let tickCount = 0;

function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!staged) {
    acc += elapsed;
    while (acc >= FIXED_DT) {
      acc -= FIXED_DT;
      tickCount++;
      const before = state.scanTarget ? state.scanTarget.scan : 0;
      stepGame(state, world, readInput(), FIXED_DT);
      if (state.ship.thrusting && tickCount % 12 === 0) playThrust();
      if (state.scanTarget && state.scanTarget.scan > before && tickCount % 30 === 0) playScanTick();
      if (state.sitesDone > prevSites) {
        playDiscovery();
        prevSites = state.sitesDone;
      }
      if (state.pendingRig && state.mode === 'fly') {
        // Offer three rigs by seed when an anomaly is logged.
        const pool = [...RIGS];
        const picks = [];
        let s = state.seed + state.sitesDone * 31 + Math.floor(state.clock);
        for (let i = 0; i < 3; i++) {
          s = (s * 1103515245 + 12345) & 0x7fffffff;
          picks.push(pool.splice(s % pool.length, 1)[0]);
        }
        state.rigChoices = picks;
        state.mode = 'rig';
      }
      if (state.flareIn < 5 && state.flareIn > 4.9) playAlarm();
      prevScan = before;
    }
  }
  draw();
  if (staged) {
    window.__shotReady = true;
    return; // one deterministic frame is the screenshot
  }
  requestAnimationFrame(frame);
}

draw();
if (staged) {
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}
