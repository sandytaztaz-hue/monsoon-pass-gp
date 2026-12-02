// MONSOON PASS GP — dialog.js
// Driver dialog box, radio ticker, and the driver log / notebook.
// Ticker is static and fitted to the strip (never scrolled off-screen).
MPG.say = function (st, who, text, secs) {
  st.dialog = { who: who, text: text };
  st.dialogT = secs || 3;
};

MPG.drawDialogBox = function (ctx, st) {
  if (!st.dialog) return;
  var x = 24, y = MPG.H - 132, w = 560, h = 78;
  ctx.fillStyle = 'rgba(8,12,20,0.82)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#0fd6c1'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#0fd6c1'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(st.dialog.who, x + 14, y + 24);
  ctx.fillStyle = '#fff'; ctx.font = '15px sans-serif';
  var body = st.dialog.text;
  var prefix = st.dialog.who + ': ';
  if (body.indexOf(prefix) === 0) body = body.slice(prefix.length);
  MPG.wrapText(ctx, body, x + 14, y + 46, w - 28, 19);
};

MPG.wrapText = function (ctx, text, x, y, maxW, lh) {
  var words = String(text).split(' '), line = '', yy = y;
  for (var i = 0; i < words.length; i++) {
    var test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = words[i]; yy += lh; }
    else line = test;
  }
  ctx.fillText(line, x, yy);
};

MPG.drawTicker = function (ctx, st, t) {
  var line = MPG.RAKA_LINES[st.tickerIdx];
  ctx.fillStyle = 'rgba(8,12,20,0.85)';
  ctx.fillRect(0, MPG.H - 34, MPG.W, 34);
  // Static ticker: the whole line is measured and shrunk until it fits
  // inside the strip, then centred — it never scrolls off the right edge.
  var size = 15, pad = 24;
  ctx.textAlign = 'left';
  do {
    ctx.font = 'bold ' + size + 'px sans-serif';
    if (ctx.measureText(line).width <= MPG.W - pad * 2) break;
    size -= 1;
  } while (size > 9);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(line, (MPG.W - ctx.measureText(line).width) / 2, MPG.H - 12);
  ctx.fillStyle = '#0f7ad6'; ctx.fillRect(0, MPG.H - 34, 10, 34);
};

MPG.drawTimingTower = function (ctx, st) {
  var x = MPG.W - 218, y = 122, w = 194, rowH = 24;
  ctx.fillStyle = 'rgba(8,12,20,0.82)';
  ctx.fillRect(x, y, w, 30 + rowH * 8);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('TIMING TOWER', x + 10, y + 20);
  var order = st.order || [];
  var leaderTotal = order.length ? order[0].total : 0;
  for (var i = 0; i < order.length; i++) {
    var o = order[i];
    var yy = y + 30 + i * rowH + 17;
    var isPlayer = o.idx === 0;
    if (isPlayer) { ctx.fillStyle = 'rgba(15,214,193,0.25)'; ctx.fillRect(x + 2, yy - 17, w - 4, rowH); }
    var d = MPG.DRIVERS[o.idx];
    ctx.fillStyle = d.color; ctx.fillRect(x + 8, yy - 12, 12, 12);
    ctx.fillStyle = '#fff'; ctx.font = (isPlayer ? 'bold ' : '') + '13px sans-serif';
    ctx.fillText((i + 1) + '  ' + o.short, x + 26, yy);
    var gap = '';
    if (i > 0) {
      var dist = leaderTotal - o.total;
      gap = '+' + (dist / 1000).toFixed(1) + 's';
    }
    ctx.fillStyle = '#ffd94d'; ctx.textAlign = 'right';
    ctx.fillText(gap, x + w - 10, yy);
    ctx.textAlign = 'left';
  }
};

MPG.drawMinimap = function (ctx, st) {
  var x = MPG.W - 218, y = 8, w = 194, h = 80;
  var stage = MPG.STAGES[st.stageIdx];
  ctx.fillStyle = 'rgba(8,12,20,0.82)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#0fd6c1'; ctx.lineWidth = 2; ctx.beginPath();
  var pts = [];
  var acc = 0;
  for (var i = 0; i < st.track.count; i += 8) {
    acc += st.track.segments[i].curve * 2.2;
    pts.push([x + 14 + (i / st.track.count) * (w - 28), y + h / 2 - acc * 0.35]);
  }
  for (var p = 0; p < pts.length; p++) { if (p === 0) ctx.moveTo(pts[p][0], pts[p][1]); else ctx.lineTo(pts[p][0], pts[p][1]); }
  ctx.stroke();
  // Stage dots
  ctx.fillStyle = '#ffd94d';
  for (var s = 0; s < 6; s++) {
    ctx.beginPath(); ctx.arc(x + 14 + (s / 5) * (w - 28), y + h - 12, s === st.stageIdx ? 5 : 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('STAGE ' + (st.stageIdx + 1) + '/6 · ' + stage.name.toUpperCase(), x + 8, y + 13);
  // Player dot on the route
  var prog = (st.player.z / st.track.length + (st.player.lap - 1)) / 3;
  var px = x + 14 + MPG.clamp(prog, 0, 1) * (w - 28);
  ctx.fillStyle = '#0fd6c1'; ctx.beginPath(); ctx.arc(px, y + h / 2, 5, 0, Math.PI * 2); ctx.fill();
  // Rival dots
  for (var r = 0; r < st.rivals.length; r++) {
    var rv = st.rivals[r];
    var rprog = (rv.z / st.track.length + (rv.lap - 1)) / 3;
    ctx.fillStyle = rv.color;
    ctx.beginPath(); ctx.arc(x + 14 + MPG.clamp(rprog, 0, 1) * (w - 28), y + h / 2 + 8, 3, 0, Math.PI * 2); ctx.fill();
  }
};
