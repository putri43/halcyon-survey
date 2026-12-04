// HALCYON SURVEY — audio: tiny WebAudio bleeps, synthesised, no files.
// One job: make the scan answer and the discovery land. Silent until the
// player first interacts, as browsers require.

let ctx = null;

function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function blip(freq, dur, type, gain) {
  const ac = audioCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Audio is garnish; a failure here must never break the game.
  }
}

export function playScanTick() {
  blip(880, 0.06, 'sine', 0.04);
}

export function playDiscovery() {
  blip(523, 0.12, 'triangle', 0.08);
  setTimeout(() => blip(784, 0.18, 'triangle', 0.08), 110);
}

export function playThrust() {
  blip(120, 0.08, 'sawtooth', 0.02);
}

export function playAlarm() {
  blip(220, 0.25, 'square', 0.05);
}

export function unlockAudio() {
  audioCtx();
}
