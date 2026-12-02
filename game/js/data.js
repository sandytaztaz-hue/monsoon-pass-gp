// MONSOON PASS GP — data.js
// All static game data: drivers, stages, upgrades, dialog lines, points.
// No code from any other game; written from the brief.
var MPG = MPG || {};
MPG.W = 1280; MPG.H = 720;

MPG.POINTS = [25, 18, 15, 12, 10, 8, 6, 4];

MPG.DRIVERS = [
  { name: 'Nadia "Monsoon" Prasetyo', short: 'NADIA', color: '#0fd6c1', dark: '#0a8f82', style: 'player',   note: 'You — rain specialist, fearless in the wet.' },
  { name: 'Dimas "Thunder" Hartono',  short: 'DIMAS', color: '#e8352c', dark: '#8f1d16', style: 'latebrake', note: 'Brakes late, dives inside, taunts on the radio.' },
  { name: 'Sari "Comet" Lestari',     short: 'SARI',  color: '#f5b301', dark: '#9c7200', style: 'clean',    note: 'Clean lines, congratulates a fair overtake.' },
  { name: 'Rizky "Drift" Maulana',    short: 'RIZKY', color: '#8b5cf6', dark: '#4c2a9e', style: 'drifter',  note: 'Slides the tail through every hairpin.' },
  { name: 'Dewi "Mist" Anggraini',    short: 'DEWI',  color: '#e8f1ff', dark: '#7d93b5', style: 'rainfast', note: 'Fastest car on the grid when it rains.' },
  { name: 'Andi "Blocker" Wijaya',    short: 'ANDI',  color: '#ff7a1a', dark: '#a34a00', style: 'blocker',  note: 'Sits on the racing line and will not move.' },
  { name: 'Putri "Storm" Kartika',    short: 'PUTRI', color: '#ff4d9d', dark: '#a3255f', style: 'rainfast', note: 'Storm-stage hunter, loves the downpour.' },
  { name: 'Joko "Rocket" Santoso',    short: 'JOKO',  color: '#37c837', dark: '#1c6b1c', style: 'drafter',  note: 'Lives in the slipstream, pounces on straights.' }
];

MPG.STAGES = [
  { name: 'Coastal Hairpins',    place: 'South Coast',   weather: 'Sunset · Clear',    rain: 0.00, fog: 0.00, night: false, bolt: false,
    sky: ['#ff9a3d', '#ff5e62', '#7a2d8f'], mtn: ['#5b2a6e', '#3c1c50'], ground: '#3f7a4a', road: '#4a4a52', grass: '#57a05a', rival: 'Dimas "Thunder" Hartono' },
  { name: 'Jungle Switchbacks',  place: 'Rainforest Belt', weather: 'Day · Drizzle',  rain: 0.35, fog: 0.05, night: false, bolt: false,
    sky: ['#9fd8e8', '#cfeef5', '#e8f7ee'], mtn: ['#2f6b4a', '#1e4d33'], ground: '#2e7d46', road: '#454550', grass: '#2f9e4f', rival: 'Rizky "Drift" Maulana' },
  { name: 'Tea Terrace Climb',   place: 'Highland Terraces', weather: 'Morning · Fog', rain: 0.15, fog: 0.55, night: false, bolt: false,
    sky: ['#f7e8c8', '#e8d9a8', '#cfe0b8'], mtn: ['#6b8f5a', '#4a6b3e'], ground: '#7a9a52', road: '#4e4e58', grass: '#8fbf6a', rival: 'Sari "Comet" Lestari' },
  { name: 'Cloud Forest',        place: 'Cloud Line',    weather: 'Rain',              rain: 0.65, fog: 0.30, night: false, bolt: false,
    sky: ['#7d9bb5', '#a8bfcc', '#c9d8de'], mtn: ['#33506b', '#22384c'], ground: '#2f5d43', road: '#3e3e48', grass: '#3e7d55', rival: 'Dewi "Mist" Anggraini' },
  { name: 'Storm Summit',        place: 'The Summit',    weather: 'Monsoon · Night Lightning', rain: 1.00, fog: 0.20, night: true, bolt: true,
    sky: ['#0c1030', '#1c2450', '#3a2a5e'], mtn: ['#141a38', '#0a0e24'], ground: '#1d2b3a', road: '#33333e', grass: '#24443a', rival: 'Putri "Storm" Kartika' },
  { name: 'Volcano Descent',     place: 'Volcano Side',  weather: 'Dusk · Dry',        rain: 0.00, fog: 0.00, night: false, bolt: false,
    sky: ['#ff7e47', '#c94b6d', '#5e2a63'], mtn: ['#4a2333', '#2c1420'], ground: '#6b4a35', road: '#4a4a52', grass: '#8a6a4a', rival: 'Joko "Rocket" Santoso' }
];

MPG.UPGRADES = [
  { id: 'tyres',  name: 'Racing Tyres',  cost: 150, desc: '+grip in rain, faster corners',        icon: 'tyre' },
  { id: 'turbo',  name: 'Turbo Engine',  cost: 300, desc: '+18 km/h top speed',                  icon: 'turbo' },
  { id: 'aero',   name: 'Aero Kit',      cost: 250, desc: '+downforce, less slide on curves',    icon: 'aero' },
  { id: 'brakes', name: 'Carbon Brakes', cost: 200, desc: 'brake later, keep more speed',        icon: 'brakes' },
  { id: 'wipers', name: 'Rain Wipers',   cost: 120, desc: 'see through rain cells, grip in rain', icon: 'wipers' },
  { id: 'nitro',  name: 'Nitro Tank',    cost: 280, desc: 'bigger boost meter, longer surge',     icon: 'nitro' }
];

MPG.RAKA_LINES = [
  'RAKA: Nadia tucks into the slipstream — the crowd is on its feet!',
  'RAKA: Thunder Hartono brakes impossibly late into the hairpin!',
  'RAKA: Rain cell sweeping across the pass — wipers on, everyone!',
  'RAKA: Comet Lestari holds the clean line through the terraces.',
  'RAKA: DRAFT CHAIN building — two in a row, can she make it three?',
  'RAKA: Lightning over the summit! The storm stage is living up to its name.',
  'RAKA: Rocket Santoso is glued to the gearbox ahead — slipstream city!',
  'RAKA: Mist Anggraini is flying in the wet, as only she can.',
  'RAKA: The volcano descent — one mistake and the mountain wins.',
  'RAKA: MONSOON SURGE! Nadia launches out of the spray like a rocket!',
  'RAKA: The timing tower is shuffling — gaps under a second at the front!',
  'RAKA: Tyre stacks rattling as the field threads the mountain gate.'
];

MPG.BUDI_LINES = {
  start:   'PAK BUDI: Easy on the cold tyres, Nadia. Warm them up first lap.',
  rain:    'PAK BUDI: Rain cell ahead! Lift early, brake straight, trust the wipers.',
  draft:   'PAK BUDI: Stay tucked in — one more draft and the surge is yours.',
  surge:   'PAK BUDI: SURGE! Go go go — full throttle through the spray!',
  overtake:'PAK BUDI: Clean pass! That is how we do it. Keep it tidy.',
  passed:  'PAK BUDI: He got you back. Do not chase him — wait for the straight.',
  lastlap: 'PAK BUDI: Last lap, Nadia. Everything you have. Everything.',
  finish:  'PAK BUDI: That is the flag! Bring her home, champion.',
  rockfall:'PAK BUDI: ROCKFALL WARNING! Debris on the road — dodge, do not brake hard!'
};

MPG.DIMAS_TAUNTS = [
  'DIMAS: Too slow, Monsoon! My grandmother brakes later than you!',
  'DIMAS: Is that a race car or a taxi? Move aside!',
  'DIMAS: Thunder does not wait for anyone, Nadia!'
];
MPG.SARI_LINES = [
  'SARI: Clean overtake, Nadia. Respect. See you at the next corner.',
  'SARI: Beautiful line through there. You earned that one.'
];
MPG.AYU_QUOTES = {
  good: 'MS. AYU (SCOUT): "That storm-stage drive was the best I have seen all season. My team wants to talk."',
  mid:  'MS. AYU (SCOUT): "Solid pace, Nadia. One more season of this and the pro teams will come calling."',
  low:  'MS. AYU (SCOUT): "The speed is there, but the consistency is not. Come back when the mountain fears you."'
};

// mulberry32 — small deterministic RNG, seeded per stage / shot.
MPG.rng = function (seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
MPG.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
MPG.lerp = function (a, b, t) { return a + (b - a) * t; };
MPG.easeIn = function (a, b, p) { return a + (b - a) * p * p; };
MPG.easeInOut = function (a, b, p) { return a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + 0.5); };
MPG.fmtTime = function (s) {
  var m = Math.floor(s / 60), sec = s - m * 60;
  return (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec.toFixed(2);
};
