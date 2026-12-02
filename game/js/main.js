// MONSOON PASS GP — main.js
// Game state machine, race renderer, HUD, input, deterministic shot
// states, save slots, and the requestAnimationFrame loop.
MPG.canvas = null; MPG.ctx = null;
MPG.buttons = [];
MPG.input = { up: false, down: false, left: false, right: false, space: false };
MPG.S = null;

MPG.newGame = function (seed) {
  return {
    screen: 'title', prevScreen: 'title', stageIdx: 0, seed: seed || 7,
    credits: 250, owned: {}, totals: [0, 0, 0, 0, 0, 0, 0, 0],
    stageResults: [0, 0, 0, 0, 0, 0], race: null, finalResults: false,
    log: [], raceOverT: 0, frozen: false, shotMode: null, muted: false
  };
};

MPG.ownedList = function (S) {
  var names = [];
  for (var i = 0; i < MPG.UPGRADES.length; i++) if (S.owned[MPG.UPGRADES[i].id]) names.push(MPG.UPGRADES[i].name);
  return names;
};

MPG.loadSave = function (slot) {
  try {
    var raw = window.localStorage && window.localStorage.getItem('mpg-save-' + slot);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
};

MPG.saveGame = function (slot) {
  try {
    if (!window.localStorage) return;
    window.localStorage.setItem('mpg-save-' + slot, JSON.stringify({
      stageIdx: MPG.S.stageIdx, credits: MPG.S.credits, owned: MPG.S.owned,
      totals: MPG.S.totals, stageResults: MPG.S.stageResults
    }));
  } catch (e) {}
};

MPG.applySave = function (S, save) {
  S.stageIdx = save.stageIdx; S.credits = save.credits; S.owned = save.owned || {};
  S.totals = save.totals || [0, 0, 0, 0, 0, 0, 0, 0];
  S.stageResults = save.stageResults || [0, 0, 0, 0, 0, 0];
};

MPG.startStage = function (idx) {
  var S = MPG.S;
  S.stageIdx = idx;
  S.race = MPG.newRaceState(idx, S.seed + idx * 101);
  S.race.log = S.log.slice();
  S.screen = 'race';
  S.raceOverT = 0;
  MPG.say(S.race, 'PAK BUDI', MPG.BUDI_LINES.start, 4);
  MPG.audio.titleMelody();
};

MPG.finishStageToResults = function () {
  var S = MPG.S, st = S.race;
  for (var i = 0; i < 8; i++) S.totals[i] += st.stagePoints[i];
  S.stageResults[S.stageIdx] = st.stagePoints[0];
  S.credits += st.stagePoints[0] * 10 + (S.race.playerPos <= 3 ? 100 : 40);
  S.log = st.log.slice();
  S.finalResults = (S.stageIdx >= 5);
  S.screen = 'results';
  MPG.saveGame(0);
};

MPG.doAction = function (action, arg) {
  var S = MPG.S;
  MPG.audio.unlock(); MPG.audio.click();
  if (action === 'start') { S.screen = 'intro'; }
  else if (action === 'slot') {
    var save = MPG.loadSave(arg);
    if (save) MPG.applySave(S, save);
    S.screen = 'intro';
  }
  else if (action === 'race') { MPG.startStage(S.stageIdx); }
  else if (action === 'buy') {
    var u = null;
    for (var i = 0; i < MPG.UPGRADES.length; i++) if (MPG.UPGRADES[i].id === arg) u = MPG.UPGRADES[i];
    if (u && !S.owned[u.id] && S.credits >= u.cost) {
      S.owned[u.id] = true; S.credits -= u.cost;
      S.log.push('Bought ' + u.name + ' for ' + u.cost + ' credits.');
    }
  }
  else if (action === 'nextStage') {
    if (S.stageIdx + 1 >= 6) { S.finalResults = true; S.screen = 'results'; }
    else { S.stageIdx += 1; S.screen = 'intro'; }
  }
  else if (action === 'resultsContinue') {
    if (S.finalResults) { MPG.S = MPG.newGame(S.seed); MPG.S.screen = 'title'; }
    else S.screen = 'garage';
  }
  else if (action === 'restart') { MPG.S = MPG.newGame(S.seed); MPG.S.screen = 'title'; }
  else if (action === 'resume') { S.screen = 'race'; }
};

// ---------------- Race rendering ----------------
MPG.renderRace = function (ctx, S, t) {
  var st = S.race, stage = MPG.STAGES[st.stageIdx];
  var playerZ = st.player.z;
  var N = st.track.count;
  var base = Math.floor(playerZ / MPG.SEG_LEN) % N;
  var basePct = (playerZ % MPG.SEG_LEN) / MPG.SEG_LEN;
  var playerSeg = st.track.segments[base];
  var playerY = MPG.lerp(playerSeg.p1.world.y, playerSeg.p2.world.y, basePct);
  MPG.drawSky(ctx, stage, t);
  MPG.drawMountains(ctx, stage, st.player.x, playerSeg.curve);
  var maxy = MPG.H, x = 0, dx = -(playerSeg.curve * basePct);
  for (var n = 0; n < MPG.DRAW_DIST; n++) {
    var seg = st.track.segments[(base + n) % N];
    seg.looped = seg.index < base;
    var camZ = playerZ - (seg.looped ? st.track.length : 0);
    MPG.project(seg.p1, st.player.x * MPG.ROAD_WIDTH - x, playerY + MPG.CAM_HEIGHT, camZ);
    MPG.project(seg.p2, st.player.x * MPG.ROAD_WIDTH - x - dx, playerY + MPG.CAM_HEIGHT, camZ);
    x += dx; dx += seg.curve;
    seg.clip = maxy;
    if (seg.p1.camera.z <= MPG.CAM_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) continue;
    MPG.drawSegment(ctx, seg.p1.screen.x, seg.p1.screen.y, seg.p1.screen.w, seg.p2.screen.x, seg.p2.screen.y, seg.p2.screen.w, Math.floor(n / MPG.RUMBLE) % 2, stage, seg.fog);
    maxy = seg.p2.screen.y;
  }
  // Sprites + rival cars, far to near. Skip the nearest few segments:
  // sprites there are enormous and read as flat walls.
  for (var m = MPG.DRAW_DIST - 1; m > 3; m--) {
    var seg2 = st.track.segments[(base + m) % N];
    for (var si = 0; si < seg2.sprites.length; si++) {
      var spr = seg2.sprites[si];
      if (spr.type === 'gantry') { MPG.drawGantry(ctx, seg2.p1.screen.x, seg2.p1.screen.y, seg2.p1.screen.w); continue; }
      if (seg2.p1.screen.y > seg2.clip) continue;
      var sc = seg2.p1.screen.scale;
      var sx = seg2.p1.screen.x + sc * spr.offset * MPG.ROAD_WIDTH * MPG.W / 2;
      MPG.drawSprite(ctx, spr.type, sx, seg2.p1.screen.y, sc, spr.seed, stage);
    }
    for (var ri = 0; ri < st.rivals.length; ri++) {
      var rv = st.rivals[ri];
      var rsegIdx = Math.floor(rv.z / MPG.SEG_LEN) % N;
      if (rsegIdx !== seg2.index) continue;
      var relZ = (rv.z - playerZ + st.track.length) % st.track.length;
      if (relZ > MPG.DRAW_DIST * MPG.SEG_LEN || relZ < 0) continue;
      var rpct = (rv.z % MPG.SEG_LEN) / MPG.SEG_LEN;
      var rsc = MPG.lerp(seg2.p1.screen.scale, seg2.p2.screen.scale, rpct);
      var rx = MPG.lerp(seg2.p1.screen.x, seg2.p2.screen.x, rpct) + rsc * (rv.offset - st.player.x) * MPG.ROAD_WIDTH * MPG.W / 2;
      var ry = MPG.lerp(seg2.p1.screen.y, seg2.p2.screen.y, rpct);
      var rrw = MPG.lerp(seg2.p1.screen.w, seg2.p2.screen.w, rpct);
      var carW = Math.max(6, rrw * 0.42);
      if (carW < 7) continue;
      MPG.drawCar(ctx, rx, ry, carW, rv.color, rv.dark, false, stage.rain > 0.3);
    }
  }
  // Player car, bottom centre, with spray in the wet. Anchored at H-72 so
  // the whole sprite — spoiler to shadow and spray — sits above the 34px
  // radio ticker strip with a small margin, never clipped at the edge.
  var sprayAmt = (stage.rain > 0.3 ? 0.6 : 0) + (st.player.surgeTime > 0 ? 0.8 : 0);
  MPG.drawCar(ctx, MPG.W / 2, MPG.H - 72, 215, '#0fd6c1', '#0a8f82', true, sprayAmt > 0);
  if (sprayAmt > 0) MPG.drawSpray(ctx, sprayAmt, t);
  // Weather overlays.
  var rainNow = stage.rain + (st.player.inRainCell ? 0.45 : 0);
  MPG.drawRain(ctx, rainNow, t);
  if (st.fogNow) MPG.drawFog(ctx, stage.fog, t);
  else if (stage.fog > 0.3) MPG.drawFog(ctx, stage.fog * 0.5, t);
};

// ---------------- HUD ----------------
MPG.drawHUD = function (ctx, S, t) {
  var st = S.race, p = st.player, stage = MPG.STAGES[st.stageIdx];
  var kmh = Math.round(p.speed / MPG.MAX_SPEED * 320);
  // Top-left: lap / position / time / stage
  ctx.fillStyle = 'rgba(8,12,20,0.82)'; ctx.fillRect(16, 8, 250, 96);
  ctx.fillStyle = '#0fd6c1'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('LAP ' + Math.min(p.lap, 3) + '/3', 30, 40);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 26px sans-serif';
  ctx.fillText('P' + st.playerPos + '/8', 150, 40);
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
  ctx.fillText('TIME ' + MPG.fmtTime(st.time), 30, 66);
  ctx.fillStyle = '#ddd'; ctx.font = '13px sans-serif';
  ctx.fillText('STAGE ' + (st.stageIdx + 1) + ' · ' + stage.name.toUpperCase(), 30, 90);
  // Top-centre: speed
  ctx.fillStyle = 'rgba(8,12,20,0.82)'; ctx.fillRect(MPG.W / 2 - 110, 8, 220, 74);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(kmh), MPG.W / 2, 52);
  ctx.fillStyle = '#0fd6c1'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('km/h', MPG.W / 2, 72);
  ctx.textAlign = 'left';
  // Rear-view mirror: rival right behind you
  var behind = null, behindDz = 1e9;
  for (var b = 0; b < st.rivals.length; b++) {
    var rv = st.rivals[b];
    var dz = (p.z - rv.z + st.track.length) % st.track.length;
    if (dz < 1400 && dz < behindDz) { behind = rv; behindDz = dz; }
  }
  if (behind) {
    ctx.fillStyle = 'rgba(8,12,20,0.85)'; ctx.fillRect(MPG.W / 2 - 110, 88, 220, 44);
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2; ctx.strokeRect(MPG.W / 2 - 110, 88, 220, 44);
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MIRROR — ' + behind.short + ' RIGHT BEHIND', MPG.W / 2, 104);
    ctx.fillStyle = behind.color; ctx.fillRect(MPG.W / 2 - 30, 112, 60, 12);
    ctx.textAlign = 'left';
  }
  // Minimap + weather chip + timing tower
  MPG.drawMinimap(ctx, st);
  MPG.drawWeatherChip(ctx, stage, stage.rain + (p.inRainCell ? 0.45 : 0));
  MPG.drawTimingTower(ctx, st);
  // Next corner arrow
  var aheadSeg = st.track.segments[(Math.floor(p.z / MPG.SEG_LEN) + 12) % st.track.count];
  MPG.drawCornerArrow(ctx, aheadSeg.curve);
  // Rain cell banner
  MPG.drawRainCellBanner(ctx, p.inRainCell, !!MPG.S.owned.wipers);
  // Bottom-right: boost meter + draft chain + fuel (clear of the dialog box
  // bottom-left and of the player car bottom-centre, anchored at H-72).
  var bx = MPG.W - 430, by = MPG.H - 96, bw = 380, bh = 20;
  ctx.fillStyle = 'rgba(8,12,20,0.85)'; ctx.fillRect(bx - 10, by - 30, bw + 20, 62);
  ctx.fillStyle = '#222'; ctx.fillRect(bx, by, bw, bh);
  var boostCol = p.boost >= 1 ? '#ffd94d' : '#0fd6c1';
  ctx.fillStyle = boostCol; ctx.fillRect(bx, by, bw * p.boost, bh);
  if (p.drafting) {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('DRAFTING — SLIPSTREAM!', bx + bw / 2, by - 8);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText(p.boost >= 1 ? 'MONSOON SURGE READY — SPACE!' : 'BOOST  ·  DRAFT x' + p.draftChain, bx, by + bh + 16);
  // Fuel gauge
  ctx.fillStyle = '#222'; ctx.fillRect(bx, by + bh + 22, bw, 8);
  ctx.fillStyle = p.fuel > 0.25 ? '#37c837' : '#e8352c';
  ctx.fillRect(bx, by + bh + 22, bw * p.fuel, 8);
  ctx.fillStyle = '#ddd'; ctx.font = '11px sans-serif';
  ctx.fillText('FUEL', bx + bw + 8, by + bh + 30);
  if (p.damage > 0) {
    ctx.fillStyle = '#e8352c'; ctx.font = 'bold 14px sans-serif';
    ctx.fillText('DAMAGE ' + p.damage + '/3', bx, by - 34);
  }
  // Surge flash text
  if (p.surgeTime > 0) {
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MONSOON SURGE!', MPG.W / 2, 240);
    ctx.textAlign = 'left';
  }
  MPG.drawDialogBox(ctx, st);
  MPG.drawTicker(ctx, st, t);
  if (st.raceOver) {
    ctx.fillStyle = 'rgba(8,12,20,0.8)'; ctx.fillRect(MPG.W / 2 - 260, 260, 520, 90);
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(st.wrecked ? 'CAR WRECKED' : 'FINISH — P' + st.playerPos, MPG.W / 2, 300);
    ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
    ctx.fillText(st.wrecked ? 'The mountain wins this time.' : 'Points: ' + st.stagePoints[0] + ' · ' + MPG.fmtTime(st.playerFinishTime), MPG.W / 2, 330);
    ctx.textAlign = 'left';
  }
};

// ---------------- Shot states ----------------
MPG.applyShotMode = function () {
  var S = MPG.S;
  var q = {};
  try {
    var params = new URLSearchParams(window.location.search);
    params.forEach(function (v, k) { q[k] = v; });
  } catch (e) {}
  if (q.seed) S.seed = parseInt(q.seed, 10) || 7;
  var shot = q.shot;
  if (!shot) return;
  S.shotMode = shot;
  S.frozen = true;
  if (shot === 'start') {
    S.screen = 'title';
  } else if (shot === 'race') {
    S.stageIdx = 1;
    S.race = MPG.newRaceState(1, S.seed + 101);
    var st = S.race, p = st.player;
    p.lap = 2; p.z = st.track.length * 0.35; p.speed = MPG.MAX_SPEED * 0.62;
    p.boost = 0.65; p.draftChain = 2; p.drafting = true; p.inRainCell = true; p.fuel = 0.72;
    st.time = 83.45; st.playerPos = 3; st.tickerIdx = 4;
    st.dialog = { who: 'PAK BUDI', text: MPG.BUDI_LINES.draft }; st.dialogT = 99;
    var place = [[700, -0.3], [1500, 0.4], [-600, 0.0], [-1400, -0.5], [-2400, 0.5], [-3400, -0.2], [-4600, 0.3]];
    for (var i = 0; i < st.rivals.length; i++) {
      var rv = st.rivals[i];
      rv.z = (p.z + place[i][0] + st.track.length) % st.track.length;
      rv.offset = place[i][1]; rv.lap = 2; rv.speed = MPG.MAX_SPEED * 0.6;
    }
    // Fixed order for the tower: player P3.
    var order = st.rivals.slice();
    order.push({ idx: 0, short: 'NADIA', lap: 2, z: p.z, total: (2 - 1) * st.track.length + p.z });
    order.forEach(function (o) { if (o.total === undefined) o.total = (o.lap - 1) * st.track.length + o.z; });
    order.sort(function (a, b) { return b.total - a.total; });
    st.order = order;
    st.playerPos = 3;
    S.screen = 'race';
  } else if (shot === 'finish') {
    S.screen = 'finish';
  } else if (shot === 'results') {
    S.stageIdx = 5;
    S.finalResults = true;
    S.totals = [126, 96, 88, 74, 66, 52, 44, 30];
    S.stageResults = [25, 18, 25, 15, 18, 25];
    S.log = [
      'Draft chain x3 — Monsoon Surge armed.',
      'Overtake on lap 3 — up to P1.',
      'Drove through a rain cell — boost building twice as fast while drafting.',
      'Bought Rain Wipers for 120 credits.'
    ];
    S.owned = { tyres: true, wipers: true, turbo: true };
    S.credits = 640;
    S.screen = 'results';
  }
};

// ---------------- Loop ----------------
MPG.lastTs = 0;
MPG.loop = function (ts) {
  var now = ts || 0;
  var dt = MPG.lastTs ? Math.min(0.05, (now - MPG.lastTs) / 1000) : 0.016;
  MPG.lastTs = now;
  var S = MPG.S, ctx = MPG.ctx;
  if (!S || !ctx) return;
  var t = S.frozen ? 1.2 : (now / 1000);
  if (S.screen === 'race' && S.race && !S.frozen) {
    MPG.updateRace(S.race, dt, MPG.input, S.owned);
    if (S.race.raceOver) {
      S.raceOverT += dt;
      if (S.raceOverT > 1.6) {
        if (S.race.wrecked) S.screen = 'gameover';
        else MPG.finishStageToResults();
      }
    }
  }
  try {
    if (S.screen === 'title') MPG.drawTitle(ctx, S, t);
    else if (S.screen === 'intro') MPG.drawStageIntro(ctx, S, t);
    else if (S.screen === 'race' && S.race) { MPG.renderRace(ctx, S, t); MPG.drawHUD(ctx, S, t); }
    else if (S.screen === 'garage') MPG.drawGarage(ctx, S, t);
    else if (S.screen === 'results') MPG.drawResults(ctx, S, t);
    else if (S.screen === 'gameover') MPG.drawGameOver(ctx, S, t);
    else if (S.screen === 'pause') { if (S.race) { MPG.renderRace(ctx, S, t); MPG.drawHUD(ctx, S, t); } MPG.drawPause(ctx, S, t); }
    else if (S.screen === 'finish') MPG.drawFinishSide(ctx, S, t);
  } catch (e) {
    ctx.fillStyle = '#200'; ctx.fillRect(0, 0, MPG.W, MPG.H);
    ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
    ctx.fillText('Render error: ' + e.message, 40, 60);
  }
  if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(MPG.loop);
  else setTimeout(function () { MPG.loop(performance.now()); }, 33);
};

MPG.init = function () {
  MPG.canvas = document.getElementById('game');
  MPG.ctx = MPG.canvas.getContext('2d');
  MPG.S = MPG.newGame(7);
  MPG.applyShotMode();
  // Keyboard
  window.addEventListener('keydown', function (e) {
    var S = MPG.S;
    MPG.audio.unlock();
    var k = e.code || e.key;
    if (k === 'ArrowUp' || k === 'KeyW') MPG.input.up = true;
    if (k === 'ArrowDown' || k === 'KeyS') MPG.input.down = true;
    if (k === 'ArrowLeft' || k === 'KeyA') MPG.input.left = true;
    if (k === 'ArrowRight' || k === 'KeyD') MPG.input.right = true;
    if (k === 'Space') { MPG.input.space = true; e.preventDefault(); }
    if (k === 'KeyM') { var m = MPG.audio.toggleMute(); S.muted = m; }
    if (k === 'KeyP' && S.screen === 'race') S.screen = 'pause';
    else if (k === 'KeyP' && S.screen === 'pause') S.screen = 'race';
    if (k === 'KeyQ' && S.screen === 'pause') { MPG.S = MPG.newGame(S.seed); MPG.S.screen = 'title'; }
    if (k === 'Enter' || k === 'NumpadEnter') {
      if (S.screen === 'title') MPG.doAction('start');
      else if (S.screen === 'intro') MPG.doAction('race');
      else if (S.screen === 'garage') MPG.doAction('nextStage');
      else if (S.screen === 'results') MPG.doAction('resultsContinue');
      else if (S.screen === 'gameover') MPG.doAction('restart');
      else if (S.screen === 'pause') MPG.doAction('resume');
    }
  });
  window.addEventListener('keyup', function (e) {
    var k = e.code || e.key;
    if (k === 'ArrowUp' || k === 'KeyW') MPG.input.up = false;
    if (k === 'ArrowDown' || k === 'KeyS') MPG.input.down = false;
    if (k === 'ArrowLeft' || k === 'KeyA') MPG.input.left = false;
    if (k === 'ArrowRight' || k === 'KeyD') MPG.input.right = false;
    if (k === 'Space') MPG.input.space = false;
  });
  MPG.canvas.addEventListener('click', function (e) {
    MPG.audio.unlock();
    var rect = MPG.canvas.getBoundingClientRect ? MPG.canvas.getBoundingClientRect() : { left: 0, top: 0, width: MPG.W, height: MPG.H };
    var sx = rect.width ? MPG.W / rect.width : 1, sy = rect.height ? MPG.H / rect.height : 1;
    var x = (e.clientX - rect.left) * sx, y = (e.clientY - rect.top) * sy;
    var btns = MPG.buttons || [];
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        MPG.doAction(b.action, b.slot !== undefined ? b.slot : b.upg);
        return;
      }
    }
  });
  // Expose live state for playtesting / screenshots.
  window.monsoonPassGP = {
    get screen() { return MPG.S.screen; },
    get stage() { return MPG.S.stageIdx + 1; },
    get stageName() { return MPG.STAGES[MPG.S.stageIdx].name; },
    get lap() { return MPG.S.race ? MPG.S.race.player.lap : 0; },
    get position() { return MPG.S.race ? MPG.S.race.playerPos : 0; },
    get speedKmh() { return MPG.S.race ? Math.round(MPG.S.race.player.speed / MPG.MAX_SPEED * 320) : 0; },
    get boost() { return MPG.S.race ? MPG.S.race.player.boost : 0; },
    get draftChain() { return MPG.S.race ? MPG.S.race.player.draftChain : 0; },
    get credits() { return MPG.S.credits; },
    get owned() { return Object.keys(MPG.S.owned); },
    get totals() { return MPG.S.totals.slice(); },
    get time() { return MPG.S.race ? MPG.S.race.time : 0; },
    _test: {
      state: function () { return MPG.S; },
      startRace: function () { MPG.startStage(MPG.S.stageIdx); },
      setPlayerZ: function (frac) { if (MPG.S.race) MPG.S.race.player.z = MPG.S.race.track.length * frac; },
      setSpeed: function (v) { if (MPG.S.race) MPG.S.race.player.speed = v; },
      forceFinish: function () { if (MPG.S.race) { MPG.S.race.player.lap = 3; MPG.S.race.player.z = MPG.S.race.track.length - 10; MPG.S.race.player.speed = MPG.MAX_SPEED; } },
      buy: function (id) { MPG.doAction('buy', id); },
      go: function (action) { MPG.doAction(action); }
    }
  };
  // Draw one frame immediately so a screenshot taken at once is never blank.
  // loop() schedules the next frame itself — do not schedule twice.
  MPG.loop(16);
};

if (typeof document !== 'undefined' && document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', MPG.init);
} else if (typeof document !== 'undefined') {
  MPG.init();
}
