// MONSOON PASS GP — render.js
// Pseudo-3D road renderer: perspective projection, road trapezoids,
// roadside sprites, car sprites, weather overlays, side-on finish view.
MPG.project = function (p, camX, camY, camZ) {
  p.camera.x = (p.world.x || 0) - camX;
  p.camera.y = (p.world.y || 0) - camY;
  p.camera.z = (p.world.z || 0) - camZ;
  p.screen.scale = MPG.CAM_DEPTH / Math.max(1, p.camera.z);
  p.screen.x = Math.round(MPG.W / 2 + p.screen.scale * p.camera.x * MPG.W / 2);
  p.screen.y = Math.round(MPG.H / 2 - p.screen.scale * p.camera.y * MPG.H / 2);
  p.screen.w = Math.round(p.screen.scale * MPG.ROAD_WIDTH * MPG.W / 2);
};

MPG.drawSky = function (ctx, stage, t) {
  var g = ctx.createLinearGradient(0, 0, 0, MPG.H * 0.62);
  g.addColorStop(0, stage.sky[0]); g.addColorStop(0.55, stage.sky[1]); g.addColorStop(1, stage.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, MPG.W, MPG.H * 0.62);
  // Sun / moon
  var sx = stage.night ? 1010 : 1050, sy = stage.night ? 90 : 110;
  ctx.fillStyle = stage.night ? '#f4f1de' : '#fff3b0';
  ctx.beginPath(); ctx.arc(sx, sy, stage.night ? 26 : 42, 0, Math.PI * 2); ctx.fill();
  if (stage.night) { ctx.fillStyle = 'rgba(200,200,220,0.5)'; ctx.beginPath(); ctx.arc(sx - 8, sy - 6, 20, 0, Math.PI * 2); ctx.fill(); }
  // Clouds drifting
  ctx.fillStyle = stage.night ? 'rgba(120,120,170,0.35)' : 'rgba(255,255,255,0.75)';
  for (var i = 0; i < 7; i++) {
    var cx = ((i * 211 + t * (6 + i * 2)) % (MPG.W + 260)) - 130;
    var cy = 40 + (i % 4) * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70 + (i % 3) * 22, 15 + (i % 2) * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lightning bolt on the storm stage
  if (stage.bolt && MPG.state && MPG.state.flash > 0) {
    ctx.strokeStyle = 'rgba(255,255,180,0.95)'; ctx.lineWidth = 4; ctx.beginPath();
    var lx = 300 + (MPG.state.flashSeed % 500);
    ctx.moveTo(lx, 0); ctx.lineTo(lx - 26, 70); ctx.lineTo(lx + 8, 130); ctx.lineTo(lx - 18, 210); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,220,' + (MPG.state.flash * 0.25) + ')';
    ctx.fillRect(0, 0, MPG.W, MPG.H * 0.6);
  }
};

MPG.drawMountains = function (ctx, stage, playerX, curveAcc) {
  var layers = [
    { col: stage.mtn[0], h: 150, f: 0.12 },
    { col: stage.mtn[1], h: 210, f: 0.25 }
  ];
  for (var l = 0; l < layers.length; l++) {
    var L = layers[l];
    ctx.fillStyle = L.col;
    ctx.beginPath();
    ctx.moveTo(0, MPG.H * 0.62);
    var off = (curveAcc * L.f * 60 + playerX * 30 * L.f) % MPG.W;
    for (var x = -40; x <= MPG.W + 40; x += 40) {
      var peak = 60 + ((Math.sin((x + off) * 0.013 + l * 7) + 1) / 2) * L.h;
      ctx.lineTo(x, MPG.H * 0.62 - peak);
    }
    ctx.lineTo(MPG.W, MPG.H * 0.62);
    ctx.closePath(); ctx.fill();
  }
  // Distant tree line / ground band
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, MPG.H * 0.60, MPG.W, MPG.H * 0.42);
};

// Draw one road segment as a trapezoid between two projected points.
MPG.drawSegment = function (ctx, x1, y1, w1, x2, y2, w2, alt, stage, foggy) {
  var r1 = w1 / Math.max(1, MPG.LANES * 2), r2 = w2 / Math.max(1, MPG.LANES * 2);
  var l1 = w1 / Math.max(1, MPG.LANES * 2), l2 = w2 / Math.max(1, MPG.LANES * 2);
  // grass / shoulder
  ctx.fillStyle = alt ? stage.grass : MPG.shade(stage.grass, -12);
  ctx.fillRect(0, y2, MPG.W, y1 - y2);
  // road surface
  ctx.fillStyle = foggy ? MPG.shade(stage.road, 18) : (alt ? stage.road : MPG.shade(stage.road, -10));
  ctx.beginPath();
  ctx.moveTo(x1 - w1, y1); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x2 + w2, y2); ctx.lineTo(x2 - w2, y2);
  ctx.closePath(); ctx.fill();
  // shoulders (red/white rumble)
  ctx.fillStyle = alt ? '#d8443c' : '#f2ede4';
  ctx.beginPath();
  ctx.moveTo(x1 - w1, y1); ctx.lineTo(x1 - w1 + r1, y1); ctx.lineTo(x2 - w2 + r2, y2); ctx.lineTo(x2 - w2, y2);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x1 + w1 - r1, y1); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x2 + w2, y2); ctx.lineTo(x2 + w2 - r2, y2);
  ctx.closePath(); ctx.fill();
  // centre dashed line
  if (alt) {
    ctx.fillStyle = '#f8e14d';
    ctx.beginPath();
    ctx.moveTo(x1 - l1 / 6, y1); ctx.lineTo(x1 + l1 / 6, y1);
    ctx.lineTo(x2 + l2 / 6, y2); ctx.lineTo(x2 - l2 / 6, y2);
    ctx.closePath(); ctx.fill();
  }
};

MPG.shade = function (hex, amt) {
  var n = parseInt(hex.slice(1), 16);
  var r = MPG.clamp((n >> 16) + amt, 0, 255), g = MPG.clamp(((n >> 8) & 255) + amt, 0, 255), b = MPG.clamp((n & 255) + amt, 0, 255);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
};

// Roadside sprite drawing, scaled by the segment's perspective scale.
MPG.drawSprite = function (ctx, type, sx, sy, scale, seed, stage) {
  var s = Math.max(2, scale * MPG.W / 2);
  ctx.save();
  ctx.translate(sx, sy);
  if (type === 'tree') {
    var h = 90 * s / 100;
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(-4 * s / 100, -h * 0.45, 8 * s / 100, h * 0.45);
    ctx.fillStyle = stageIdxGreen(stage); ctx.beginPath();
    ctx.moveTo(0, -h); ctx.lineTo(-h * 0.42, -h * 0.35); ctx.lineTo(h * 0.42, -h * 0.35); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -h * 0.75); ctx.lineTo(-h * 0.32, -h * 0.2); ctx.lineTo(h * 0.32, -h * 0.2); ctx.closePath(); ctx.fill();
  } else if (type === 'teabush') {
    ctx.fillStyle = '#3f7d3a'; ctx.beginPath(); ctx.ellipse(0, -14 * s / 100, 34 * s / 100, 16 * s / 100, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6fbf5a'; ctx.beginPath(); ctx.ellipse(-8 * s / 100, -20 * s / 100, 20 * s / 100, 10 * s / 100, 0, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'banner') {
    ctx.fillStyle = '#222'; ctx.fillRect(-2 * s / 100, -70 * s / 100, 4 * s / 100, 70 * s / 100);
    ctx.fillStyle = seed > 0.5 ? '#e8352c' : '#0f7ad6';
    ctx.fillRect(-34 * s / 100, -72 * s / 100, 68 * s / 100, 18 * s / 100);
    ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.max(6, 11 * s / 100) + 'px sans-serif';
    ctx.textAlign = 'center'; ctx.fillText(seed > 0.5 ? 'MONSOON' : 'NITRO-X', 0, -59 * s / 100);
  } else if (type === 'tyrestack') {
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 ? '#c33' : '#1a1a1a';
      ctx.beginPath(); ctx.ellipse(0, -8 * s / 100 - i * 12 * s / 100, 16 * s / 100, 6 * s / 100, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (type === 'floodlight') {
    ctx.fillStyle = '#333'; ctx.fillRect(-2 * s / 100, -95 * s / 100, 4 * s / 100, 95 * s / 100);
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(0, -98 * s / 100, 9 * s / 100, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,90,0.18)'; ctx.beginPath();
    ctx.moveTo(0, -98 * s / 100); ctx.lineTo(-60 * s / 100, 0); ctx.lineTo(60 * s / 100, 0); ctx.closePath(); ctx.fill();
  } else if (type === 'marshal') {
    ctx.fillStyle = '#e8e8e8'; ctx.fillRect(-10 * s / 100, -34 * s / 100, 20 * s / 100, 34 * s / 100);
    ctx.fillStyle = '#ff7a1a'; ctx.fillRect(-10 * s / 100, -34 * s / 100, 20 * s / 100, 8 * s / 100);
    ctx.fillStyle = '#222'; ctx.font = 'bold ' + Math.max(6, 10 * s / 100) + 'px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MARSHAL', 0, -16 * s / 100);
  } else if (type === 'crowd') {
    var cols = ['#e8352c', '#f5b301', '#0f7ad6', '#37c837', '#ff4d9d'];
    for (var c = 0; c < 7; c++) {
      ctx.fillStyle = cols[(c + Math.floor(seed * 5)) % 5];
      ctx.beginPath(); ctx.arc((-24 + c * 8) * s / 100, (-14 - (c % 3) * 7) * s / 100, 5 * s / 100, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect((-28 + c * 8) * s / 100, (-12 - (c % 3) * 7) * s / 100, 9 * s / 100, 12 * s / 100);
    }
  } else if (type === 'billboard') {
    ctx.fillStyle = '#222'; ctx.fillRect(-3 * s / 100, -60 * s / 100, 6 * s / 100, 60 * s / 100);
    ctx.fillStyle = '#0f7ad6'; ctx.fillRect(-40 * s / 100, -92 * s / 100, 80 * s / 100, 34 * s / 100);
    ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.max(6, 12 * s / 100) + 'px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MONSOON PASS', 0, -72 * s / 100);
  } else if (type === 'shrine') {
    ctx.fillStyle = '#b02a2a'; ctx.fillRect(-26 * s / 100, -64 * s / 100, 8 * s / 100, 64 * s / 100);
    ctx.fillRect(18 * s / 100, -64 * s / 100, 8 * s / 100, 64 * s / 100);
    ctx.fillRect(-30 * s / 100, -72 * s / 100, 60 * s / 100, 9 * s / 100);
    ctx.fillStyle = '#7a1a1a'; ctx.beginPath(); ctx.moveTo(-34 * s / 100, -72 * s / 100); ctx.lineTo(0, -92 * s / 100); ctx.lineTo(34 * s / 100, -72 * s / 100); ctx.closePath(); ctx.fill();
  } else if (type === 'foodstall') {
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-20 * s / 100, -26 * s / 100, 40 * s / 100, 26 * s / 100);
    ctx.fillStyle = '#ffcf3d'; ctx.beginPath(); ctx.moveTo(-26 * s / 100, -26 * s / 100); ctx.lineTo(26 * s / 100, -26 * s / 100); ctx.lineTo(20 * s / 100, -40 * s / 100); ctx.lineTo(-20 * s / 100, -40 * s / 100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = 'bold ' + Math.max(6, 9 * s / 100) + 'px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SATE · ES TEH', 0, -14 * s / 100);
  } else if (type === 'flag') {
    ctx.fillStyle = '#444'; ctx.fillRect(-1 * s / 100, -80 * s / 100, 2 * s / 100, 80 * s / 100);
    ctx.fillStyle = seed > 0.5 ? '#e8352c' : '#f5b301';
    ctx.beginPath(); ctx.moveTo(0, -80 * s / 100); ctx.lineTo(26 * s / 100, -70 * s / 100); ctx.lineTo(0, -60 * s / 100); ctx.closePath(); ctx.fill();
  } else if (type === 'gantry') {
    // Gantry is drawn separately at road scale by the renderer; nothing here.
  } else if (type === 'debris') {
    ctx.fillStyle = '#6b6b6b';
    ctx.beginPath(); ctx.moveTo(-12 * s / 100, 0); ctx.lineTo(-4 * s / 100, -10 * s / 100); ctx.lineTo(8 * s / 100, -6 * s / 100); ctx.lineTo(12 * s / 100, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffcf3d'; ctx.beginPath(); ctx.moveTo(0, -22 * s / 100); ctx.lineTo(8 * s / 100, -8 * s / 100); ctx.lineTo(-8 * s / 100, -8 * s / 100); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
};
function stageIdxGreen(stage) { return stage.night ? '#1e4d33' : '#2f7d3a'; }

// Checkered start/finish gantry spanning the road.
MPG.drawGantry = function (ctx, x, y, w) {
  var top = y - w * 0.42, h = w * 0.10;
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(x - w - w * 0.08, top - h * 0.4, w * 0.16, h * 1.4 + w * 0.42);
  ctx.fillRect(x + w - w * 0.08, top - h * 0.4, w * 0.16, h * 1.4 + w * 0.42);
  var sq = Math.max(3, w / 22);
  for (var i = 0; i < 22; i++) {
    ctx.fillStyle = (i % 2 === 0) ? '#111' : '#fff';
    ctx.fillRect(x - w + i * (2 * w / 22), top, 2 * w / 22, h);
    ctx.fillStyle = (i % 2 === 0) ? '#fff' : '#111';
    ctx.fillRect(x - w + i * (2 * w / 22), top + h, 2 * w / 22, h * 0.5);
  }
  ctx.fillStyle = '#0f7ad6';
  ctx.fillRect(x - w * 0.55, top - h * 1.15, w * 1.1, h * 0.72);
  ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.max(7, w * 0.055) + 'px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('MONSOON PASS GP', x, top - h * 0.62);
};

// Rear-view car sprite (player + rivals). w = pixel width.
MPG.drawCar = function (ctx, x, y, w, color, dark, isPlayer, spray) {
  var h = w * 0.52;
  ctx.save(); ctx.translate(x, y);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.52, h * 0.10, 0, 0, Math.PI * 2); ctx.fill();
  // wheels
  ctx.fillStyle = '#111';
  ctx.fillRect(-w * 0.46, -h * 0.28, w * 0.10, h * 0.30);
  ctx.fillRect(w * 0.36, -h * 0.28, w * 0.10, h * 0.30);
  // body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.46, -h * 0.10); ctx.lineTo(-w * 0.40, -h * 0.62);
  ctx.lineTo(w * 0.40, -h * 0.62); ctx.lineTo(w * 0.46, -h * 0.10);
  ctx.lineTo(w * 0.42, -h * 0.02); ctx.lineTo(-w * 0.42, -h * 0.02);
  ctx.closePath(); ctx.fill();
  // cabin / rear window
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(-w * 0.30, -h * 0.60); ctx.lineTo(-w * 0.24, -h * 0.92);
  ctx.lineTo(w * 0.24, -h * 0.92); ctx.lineTo(w * 0.30, -h * 0.60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(180,220,255,0.85)';
  ctx.fillRect(-w * 0.22, -h * 0.88, w * 0.44, h * 0.20);
  // spoiler
  ctx.fillStyle = dark;
  ctx.fillRect(-w * 0.48, -h * 0.98, w * 0.96, h * 0.07);
  ctx.fillRect(-w * 0.44, -h * 0.98, w * 0.05, h * 0.22);
  ctx.fillRect(w * 0.39, -h * 0.98, w * 0.05, h * 0.22);
  // taillights + plate
  ctx.fillStyle = '#ff2a1a';
  ctx.fillRect(-w * 0.40, -h * 0.34, w * 0.16, h * 0.09);
  ctx.fillRect(w * 0.24, -h * 0.34, w * 0.16, h * 0.09);
  ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.max(7, w * 0.09) + 'px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(isPlayer ? 'NADIA' : 'GP-8', 0, -h * 0.14);
  if (spray) {
    ctx.fillStyle = 'rgba(200,210,220,0.35)';
    for (var i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse((Math.sin(i * 7.3) * 0.4) * w, h * (0.05 + i * 0.03), w * 0.10, h * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
};

// Side-profile car for the finish shot.
MPG.drawCarSide = function (ctx, x, y, w, color, dark, label) {
  var h = w * 0.30;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.52, h * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(-w * 0.30, -h * 0.22, h * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(w * 0.30, -h * 0.22, h * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ddd';
  ctx.beginPath(); ctx.arc(-w * 0.30, -h * 0.22, h * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(w * 0.30, -h * 0.22, h * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.30); ctx.lineTo(-w * 0.42, -h * 0.72);
  ctx.lineTo(-w * 0.18, -h * 0.95); ctx.lineTo(w * 0.22, -h * 0.95);
  ctx.lineTo(w * 0.46, -h * 0.60); ctx.lineTo(w * 0.5, -h * 0.30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(180,220,255,0.9)';
  ctx.beginPath(); ctx.moveTo(-w * 0.16, -h * 0.88); ctx.lineTo(w * 0.18, -h * 0.88); ctx.lineTo(w * 0.28, -h * 0.62); ctx.lineTo(-w * 0.20, -h * 0.62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dark; ctx.fillRect(-w * 0.48, -h * 0.62, w * 0.05, h * 0.34);
  ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.max(8, w * 0.075) + 'px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, 0, -h * 0.40);
  ctx.restore();
};
