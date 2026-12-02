// MONSOON PASS GP — track.js
// Seeded pseudo-3D road generation: segments with curve + hill height,
// roadside dressing placement, rain-cell and debris placement.
MPG.SEG_LEN = 200;
MPG.RUMBLE = 3;
MPG.DRAW_DIST = 170;
MPG.CAM_HEIGHT = 1050;
MPG.CAM_DEPTH = 0.84;
MPG.ROAD_WIDTH = 2100;
MPG.LANES = 3;

MPG.buildTrack = function (stageIdx, seed) {
  var rand = MPG.rng(seed * 7919 + stageIdx * 131 + 7);
  var segs = [];
  var lastY = 0;
  function addSegment(curve, y) {
    var n = segs.length;
    segs.push({
      index: n,
      curve: curve,
      p1: { world: { x: 0, y: lastY, z: n * MPG.SEG_LEN }, camera: {}, screen: {} },
      p2: { world: { x: 0, y: y, z: (n + 1) * MPG.SEG_LEN }, camera: {}, screen: {} },
      sprites: [], debris: false, fog: false, clip: 0
    });
    lastY = y;
  }
  function addRoad(enter, hold, leave, curve, y) {
    var startY = lastY, endY = startY + y * MPG.SEG_LEN;
    var total = enter + hold + leave, n;
    for (n = 0; n < enter; n++) addSegment(MPG.easeIn(0, curve, n / enter), MPG.easeInOut(startY, endY, n / total));
    for (n = 0; n < hold; n++) addSegment(curve, MPG.easeInOut(startY, endY, (enter + n) / total));
    for (n = 0; n < leave; n++) addSegment(MPG.easeInOut(curve, 0, n / leave), MPG.easeInOut(startY, endY, (enter + hold + n) / total));
  }
  function straight(len) { addRoad(len, len, len, 0, 0); }
  function hill(len, dy) { addRoad(len, len, len, 0, dy); }
  function curve(len, c, dy) { addRoad(len, len, len, c, dy || 0); }
  function sCurves() {
    addRoad(40, 40, 40, 2, 0); addRoad(40, 40, 40, -2, 10);
    addRoad(40, 40, 40, 4, -8); addRoad(40, 40, 40, -4, 0);
  }
  // Stage flavour: each stage gets its own road recipe.
  var recipes = [
    function () { straight(30); curve(50, 3, 6); straight(25); curve(45, -4, 10); hill(40, 14); curve(50, 5, -6); straight(30); sCurves(); curve(45, -3, 8); },
    function () { straight(25); curve(45, -3, 4); curve(45, 3, 8); sCurves(); hill(35, 12); curve(50, -5, 6); straight(25); curve(40, 4, -4); },
    function () { hill(45, 18); curve(40, 2, 10); sCurves(); hill(40, 16); curve(45, -4, 8); straight(25); curve(40, 3, 10); hill(30, 12); },
    function () { curve(45, -2, 12); hill(45, 20); sCurves(); curve(50, 4, 10); hill(35, 14); curve(40, -5, 6); straight(25); },
    function () { hill(50, 26); curve(45, 3, 14); curve(45, -4, 12); sCurves(); hill(40, 18); curve(50, -3, 10); curve(40, 5, -8); },
    function () { hill(45, -20); curve(50, -4, -10); straight(25); curve(45, 5, -12); sCurves(); hill(40, -16); curve(45, -3, -8); straight(25); }
  ];
  recipes[stageIdx % 6]();
  // Trim / pad to a fixed lap length so every stage is one fair lap.
  var target = 520;
  while (segs.length < target) addSegment(0, lastY);
  if (segs.length > target) segs.length = target;

  // Roadside dressing: deterministic placement per stage.
  var dress = [
    ['tree', 'banner', 'tyrestack', 'floodlight', 'marshal', 'crowd', 'billboard', 'flag'],
    ['tree', 'tree', 'banner', 'tyrestack', 'marshal', 'crowd', 'foodstall', 'flag'],
    ['teabush', 'teabush', 'banner', 'marshal', 'crowd', 'shrine', 'flag', 'tree'],
    ['tree', 'banner', 'tyrestack', 'floodlight', 'marshal', 'crowd', 'billboard', 'flag'],
    ['floodlight', 'tyrestack', 'marshal', 'banner', 'crowd', 'flag', 'tree', 'billboard'],
    ['tree', 'banner', 'tyrestack', 'marshal', 'crowd', 'foodstall', 'shrine', 'flag']
  ][stageIdx % 6];
  for (var i = 8; i < segs.length; i += 2) {
    var r = rand();
    if (r < 0.42) {
      var type = dress[Math.floor(rand() * dress.length)];
      var side = rand() < 0.5 ? -1 : 1;
      var off = 1.35 + rand() * 1.6;
      segs[i].sprites.push({ type: type, offset: side * off, seed: rand() });
      if (rand() < 0.30) segs[i].sprites.push({ type: dress[Math.floor(rand() * dress.length)], offset: -side * (1.35 + rand() * 1.6), seed: rand() });
    }
  }
  // Start/finish gantry on segment 0, plus a second gantry mid-lap as a
  // sector marker so the road never feels empty at speed.
  segs[0].sprites.push({ type: 'gantry', offset: 0, seed: 0.5 });
  segs[Math.floor(segs.length / 2)].sprites.push({ type: 'gantry', offset: 0, seed: 0.25 });
  // Fog banks on foggy stages, debris on stage 5 (rockfall).
  var stage = MPG.STAGES[stageIdx % 6];
  if (stage.fog > 0.3) {
    for (var f = 60; f < segs.length; f += 90) {
      var len = 14 + Math.floor(rand() * 10);
      for (var k = 0; k < len && f + k < segs.length; k++) segs[f + k].fog = true;
    }
  }
  if (stageIdx % 6 === 4) {
    var spots = [120, 230, 340, 430];
    for (var d = 0; d < spots.length; d++) {
      var s = segs[spots[d]];
      s.debris = true;
      s.sprites.push({ type: 'debris', offset: -0.4 + rand() * 0.8, seed: rand() });
      s.sprites.push({ type: 'debris', offset: -0.6 + rand() * 1.2, seed: rand() });
    }
  }
  return { segments: segs, length: segs.length * MPG.SEG_LEN, count: segs.length };
};

// Rain cells: moving bands of heavy rain along the track.
MPG.makeRainCells = function (stageIdx, seed) {
  var rand = MPG.rng(seed * 104729 + stageIdx * 977 + 13);
  var cells = [];
  var n = 3 + Math.floor(rand() * 2);
  for (var i = 0; i < n; i++) {
    cells.push({ z: rand() * 100000, width: 6000 + rand() * 9000, speed: 120 + rand() * 160 });
  }
  return cells;
};
