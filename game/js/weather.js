// MONSOON PASS GP — weather.js
// Rain streaks, spray, fog banks and lightning overlays, plus the
// rain-cell warning banner. All drawn in code; intensity is driven by
// the current stage and whether the player is inside a rain cell.
MPG.drawRain = function (ctx, intensity, t) {
  if (intensity <= 0.02) return;
  var n = Math.floor(intensity * 160);
  ctx.strokeStyle = 'rgba(200,215,235,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (var i = 0; i < n; i++) {
    var x = (i * 97.3 + t * 240) % (MPG.W + 40) - 20;
    var y = (i * 57.7 + t * 620) % (MPG.H + 40) - 20;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16 + intensity * 10);
  }
  ctx.stroke();
  // Wet sheen on the lower half of the screen in heavy rain.
  if (intensity > 0.6) {
    var g = ctx.createLinearGradient(0, MPG.H * 0.5, 0, MPG.H);
    g.addColorStop(0, 'rgba(120,140,170,0)');
    g.addColorStop(1, 'rgba(120,140,170,0.16)');
    ctx.fillStyle = g; ctx.fillRect(0, MPG.H * 0.5, MPG.W, MPG.H * 0.5);
  }
};

MPG.drawSpray = function (ctx, amount, t) {
  if (amount <= 0) return;
  for (var i = 0; i < 26; i++) {
    var x = MPG.W / 2 + Math.sin(i * 3.7 + t * 3) * (120 + i * 6);
    var y = MPG.H - 30 - (i % 9) * 14 - Math.sin(t * 5 + i) * 6;
    var a = 0.10 + (i % 5) * 0.03;
    ctx.fillStyle = 'rgba(210,220,230,' + a * amount + ')';
    ctx.beginPath(); ctx.ellipse(x, y, 26 + (i % 4) * 8, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
};

MPG.drawFog = function (ctx, density, t) {
  if (density <= 0.02) return;
  for (var i = 0; i < 5; i++) {
    var y = MPG.H * (0.30 + i * 0.13);
    var x = ((i * 317 + t * (10 + i * 4)) % (MPG.W + 500)) - 250;
    var g = ctx.createRadialGradient(x, y, 10, x, y, 320);
    g.addColorStop(0, 'rgba(230,235,230,' + (0.30 * density + 0.10) + ')');
    g.addColorStop(1, 'rgba(230,235,230,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 320, y - 120, 640, 240);
  }
};

MPG.drawRainCellBanner = function (ctx, inCell, wipers) {
  if (!inCell) return;
  var x = MPG.W / 2 - 260, y = 140, w = 520, h = 34;
  ctx.fillStyle = 'rgba(15,40,90,0.85)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#7db8ff'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#bcd8ff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(wipers ? 'RAIN CELL — WIPERS ON, GRIP HELD' : 'RAIN CELL! GRIP DOWN — BRAKE EARLY', MPG.W / 2, y + 23);
  ctx.textAlign = 'left';
};

// Small weather chip shown under the minimap: icon text + label.
MPG.drawWeatherChip = function (ctx, stage, rainNow) {
  var x = MPG.W - 218, y = 92, w = 194, h = 26;
  var label = stage.night ? 'NIGHT' : 'DAY';
  if (rainNow > 0.85) label = 'MONSOON DOWNPOUR';
  else if (rainNow > 0.5) label = 'HEAVY RAIN';
  else if (rainNow > 0.2) label = 'DRIZZLE';
  else if (stage.fog > 0.3) label = 'FOG BANK';
  else label = stage.weather.toUpperCase();
  ctx.fillStyle = 'rgba(8,12,20,0.82)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = rainNow > 0.5 ? '#7db8ff' : '#ffd94d';
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 18);
  ctx.textAlign = 'left';
};

MPG.drawCornerArrow = function (ctx, curve) {
  if (Math.abs(curve) < 0.4) return;
  var x = MPG.W / 2 + 320, y = 150;
  ctx.fillStyle = 'rgba(8,12,20,0.8)';
  ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('NEXT', x, y - 16);
  ctx.beginPath();
  if (curve > 0) { ctx.moveTo(x - 16, y + 12); ctx.lineTo(x + 16, y - 2); ctx.lineTo(x + 16, y + 12); ctx.lineTo(x + 4, y + 12); ctx.lineTo(x + 4, y + 20); ctx.lineTo(x - 16, y + 20); }
  else { ctx.moveTo(x + 16, y + 12); ctx.lineTo(x - 16, y - 2); ctx.lineTo(x - 16, y + 12); ctx.lineTo(x - 4, y + 12); ctx.lineTo(x - 4, y + 20); ctx.lineTo(x + 16, y + 20); }
  ctx.closePath(); ctx.fill();
  ctx.textAlign = 'left';
};
