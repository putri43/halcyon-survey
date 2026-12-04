// HALCYON SURVEY — the survey log and the book of the dead.
// One job: remember what was found, and why the last ships did not come home.
// Both are shown on screen: the log proves the exploration, the death book
// proves the stakes.

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatLogTime(seconds) {
  // Log timestamps read as mission elapsed time, HH:MM style.
  const total = Math.floor(seconds);
  const h = 11 + Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  return `[${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}]`;
}

// The death book: newest first, each death named by cause and place.
// Seeded so a fresh run always opens with the same three ghosts.
export function seedDeathBook() {
  return [
    { cause: 'ASTEROID', text: 'CLIPPED BY A ROCK AT CINDER HOLLOW', wave: 'RUN 41' },
    { cause: 'FLARE', text: 'CAUGHT IN THE OPEN — NO SHIELD', wave: 'RUN 38' },
    { cause: 'FUEL', text: 'RAN DRY 200M FROM THE DEPOT', wave: 'RUN 33' },
  ];
}

// Record a death in the book (newest first, keep three).
export function recordDeath(state, cause, text) {
  state.deaths.unshift({ cause, text, wave: `RUN ${state.runNo}` });
  state.deaths = state.deaths.slice(0, 3);
}
