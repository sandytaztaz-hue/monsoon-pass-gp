// MONSOON PASS GP — cars.js
// Player physics, rival AI, race positions, slipstream draft-boost
// and the MONSOON SURGE mechanic.
MPG.MAX_SPEED = MPG.SEG_LEN * 60; // 12000 units/s
MPG.ACCEL = MPG.MAX_SPEED / 4.2;
MPG.BRAKE = -MPG.MAX_SPEED * 0.9;
MPG.DECEL = -MPG.MAX_SPEED / 6;
MPG.OFFROAD_DECEL = -MPG.MAX_SPEED / 1.6;
MPG.CENTRIFUGAL = 0.32;

MPG.newRaceState = function (stageIdx, seed) {
  var track = MPG.buildTrack(stageIdx, seed);
  var cells = MPG.makeRainCells(stageIdx, seed);
  var rivals = [];
  for (var i = 1; i < 8; i++) {
    var d = MPG.DRIVERS[i];
    rivals.push({
      idx: i, name: d.name, short: d.short, color: d.color, dark: d.dark, style: d.style,
      z: (i * 900) + 2600 + (seed % 500), // staggered ahead at the start
      offset: (i % 3 - 1) * 0.45,
      speed: 0, topSpeed: MPG.MAX_SPEED * (0.82 + (i * 0.017) % 0.12),
      lap: 1, finished: false, finishTime: 0, wobble: (seed + i * 37) % 100 / 100
    });
  }
  return {
    stageIdx: stageIdx, seed: seed, track: track, cells: cells,
    rivals: rivals,
    player: {
      z: 0, x: 0, speed: 0, lap: 1, distance: 0,
      boost: 0.25, surge: 0, surgeTime: 0, draftTime: 0, draftChain: 0,
      drafting: false, inRainCell: false, fuel: 1, damage: 0, offroad: false
    },
    time: 0, raceOver: false, playerFinishTime: 0, playerPos: 8,
    stagePoints: [0, 0, 0, 0, 0, 0, 0, 0],
    finishedCount: 0, flash: 0, flashSeed: 0, fogNow: false,
    tickerIdx: 0, tickerT: 0, dialog: null, dialogT: 0,
    log: [], lastEvent: ''
  };
};

MPG.playerTopSpeed = function (upg) {
  var v = MPG.MAX_SPEED;
  if (upg.turbo) v *= 1.09;
  if (upg.aero) v *= 1.02;
  return v;
};

MPG.updateRace = function (st, dt, input, upg) {
  var p = st.player;
  var seg = st.track.segments[Math.floor(p.z / MPG.SEG_LEN) % st.track.count];
  var speedPct = p.speed / MPG.MAX_SPEED;
  var top = MPG.playerTopSpeed(upg);

  // Rain cell check: is the player inside a moving rain band?
  p.inRainCell = false;
  for (var c = 0; c < st.cells.length; c++) {
    var cell = st.cells[c];
    cell.z += cell.speed * dt;
    if (cell.z > st.track.length) cell.z -= st.track.length;
    var dz = (p.z - cell.z + st.track.length) % st.track.length;
    if (dz < cell.width) { p.inRainCell = true; break; }
  }
  var rainNow = MPG.STAGES[st.stageIdx].rain + (p.inRainCell ? 0.45 : 0);
  var grip = 1;
  if (rainNow > 0.5) grip = upg.wipers ? 0.92 : 0.78;
  if (rainNow > 0.9) grip = upg.wipers ? 0.85 : 0.66;
  top *= grip;
  st.fogNow = seg.fog;

  // Steering / speed
  var dx = dt * 2.4 * speedPct;
  var startZ = p.z;
  p.z += dt * p.speed;
  p.distance += dt * p.speed;
  if (input.left) p.x -= dx * (upg.aero ? 1.12 : 1);
  if (input.right) p.x += dx * (upg.aero ? 1.12 : 1);
  p.x -= dx * speedPct * seg.curve * MPG.CENTRIFUGAL * (upg.aero ? 0.82 : 1);
  if (input.up) p.speed += MPG.ACCEL * dt * (upg.turbo ? 1.12 : 1);
  else if (input.down) p.speed += MPG.BRAKE * dt * (upg.brakes ? 1.25 : 1);
  else p.speed += MPG.DECEL * dt;
  p.offroad = Math.abs(p.x) > 1;
  if (p.offroad) {
    if (p.speed > MPG.MAX_SPEED * 0.28) p.speed += MPG.OFFROAD_DECEL * dt;
    p.speed = Math.max(p.speed, MPG.MAX_SPEED * 0.28);
  }
  // Surge (nitro): Space when boost is full or a surge is armed.
  if (input.space && p.boost >= 1 && p.surgeTime <= 0) {
    p.surge = 1; p.surgeTime = upg.nitro ? 4.2 : 3.0; p.boost = 0;
    st.dialog = { who: 'PAK BUDI', text: MPG.BUDI_LINES.surge }; st.dialogT = 3;
    st.log.push('MONSOON SURGE fired on lap ' + p.lap + ' — full nitro through the spray.');
    MPG.audio.boost();
  }
  if (p.surgeTime > 0) {
    p.surgeTime -= dt;
    p.speed += MPG.ACCEL * 1.6 * dt;
    if (p.surgeTime <= 0) p.surge = 0;
  }
  p.speed = MPG.clamp(p.speed, 0, top * (p.surgeTime > 0 ? 1.45 : 1));

  // Fuel drains slowly, refills at the gantry.
  p.fuel -= dt * 0.004 * (0.5 + speedPct);
  if (p.fuel < 0.15) p.speed = Math.min(p.speed, top * 0.55);

  // Debris (rockfall, stage 5): hitting it costs speed + damage.
  if (seg.debris && Math.abs(p.x) < 0.9 && p.speed > 2000) {
    p.speed *= 0.55; p.damage += 1; seg.debris = false;
    st.dialog = { who: 'PAK BUDI', text: MPG.BUDI_LINES.rockfall }; st.dialogT = 3;
    st.log.push('Hit rockfall debris on stage 5 — damage ' + p.damage + '/3.');
    MPG.audio.crash();
    if (p.damage >= 3) { st.wrecked = true; st.raceOver = true; }
  }

  // Lap counting at the gantry.
  if (p.z >= st.track.length) {
    p.z -= st.track.length; p.lap += 1; p.fuel = 1;
    MPG.audio.chime();
    if (p.lap === 3) { st.dialog = { who: 'PAK BUDI', text: MPG.BUDI_LINES.lastlap }; st.dialogT = 3; }
    if (p.lap > 3) { MPG.finishRace(st, 0); }
  }
  st.time += dt;

  // --- Drafting: tuck behind a rival, fill the boost meter. ---
  p.drafting = false;
  var nearest = null, nearestDz = 1e9;
  for (var i = 0; i < st.rivals.length; i++) {
    var r = st.rivals[i];
    var dz = (r.z - p.z + st.track.length) % st.track.length;
    if (dz < 1600 && dz > 60 && Math.abs(r.offset - p.x) < 0.55 && dz < nearestDz) { nearest = r; nearestDz = dz; }
  }
  if (nearest) {
    p.drafting = true;
    var rate = 0.22 * (p.inRainCell ? 2 : 1) * (upg.nitro ? 1.25 : 1);
    p.boost = MPG.clamp(p.boost + rate * dt, 0, 1);
    p.draftTime += dt;
    if (p.draftTime > 3) {
      p.draftChain += 1; p.draftTime = 0;
      p.boost = MPG.clamp(p.boost + 0.25, 0, 1);
      if (p.draftChain >= 3) {
        p.boost = 1;
        st.dialog = { who: 'PAK BUDI', text: 'PAK BUDI: THREE DRAFTS — MONSOON SURGE IS READY! Hit SPACE!' };
        st.dialogT = 3;
        st.log.push('Draft chain x3 — Monsoon Surge armed.');
        MPG.audio.draftChime();
      } else {
        MPG.audio.draftChime();
      }
    }
  } else {
    p.draftTime = Math.max(0, p.draftTime - dt * 2);
    if (p.draftTime <= 0 && p.draftChain > 0 && p.speed < MPG.MAX_SPEED * 0.3) p.draftChain = 0;
  }

  // --- Rival AI ---
  for (var j = 0; j < st.rivals.length; j++) {
    var rv = st.rivals[j];
    if (rv.finished) continue;
    var rseg = st.track.segments[Math.floor(rv.z / MPG.SEG_LEN) % st.track.count];
    var rtop = rv.topSpeed;
    if (rv.style === 'rainfast' && rainNow > 0.5) rtop *= 1.06;
    if (rv.style === 'latebrake') rtop *= (Math.abs(rseg.curve) > 2 ? 1.04 : 0.99);
    if (rv.style === 'drifter') rtop *= (Math.abs(rseg.curve) > 1 ? 1.03 : 0.97);
    if (rv.style === 'blocker') rtop *= 0.985;
    if (rv.style === 'drafter') rtop *= 1.0;
    // Rain cells slow rivals without wipers too (they have none).
    if (p.inRainCell && rainNow > 0.9) rtop *= 0.94;
    // Rubber-band: keep the field close to the player.
    var gap = (rv.z - p.z + st.track.length) % st.track.length;
    if (gap > 9000) rtop *= 0.90; else if (gap < 400 && rv.z > p.z) rtop *= 1.05;
    if (rv.z < p.z && (p.z - rv.z) > 9000) rtop *= 1.08;
    rv.speed += (rtop - rv.speed) * Math.min(1, dt * 0.55);
    rv.z += dt * rv.speed;
    rv.offset += Math.sin(st.time * 0.7 + rv.wobble * 6) * dt * 0.12;
    if (rv.style === 'blocker' && Math.abs(rv.offset - p.x) < 0.8) rv.offset = MPG.clamp(rv.offset + (p.x > rv.offset ? 0.3 : -0.3) * dt, -0.9, 0.9);
    rv.offset = MPG.clamp(rv.offset, -0.95, 0.95);
    if (rv.z >= st.track.length) { rv.z -= st.track.length; rv.lap += 1; if (rv.lap > 3) { rv.finished = true; rv.finishTime = st.time; st.finishedCount++; } }
    // Bump: player runs into a rival from behind.
    var bdz = (rv.z - p.z + st.track.length) % st.track.length;
    if (bdz < 260 && bdz > 0 && Math.abs(rv.offset - p.x) < 0.5 && p.speed > rv.speed + 800) {
      p.speed = rv.speed * 0.92;
      st.lastEvent = 'bump';
      MPG.audio.bump();
    }
  }

  // Position by total distance (lap * track + z).
  var order = st.rivals.slice();
  order.push({ idx: 0, short: 'NADIA', lap: p.lap, z: p.z, finished: st.raceOver && !st.wrecked, finishTime: st.playerFinishTime || 0, total: 0 });
  order.forEach(function (o) { o.total = (o.lap - 1) * st.track.length + o.z; });
  order.sort(function (a, b) { return b.total - a.total; });
  for (var k = 0; k < order.length; k++) if (order[k].idx === 0) st.playerPos = k + 1;
  st.order = order;

  // Overtake / passed events -> dialog.
  if (st.prevPos !== undefined && st.playerPos < st.prevPos) {
    st.dialog = { who: 'SARI', text: MPG.SARI_LINES[Math.floor(Math.random() * MPG.SARI_LINES.length)] }; st.dialogT = 3;
    st.log.push('Overtake on lap ' + p.lap + ' — up to P' + st.playerPos + '.');
  } else if (st.prevPos !== undefined && st.playerPos > st.prevPos && st.playerPos <= 4) {
    st.dialog = { who: 'DIMAS', text: MPG.DIMAS_TAUNTS[Math.floor(Math.random() * MPG.DIMAS_TAUNTS.length)] }; st.dialogT = 3;
  }
  st.prevPos = st.playerPos;

  // Lightning on the storm stage.
  if (MPG.STAGES[st.stageIdx].bolt) {
    st.flash -= dt;
    if (st.flash <= 0 && Math.random() < dt * 0.12) { st.flash = 0.35; st.flashSeed = Math.floor(Math.random() * 1000); MPG.audio.thunder(); }
  }
  // Rain warning dialog when entering a cell.
  if (p.inRainCell && !st.wasInCell) {
    st.dialog = { who: 'PAK BUDI', text: MPG.BUDI_LINES.rain }; st.dialogT = 3;
    st.log.push('Drove through a rain cell — boost building twice as fast while drafting.');
  }
  st.wasInCell = p.inRainCell;
  if (st.dialogT > 0) st.dialogT -= dt; else st.dialog = null;
  st.tickerT += dt;
  if (st.tickerT > 6) { st.tickerT = 0; st.tickerIdx = (st.tickerIdx + 1) % MPG.RAKA_LINES.length; }
  MPG.audio.engine(speedPct, p.surgeTime > 0, rainNow);
};

MPG.finishRace = function (st, posOverride) {
  st.raceOver = true;
  st.playerFinishTime = st.time;
  st.finishedCount++;
  var order = st.order || [];
  var pts = [0, 0, 0, 0, 0, 0, 0, 0];
  for (var k = 0; k < order.length; k++) pts[order[k].idx] = MPG.POINTS[k];
  st.stagePoints = pts;
  st.dialog = { who: 'PAK BUDI', text: MPG.BUDI_LINES.finish }; st.dialogT = 4;
  MPG.audio.fanfare();
};
