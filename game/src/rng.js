// HALCYON SURVEY — seeded random numbers (mulberry32).
// One tiny job: deterministic randomness so every screenshot render is
// identical run after run. No Date.now(), no Math.random() in game code.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an integer in [min, max] from a seeded stream.
export function pickInt(rand, min, max) {
  return min + Math.floor(rand() * (max - min + 1));
}

// Pick one item from an array with a seeded stream.
export function pickOne(rand, items) {
  return items[Math.floor(rand() * items.length)];
}
