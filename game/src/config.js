// HALCYON SURVEY — static configuration: the world, the sites, the rigs.
// One job: every number and name the game is tuned from, in one place.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FIXED_DT = 1 / 60;

export const GAME_NAME = 'HALCYON SURVEY';
export const SHIP_NAME = 'SS HALCYON';
export const RULE_LINE =
  'FUEL IS SCORE — EVERY LITRE LEFT AT THE END IS POINTS, FLY THRIFTY';

// Five survey sites. Each has its own look, its own discovery, and its own
// place on the map. Names are original to this game.
export const SITES = [
  {
    id: 'aurelia',
    name: 'AURELIA SHOALS',
    kind: 'ice',
    x: 210,
    y: 150,
    r: 52,
    find: 'FROZEN OCEAN UNDER THE ICE — MICROBIAL MATS',
    points: 1500,
  },
  {
    id: 'vesper',
    name: 'VESPER REEF',
    kind: 'crystal',
    x: 480,
    y: 105,
    r: 44,
    find: 'SINGING CRYSTALS — RESONANT LATTICE',
    points: 1500,
  },
  {
    id: 'cinder',
    name: 'CINDER HOLLOW',
    kind: 'desert',
    x: 830,
    y: 120,
    r: 48,
    find: 'LAVA TUBES MAPPED — SHELTER-GRADE CAVES',
    points: 1500,
  },
  {
    id: 'pale',
    name: 'PALE CHOIR',
    kind: 'storm',
    x: 985,
    y: 140,
    r: 46,
    find: 'ANCIENT STAR CHART RECOVERED',
    points: 1500,
  },
  {
    id: 'terminus',
    name: 'TERMINUS LIGHT',
    kind: 'ringed',
    x: 990,
    y: 300,
    r: 58,
    find: 'THE BEACON THAT ANSWERS BACK',
    points: 2500,
  },
];

// Twelve rigs. An anomaly lets the player take one; the rig multiplies the
// scan score. Only three are offered at a time.
export const RIGS = [
  { name: 'LONG LENS', text: 'SCAN RANGE +60%', mult: 2 },
  { name: 'GOLD TETHER', text: 'SCAN SPEED x2 WHILE MOVING', mult: 3 },
  { name: 'THRIFT BURNER', text: 'THRUST COSTS HALF FUEL', mult: 2 },
  { name: 'PLATED HULL', text: 'ROCK HITS HURT HALF', mult: 1 },
  { name: 'DEEP SCANNER', text: 'SITES PAY +500 EACH', mult: 2 },
  { name: 'ION SAIL', text: 'DRIFT WITHOUT BURNING FUEL', mult: 2 },
  { name: 'FLARE SHIELD', text: 'FLARES HURT HALF', mult: 1 },
  { name: 'MAGNET SCOOP', text: 'PICKUPS PULL FROM FAR', mult: 1 },
  { name: 'ECHO CHART', text: 'MINIMAP SHOWS ALL SITES', mult: 1 },
  { name: 'HOT LANCE', text: 'BREAK ROCKS FOR FUEL', mult: 2 },
  { name: 'QUIET DRIVE', text: 'SCAN NEVER BREAKS ON DRIFT', mult: 3 },
  { name: 'LUCKY SEVEN', text: 'EVERY 3RD SITE PAYS DOUBLE', mult: 2 },
];

// Tuning for the one rule: fuel is score, so thrust must cost.
export const TUNE = {
  thrustAccel: 150, // px/s^2 while thrusting
  thrustFuelPerSec: 2.6, // litres burned per second of thrust
  drag: 0.995, // velocity kept per tick
  maxSpeed: 260,
  scanRange: 150, // px from a site centre to scan
  scanSpeed: 0.11, // fraction per second while in range and slow
  scanMovePenalty: 0.45, // scan speed factor while drifting fast
  flarePeriodSec: 90, // seconds between solar flares
  flareDamage: 18, // hull lost if caught in the open
  rockDamage: 9, // hull lost per asteroid hit
  rockCooldownSec: 0.8, // grace after a rock hit: one contact, one hit
  rockPush: 64, // shove after a rock hit: clears the worst overlap (30+16)
  rockKick: 140, // velocity kick away from the rock, px/s
  magnetRange: 260, // MAGNET SCOOP pulls pickups inside this radius
  magnetPull: 150, // px/s a pickup drifts toward the ship
  hotLanceFuel: 4, // litres from a rock broken by HOT LANCE
  depotRefuel: 40, // litres from one depot visit
  fuelCellBonus: 6, // litres from a floating fuel cell
  scorePerFuelLeft: 100, // the rule: each litre left is 100 points
  scorePerSite: 1500,
};

export const SEED_DEFAULT = 20261204;
