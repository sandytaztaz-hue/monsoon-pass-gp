// MONSOON PASS GP — screens.js
// Title (garage), stage intro, garage/shop, results, game over, pause,
// and the side-on finish scene. All canvas-drawn, all buttons clickable.
MPG.gradeFor = function (pts) {
  if (pts >= 120) return 'S';
  if (pts >= 100) return 'A';
  if (pts >= 80) return 'B';
  if (pts >= 60) return 'C';
  return 'D';
};

MPG.drawPerson = function (ctx, x, y, s, skin, shirt, cap, hair) {
  // Simple standing person: legs, body, arms, head, cap or hair.
  ctx.fillStyle = '#22242c';
  ctx.fillRect(x - 16 * s, y - 52 * s, 12 * s, 52 * s);
  ctx.fillRect(x + 4 * s, y - 52 * s, 12 * s, 52 * s);
  ctx.fillStyle = shirt;
  ctx.fillRect(x - 22 * s, y - 108 * s, 44 * s, 58 * s);
  ctx.fillStyle = skin;
  ctx.fillRect(x - 26 * s, y - 100 * s, 7 * s, 34 * s);
  ctx.fillRect(x + 19 * s, y - 100 * s, 7 * s, 34 * s);
  ctx.beginPath(); ctx.arc(x, y - 126 * s, 20 * s, 0, Math.PI * 2); ctx.fill();
  if (cap) {
    ctx.fillStyle = cap;
    ctx.beginPath(); ctx.arc(x, y - 132 * s, 20 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - 20 * s, y - 134 * s, 40 * s, 6 * s);
  } else if (hair) {
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.arc(x, y - 130 * s, 20 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.fillRect(x - 20 * s, y - 132 * s, 6 * s, 26 * s);
    ctx.fillRect(x + 14 * s, y - 132 * s, 6 * s, 26 * s);
  }
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(x - 7 * s, y - 126 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 7 * s, y - 126 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
};

MPG.drawTitle = function (ctx, S, t) {
  var g = ctx.createLinearGradient(0, 0, 0, MPG.H);
  g.addColorStop(0, '#3a2a18'); g.addColorStop(0.6, '#5a3d22'); g.addColorStop(1, '#2a1e12');
  ctx.fillStyle = g; ctx.fillRect(0, 0, MPG.W, MPG.H);
  // Warm garage lamps
  ctx.fillStyle = 'rgba(255,210,120,0.20)';
  ctx.beginPath(); ctx.moveTo(300, 0); ctx.lineTo(180, MPG.H); ctx.lineTo(420, MPG.H); ctx.lineTo(360, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(900, 0); ctx.lineTo(820, MPG.H); ctx.lineTo(1000, MPG.H); ctx.closePath(); ctx.fill();
  // Floor
  ctx.fillStyle = '#241a10'; ctx.fillRect(0, 560, MPG.W, 160);
  ctx.fillStyle = 'rgba(255,210,120,0.12)'; ctx.fillRect(0, 560, MPG.W, 6);
  // Championship map on the wall (top-right)
  ctx.fillStyle = '#f5ead2'; ctx.fillRect(880, 30, 360, 190);
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.strokeRect(880, 30, 360, 190);
  ctx.fillStyle = '#5a3d22'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('CHAMPIONSHIP MAP — 6 STAGES', 898, 56);
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3; ctx.beginPath();
  var mapPts = [[905, 190], [960, 150], [1020, 165], [1080, 120], [1140, 135], [1215, 85]];
  for (var m = 0; m < mapPts.length; m++) { if (m === 0) ctx.moveTo(mapPts[m][0], mapPts[m][1]); else ctx.lineTo(mapPts[m][0], mapPts[m][1]); }
  ctx.stroke();
  for (var s = 0; s < 6; s++) {
    ctx.fillStyle = s === 0 ? '#e8352c' : '#0f7ad6';
    ctx.beginPath(); ctx.arc(mapPts[s][0], mapPts[s][1], s === 0 ? 8 : 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#5a3d22'; ctx.font = '11px sans-serif';
  ctx.fillText('COAST → SUMMIT → VOLCANO', 898, 208);
  // Title block (top-left)
  ctx.fillStyle = '#0fd6c1'; ctx.font = 'bold 64px sans-serif';
  ctx.fillText('MONSOON', 48, 110);
  ctx.fillStyle = '#ffd94d'; ctx.fillText('PASS GP', 48, 178);
  ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
  ctx.fillText('6 stages · 8 drivers · 3 laps · 1 storm', 50, 212);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 17px sans-serif';
  ctx.fillText('NADIA "MONSOON" PRASETYO vs THE MOUNTAIN', 50, 244);
  // Car on the lift (centre-right, clear of the start button)
  ctx.fillStyle = '#3a3a42'; ctx.fillRect(760, 470, 360, 16);
  ctx.fillStyle = '#55555e'; ctx.fillRect(780, 486, 24, 74); ctx.fillRect(1076, 486, 24, 74);
  MPG.drawCarSide(ctx, 940, 470, 320, '#0fd6c1', '#0a8f82', 'NADIA');
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('No. 7 — MONSOON RACING', 940, 512);
  // Crew: Pak Budi left of the car, Nadia far right
  MPG.drawPerson(ctx, 700, 560, 1.05, '#c98d5f', '#e8e8e8', '#0f7ad6', null);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PAK BUDI', 700, 592);
  ctx.fillStyle = '#ffd94d'; ctx.font = '13px sans-serif';
  ctx.fillText('"Tyres warm, radio on."', 700, 612);
  MPG.drawPerson(ctx, 1190, 560, 1.05, '#e8b98a', '#0fd6c1', null, '#1a1a1a');
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('NADIA', 1190, 592);
  ctx.fillStyle = '#ffd94d'; ctx.font = '13px sans-serif';
  ctx.fillText('"The storm is mine."', 1190, 612);
  // Save slots (bottom-left)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('SAVE SLOTS', 48, 300);
  MPG.buttons = [];
  for (var i = 0; i < 3; i++) {
    var bx = 48 + i * 200, by = 312, bw = 186, bh = 64;
    var save = MPG.loadSave(i);
    ctx.fillStyle = save ? 'rgba(15,214,193,0.25)' : 'rgba(255,255,255,0.10)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText('SLOT ' + (i + 1), bx + 12, by + 26);
    ctx.fillStyle = '#ffd94d'; ctx.font = '13px sans-serif';
    ctx.fillText(save ? ('Stage ' + (save.stageIdx + 1) + ' · ' + save.credits + ' cr') : 'NEW GAME', bx + 12, by + 48);
    MPG.buttons.push({ x: bx, y: by, w: bw, h: bh, action: 'slot', slot: i });
  }
  // Start button + controls
  ctx.fillStyle = '#e8352c'; ctx.fillRect(48, 400, 560, 64);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('START CHAMPIONSHIP  —  ENTER', 328, 440);
  MPG.buttons.push({ x: 48, y: 400, w: 560, h: 64, action: 'start' });
  ctx.textAlign = 'left'; ctx.fillStyle = '#ddd'; ctx.font = '15px sans-serif';
  ctx.fillText('UP/W accelerate · DOWN/S brake · LEFT/RIGHT steer · SPACE nitro/surge', 48, 500);
  ctx.fillText('P pause · M mute · Click every button · Draft 3 rivals to arm MONSOON SURGE', 48, 524);
  ctx.fillStyle = '#0fd6c1'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('TIP: tuck behind a rival to fill boost — in a rain cell it fills twice as fast.', 48, 552);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.font = '13px sans-serif';
  ctx.fillText('A make.fun bounty entry · best-racing-game-20261202-2000 · sandytaztaz-hue', 48, 690);
};

MPG.drawStageIntro = function (ctx, S, t) {
  var st = MPG.STAGES[S.stageIdx];
  var g = ctx.createLinearGradient(0, 0, 0, MPG.H);
  g.addColorStop(0, st.sky[0]); g.addColorStop(1, st.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, MPG.W, MPG.H);
  ctx.fillStyle = 'rgba(8,12,20,0.55)'; ctx.fillRect(0, 0, MPG.W, MPG.H);
  // Card
  ctx.fillStyle = '#f5ead2'; ctx.fillRect(240, 110, 800, 460);
  ctx.strokeStyle = '#0fd6c1'; ctx.lineWidth = 5; ctx.strokeRect(240, 110, 800, 460);
  ctx.fillStyle = '#1a1a1a'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('STAGE ' + (S.stageIdx + 1) + ' OF 6 — ' + st.place.toUpperCase(), 280, 160);
  ctx.fillStyle = '#c0392b'; ctx.font = 'bold 46px sans-serif';
  ctx.fillText(st.name, 280, 220);
  ctx.fillStyle = '#333'; ctx.font = '22px sans-serif';
  ctx.fillText('Weather: ' + st.weather, 280, 262);
  ctx.fillText('Laps: 3 · Field: 8 drivers · Points: 25-18-15-12-10-8-6-4', 280, 296);
  ctx.fillStyle = '#0f7ad6'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('RIVAL TO WATCH: ' + st.rival, 280, 340);
  ctx.fillStyle = '#333'; ctx.font = '17px sans-serif';
  var rivalDriver = null;
  for (var rd = 0; rd < MPG.DRIVERS.length; rd++) { if (st.rival.indexOf(MPG.DRIVERS[rd].short.charAt(0) + MPG.DRIVERS[rd].short.slice(1).toLowerCase()) >= 0 || st.rival.indexOf(MPG.DRIVERS[rd].name.split(' ')[0]) >= 0) { rivalDriver = MPG.DRIVERS[rd]; break; } }
  MPG.wrapText(ctx, rivalDriver ? rivalDriver.note : 'Watch the mirrors — the mountain rewards the brave.', 280, 372, 720, 22);
  ctx.fillStyle = '#1a1a1a'; ctx.font = 'bold 18px sans-serif';
  var ownedNames = MPG.ownedList(S);
  ctx.fillText('YOUR CAR: ' + (ownedNames.length ? ownedNames.join(', ') : 'Stock setup'), 280, 440);
  ctx.fillStyle = '#e8352c'; ctx.fillRect(280, 470, 720, 56);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('RACE  —  ENTER / CLICK', 640, 506);
  MPG.buttons = [{ x: 280, y: 470, w: 720, h: 56, action: 'race' }];
  ctx.textAlign = 'left';
};

MPG.drawGarage = function (ctx, S, t) {
  ctx.fillStyle = '#20242e'; ctx.fillRect(0, 0, MPG.W, MPG.H);
  ctx.fillStyle = '#2c3140'; ctx.fillRect(0, 0, MPG.W, 90);
  ctx.fillStyle = '#0fd6c1'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('GARAGE & SHOP', 40, 56);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('CREDITS: ' + S.credits, MPG.W - 40, 56);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ddd'; ctx.font = '16px sans-serif';
  ctx.fillText('Buy upgrades with championship credits. Each one changes how the car handles.', 40, 112);
  MPG.buttons = [];
  for (var i = 0; i < 6; i++) {
    var u = MPG.UPGRADES[i];
    var bx = 40 + (i % 3) * 410, by = 140 + Math.floor(i / 3) * 210, bw = 390, bh = 190;
    var owned = !!S.owned[u.id];
    ctx.fillStyle = owned ? 'rgba(15,214,193,0.22)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = owned ? '#0fd6c1' : '#666'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
    // Icon: tiny drawn car part
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 20px sans-serif';
    ctx.fillText(u.name.toUpperCase(), bx + 18, by + 36);
    ctx.fillStyle = '#fff'; ctx.font = '15px sans-serif';
    MPG.wrapText(ctx, u.desc, bx + 18, by + 64, bw - 36, 19);
    ctx.fillStyle = '#0fd6c1'; ctx.font = 'bold 18px sans-serif';
    ctx.fillText(owned ? 'OWNED' : u.cost + ' cr', bx + 18, by + 150);
    if (!owned) {
      ctx.fillStyle = S.credits >= u.cost ? '#e8352c' : '#555';
      ctx.fillRect(bx + 240, by + 118, 130, 44);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('BUY', bx + 305, by + 146);
      MPG.buttons.push({ x: bx + 240, y: by + 118, w: 130, h: 44, action: 'buy', upg: u.id });
      ctx.textAlign = 'left';
    }
  }
  ctx.fillStyle = '#e8352c'; ctx.fillRect(440, 590, 400, 60);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(S.stageIdx + 1 >= 6 ? 'SEE FINAL RESULTS' : 'NEXT STAGE  —  ENTER', 640, 628);
  MPG.buttons.push({ x: 440, y: 590, w: 400, h: 60, action: 'nextStage' });
  ctx.textAlign = 'left';
};

MPG.drawResults = function (ctx, S, t) {
  ctx.fillStyle = '#14181f'; ctx.fillRect(0, 0, MPG.W, MPG.H);
  ctx.fillStyle = '#0fd6c1'; ctx.font = 'bold 36px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(S.finalResults ? 'CHAMPIONSHIP RESULTS' : 'STAGE ' + (S.stageIdx + 1) + ' RESULTS — ' + MPG.STAGES[S.stageIdx].name.toUpperCase(), 40, 56);
  // Grade badge
  var grade = MPG.gradeFor(S.totals[0]);
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(1180, 60, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a'; ctx.font = 'bold 52px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(grade, 1180, 78);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('GRADE', 1180, 122);
  ctx.textAlign = 'left';
  // Standings table (left)
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(40, 90, 560, 330);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 17px sans-serif';
  ctx.fillText('CHAMPIONSHIP STANDINGS', 56, 118);
  var order = MPG.DRIVERS.map(function (d, i) { return { i: i, pts: S.totals[i] }; }).sort(function (a, b) { return b.pts - a.pts; });
  for (var r = 0; r < 8; r++) {
    var o = order[r], d = MPG.DRIVERS[o.i], yy = 148 + r * 33;
    if (o.i === 0) { ctx.fillStyle = 'rgba(15,214,193,0.25)'; ctx.fillRect(48, yy - 20, 544, 30); }
    ctx.fillStyle = d.color; ctx.fillRect(56, yy - 13, 14, 14);
    ctx.fillStyle = '#fff'; ctx.font = (o.i === 0 ? 'bold ' : '') + '16px sans-serif';
    ctx.fillText((r + 1) + '.  ' + d.short + ' — ' + d.name, 78, yy);
    ctx.fillStyle = '#ffd94d'; ctx.textAlign = 'right';
    ctx.fillText(String(o.pts) + ' pts', 584, yy);
    ctx.textAlign = 'left';
  }
  // Per-stage bar graph (right)
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(640, 90, 600, 330);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 17px sans-serif';
  ctx.fillText('YOUR POINTS PER STAGE', 656, 118);
  var maxPts = 25;
  for (var s = 0; s < 6; s++) {
    var pts = S.stageResults[s] || 0;
    var bx = 656 + s * 96, bh = (pts / maxPts) * 210;
    ctx.fillStyle = pts > 0 ? '#0fd6c1' : '#333';
    ctx.fillRect(bx, 380 - bh, 70, bh);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(pts), bx + 35, 372 - bh);
    ctx.fillStyle = '#ddd'; ctx.font = '12px sans-serif';
    ctx.fillText('S' + (s + 1), bx + 35, 402);
    ctx.textAlign = 'left';
  }
  // Ms. Ayu quote
  var quote = grade === 'S' || grade === 'A' ? MPG.AYU_QUOTES.good : (grade === 'B' ? MPG.AYU_QUOTES.mid : MPG.AYU_QUOTES.low);
  ctx.fillStyle = 'rgba(255,217,77,0.14)'; ctx.fillRect(40, 440, 1200, 86);
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2; ctx.strokeRect(40, 440, 1200, 86);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 15px sans-serif';
  ctx.fillText('HIDDEN VIP — SCOUT IN THE CROWD', 56, 466);
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
  MPG.wrapText(ctx, quote, 56, 492, 1168, 21);
  // Driver log
  ctx.fillStyle = '#ddd'; ctx.font = '15px sans-serif';
  ctx.fillText('DRIVER LOG — what the paddock said:', 40, 556);
  var log = (S.race && S.race.log) || S.log || [];
  var show = log.slice(-4);
  for (var l = 0; l < show.length; l++) {
    ctx.fillStyle = '#bbb'; ctx.font = '14px sans-serif';
    ctx.fillText('· ' + show[l], 40, 580 + l * 20);
  }
  if (!show.length) { ctx.fillStyle = '#888'; ctx.fillText('· No radio notes yet — race a stage first.', 40, 580); }
  ctx.fillStyle = '#0fd6c1'; ctx.font = '15px sans-serif';
  ctx.fillText('Garage hint: ' + (S.owned.wipers ? 'Wipers fitted — rain cells are yours now.' : 'Rain Wipers (120 cr) make rain cells twice as kind.'), 40, 668);
  // Buttons
  MPG.buttons = [];
  ctx.fillStyle = '#e8352c'; ctx.fillRect(440, 668, 400, 44);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(S.finalResults ? 'BACK TO GARAGE' : 'CONTINUE  —  ENTER', 640, 697);
  MPG.buttons.push({ x: 440, y: 668, w: 400, h: 44, action: 'resultsContinue' });
  ctx.textAlign = 'left';
};

MPG.drawGameOver = function (ctx, S, t) {
  ctx.fillStyle = 'rgba(20,5,5,0.92)'; ctx.fillRect(0, 0, MPG.W, MPG.H);
  ctx.fillStyle = '#e8352c'; ctx.font = 'bold 64px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('CAR WRECKED', 640, 260);
  ctx.fillStyle = '#fff'; ctx.font = '22px sans-serif';
  ctx.fillText('Three rockfall hits on the Storm Summit — the Monsoon car is done.', 640, 310);
  ctx.fillText('Pak Budi is already on the radio: "We rebuild. We always rebuild."', 640, 344);
  ctx.fillStyle = '#e8352c'; ctx.fillRect(440, 400, 400, 60);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif';
  ctx.fillText('RESTART  —  ENTER', 640, 438);
  MPG.buttons = [{ x: 440, y: 400, w: 400, h: 60, action: 'restart' }];
  ctx.textAlign = 'left';
};

MPG.drawPause = function (ctx, S, t) {
  ctx.fillStyle = 'rgba(8,12,20,0.75)'; ctx.fillRect(0, 0, MPG.W, MPG.H);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 56px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 300);
  ctx.font = '20px sans-serif';
  ctx.fillText('P resume · M mute · ENTER resume · Q quit to title', 640, 350);
  MPG.buttons = [{ x: 440, y: 400, w: 400, h: 56, action: 'resume' }];
  ctx.fillStyle = '#0fd6c1'; ctx.fillRect(440, 400, 400, 56);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText('RESUME', 640, 436);
  ctx.textAlign = 'left';
};

// Side-on finish scene: deliberately a different camera from the chase view.
MPG.drawFinishSide = function (ctx, S, t) {
  var stage = MPG.STAGES[4];
  var g = ctx.createLinearGradient(0, 0, 0, MPG.H);
  g.addColorStop(0, '#2a1a4e'); g.addColorStop(0.55, '#c94b6d'); g.addColorStop(1, '#3a2030');
  ctx.fillStyle = g; ctx.fillRect(0, 0, MPG.W, MPG.H);
  // Lightning
  ctx.strokeStyle = 'rgba(255,255,180,0.95)'; ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(1050, 0); ctx.lineTo(1024, 70); ctx.lineTo(1058, 130); ctx.lineTo(1030, 210); ctx.stroke();
  // Mountains + ground
  ctx.fillStyle = '#1c1430';
  ctx.beginPath(); ctx.moveTo(0, 420);
  for (var x = 0; x <= MPG.W; x += 80) ctx.lineTo(x, 420 - 60 - Math.abs(Math.sin(x * 0.01)) * 140);
  ctx.lineTo(MPG.W, 420); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241a2e'; ctx.fillRect(0, 420, MPG.W, 300);
  ctx.fillStyle = '#3a3a44'; ctx.fillRect(0, 500, MPG.W, 220);
  // Crowd stands (both sides)
  for (var side = 0; side < 2; side++) {
    var cx0 = side === 0 ? 40 : 1000;
    ctx.fillStyle = '#2c2c38'; ctx.fillRect(cx0, 330, 240, 170);
    var cols = ['#e8352c', '#f5b301', '#0f7ad6', '#37c837', '#ff4d9d', '#fff'];
    for (var i = 0; i < 48; i++) {
      ctx.fillStyle = cols[i % 6];
      ctx.beginPath(); ctx.arc(cx0 + 14 + (i % 8) * 28, 350 + Math.floor(i / 8) * 26, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#0f7ad6'; ctx.fillRect(cx0, 330, 240, 18);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MONSOON PASS FANS', cx0 + 120, 344);
  }
  // Floodlights
  for (var f = 0; f < 3; f++) {
    var fx = 320 + f * 320;
    ctx.fillStyle = '#333'; ctx.fillRect(fx - 3, 240, 6, 260);
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(fx, 232, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,90,0.15)';
    ctx.beginPath(); ctx.moveTo(fx, 240); ctx.lineTo(fx - 110, 500); ctx.lineTo(fx + 110, 500); ctx.closePath(); ctx.fill();
  }
  // Checkered gantry across the middle
  var gx = 560, gy = 300, gw = 160;
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(gx - gw - 12, gy - 130, 16, 330);
  ctx.fillRect(gx + gw - 4, gy - 130, 16, 330);
  for (var i = 0; i < 16; i++) {
    ctx.fillStyle = (i % 2 === 0) ? '#111' : '#fff';
    ctx.fillRect(gx - gw + i * (2 * gw / 16), gy - 130, 2 * gw / 16, 26);
  }
  ctx.fillStyle = '#0f7ad6'; ctx.fillRect(gx - gw, gy - 168, 2 * gw, 34);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('FINISH', gx, gy - 144);
  // Finish line on the road: a proper checkered strip under the gantry.
  for (var row = 0; row < 2; row++) {
    for (var c = 0; c < 10; c++) {
      ctx.fillStyle = ((c + row) % 2 === 0) ? '#fff' : '#111';
      ctx.fillRect(gx - 50 + c * 10, 500 + row * 8, 10, 8);
    }
  }
  // Four cars in profile, nose-to-nose but not overlapping
  MPG.drawCarSide(ctx, 330, 500, 165, '#e8f1ff', '#7d93b5', 'DEWI');
  MPG.drawCarSide(ctx, 500, 500, 165, '#0fd6c1', '#0a8f82', 'NADIA');
  MPG.drawCarSide(ctx, 670, 512, 165, '#e8352c', '#8f1d16', 'DIMAS');
  MPG.drawCarSide(ctx, 840, 500, 165, '#f5b301', '#9c7200', 'SARI');
  // Spray + rain
  MPG.drawRain(ctx, 0.7, 1.2);
  MPG.drawSpray(ctx, 0.9, 1.2);
  // Photo-finish banner
  ctx.fillStyle = 'rgba(8,12,20,0.88)'; ctx.fillRect(300, 560, 680, 74);
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.strokeRect(300, 560, 680, 74);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PHOTO FINISH — STORM SUMMIT', 640, 596);
  ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
  ctx.fillText('Nadia beats Dimas by 0.04s at the line · Stage 5 of 6 · P1', 640, 622);
  // Timing tower (small, right)
  ctx.fillStyle = 'rgba(8,12,20,0.85)'; ctx.fillRect(1060, 60, 180, 210);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('TIMING', 1072, 84);
  var fin = [['NADIA', '1:24.03'], ['DIMAS', '+0.04'], ['SARI', '+0.81'], ['DEWI', '+1.42'], ['RIZKY', '+2.10']];
  for (var r = 0; r < fin.length; r++) {
    ctx.fillStyle = '#fff'; ctx.font = '14px sans-serif';
    ctx.fillText((r + 1) + '  ' + fin[r][0], 1072, 110 + r * 28);
    ctx.fillStyle = '#ffd94d'; ctx.textAlign = 'right';
    ctx.fillText(fin[r][1], 1228, 110 + r * 28);
    ctx.textAlign = 'left';
  }
  ctx.textAlign = 'left';
  MPG.buttons = [];
};
