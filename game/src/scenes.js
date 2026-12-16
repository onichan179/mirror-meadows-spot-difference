// MIRROR MEADOWS — six hand-painted canvas scenes.
// Every scene is drawn twice from the same painter: once as the original and
// once as "the twin", where each listed difference quietly changes one detail.
// Logical picture size is 560 x 420; difference zones live in that space.

export const W = 560;
export const H = 420;

// Deterministic pseudo-random so both panels scatter details identically.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function circ(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function ell(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function rr(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fill();
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function ring(ctx, x, y, r, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}

function cloud(ctx, x, y, s, color) {
  ell(ctx, x, y, 34 * s, 15 * s, color);
  ell(ctx, x - 24 * s, y + 5 * s, 24 * s, 12 * s, color);
  ell(ctx, x + 26 * s, y + 5 * s, 26 * s, 13 * s, color);
  ell(ctx, x + 2 * s, y - 9 * s, 24 * s, 14 * s, color);
}

function pine(ctx, x, y, s, dark, light) {
  rect(ctx, x - 4 * s, y - 18 * s, 8 * s, 20 * s, '#6b4632');
  tri(ctx, x - 30 * s, y - 12 * s, x + 30 * s, y - 12 * s, x, y - 62 * s, dark);
  tri(ctx, x - 24 * s, y - 42 * s, x + 24 * s, y - 42 * s, x, y - 88 * s, light);
  tri(ctx, x - 17 * s, y - 68 * s, x + 17 * s, y - 68 * s, x, y - 108 * s, dark);
}

function grass(ctx, seed, y0, y1, color, n = 90) {
  const r = rng(seed);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = y0 + r() * (y1 - y0), h = 6 + r() * 9;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() * 6 - 3), y - h); ctx.stroke();
  }
}

function flowers(ctx, seed, cx, cy, spread, colors, n = 16) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = cx + (r() - 0.5) * spread, y = cy + (r() - 0.5) * 26;
    line(ctx, x, y + 8, x, y, '#3d7a44', 2);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circ(ctx, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.4, colors[i % colors.length]);
    }
    circ(ctx, x, y, 2.6, '#ffe08a');
  }
}

function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  ctx.stroke();
}

function sunFace(ctx, x, y, r, core, ray) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5),
      x + Math.cos(a) * (r + 16), y + Math.sin(a) * (r + 16), ray, 4);
  }
  circ(ctx, x, y, r, core);
  circ(ctx, x - r * 0.34, y - r * 0.12, 3, '#8a5a1d');
  circ(ctx, x + r * 0.34, y - r * 0.12, 3, '#8a5a1d');
  ctx.strokeStyle = '#8a5a1d';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y + r * 0.12, r * 0.42, 0.25, Math.PI - 0.25); ctx.stroke();
}

function stars(ctx, seed, n, yMax, color = '#ffffff') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * yMax, s = 1 + r() * 2.2;
    ctx.globalAlpha = 0.45 + r() * 0.55;
    circ(ctx, x, y, s, color);
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- scene 1
function paintCabin(ctx, twin) {
  sky(ctx, [[0, '#8fd0f2'], [0.55, '#cdeffb'], [1, '#fdf3d8']]);
  sunFace(ctx, 472, 66, twin ? 20 : 28, twin ? '#ffb347' : '#ffd93b', '#ffb347');
  cloud(ctx, 110, 58, 1, '#ffffff');
  cloud(ctx, 300, 42, 0.75, '#f4fbff');
  bird(ctx, 205, 84, 1, '#3c5a72');
  bird(ctx, 248, 66, 0.8, '#3c5a72');
  // far mountains, one wearing a snowcap
  poly(ctx, [[-20, 252], [120, 108], [250, 252]], '#7d9cc4');
  poly(ctx, [[150, 252], [322, 84], [480, 252]], '#6488b5');
  if (!twin) poly(ctx, [[282, 122], [322, 84], [362, 122], [340, 112], [322, 126], [304, 112]], '#ffffff');
  poly(ctx, [[380, 252], [500, 138], [580, 252]], '#7d9cc4');
  // lake
  const lake = ctx.createLinearGradient(0, 252, 0, 420);
  lake.addColorStop(0, '#5db6dd'); lake.addColorStop(1, '#2f7fb8');
  ctx.fillStyle = lake;
  ctx.fillRect(0, 252, W, 168);
  const r = rng(41);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 34; i++) {
    const x = 250 + r() * 300, y = 266 + r() * 140, w = 14 + r() * 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  ell(ctx, 472, 300, 30, 60, 'rgba(255,217,59,0.28)');
  // shore meadow on the left
  poly(ctx, [[0, 252], [268, 252], [210, 420], [0, 420]], '#69b96a');
  poly(ctx, [[0, 252], [268, 252], [248, 300], [0, 316]], '#7cc97e');
  grass(ctx, 7, 320, 414, '#4c9450', 110);
  // cabin
  rect(ctx, 96, 196, 118, 86, '#a9714b');
  for (let i = 0; i < 5; i++) line(ctx, 96, 212 + i * 16, 214, 212 + i * 16, '#8d5a38', 3);
  tri(ctx, 82, 200, 228, 200, 155, 142, '#7a4a2e');
  tri(ctx, 96, 196, 214, 196, 155, 150, '#96603c');
  rect(ctx, 118, 150, 20, 34, '#8a8f98');
  const puffs = twin ? 1 : 3;
  for (let i = 0; i < puffs; i++) {
    circ(ctx, 128 + i * 13, 138 - i * 17, 9 + i * 3.5, 'rgba(255,255,255,0.9)');
  }
  rr(ctx, 182, 214, 24, 24, 3, twin ? '#3a4a5c' : '#ffe9a3');
  line(ctx, 194, 214, 194, 238, '#7a4a2e', 3);
  line(ctx, 182, 226, 206, 226, '#7a4a2e', 3);
  rr(ctx, 122, 226, 30, 56, 4, '#6e452a');
  circ(ctx, 145, 256, 3.4, '#ffd93b');
  // clothesline with one shirt
  line(ctx, 214, 216, 262, 204, '#5c4633', 2.4);
  poly(ctx, [[228, 212], [252, 207], [254, 234], [230, 238]], twin ? '#37b8a6' : '#e4572e');
  // pines; the twin loses the tall one by the shore
  pine(ctx, 44, 300, 1.05, '#2e6b46', '#3c8557');
  if (!twin) pine(ctx, 238, 296, 0.92, '#2e6b46', '#3c8557');
  pine(ctx, 66, 352, 0.8, '#357550', '#459663');
  // sailboat
  poly(ctx, [[378, 338], [448, 338], [432, 360], [392, 360]], '#8d5a38');
  line(ctx, 413, 338, 413, 272, '#6e452a', 4);
  tri(ctx, 417, 278, 417, 332, 452, 332, twin ? '#37b8a6' : '#e4572e');
  tri(ctx, 409, 286, 409, 332, 382, 332, '#fff7e0');
  ell(ctx, 413, 368, 42, 6, 'rgba(255,255,255,0.35)');
  // duck with ducklings; the mother swims off in the twin
  if (!twin) {
    ell(ctx, 302, 356, 21, 13, '#ffffff');
    circ(ctx, 320, 344, 9.5, '#ffffff');
    tri(ctx, 328, 342, 341, 346, 328, 350, '#f59e0b');
    circ(ctx, 322, 342, 2, '#22303c');
    ell(ctx, 300, 354, 12, 7, '#e8eef2');
  }
  for (const [x, y] of [[336, 384], [372, 396]]) {
    ell(ctx, x, y, 11, 7.5, '#ffe066');
    circ(ctx, x + 9, y - 6, 5.5, '#ffe066');
    tri(ctx, x + 14, y - 7, x + 21, y - 5, x + 14, y - 3, '#f59e0b');
  }
  // signpost + flower patch
  rect(ctx, 34, 356, 7, 44, '#7a4a2e');
  poly(ctx, [[38, 360], [86, 360], [96, 368], [86, 376], [38, 376]], '#a9714b');
  flowers(ctx, 99, 118, 392, 160, twin ? ['#9b6dd6', '#7c5cbf'] : ['#ff7bac', '#ffb3cd'], 18);
  for (const x of [226, 240, 254]) {
    line(ctx, x, 404, x - 4, 366, '#3d7a44', 4);
    ell(ctx, x - 5, 360, 5, 13, '#8d5a38');
  }
}

// ---------------------------------------------------------------- scene 2
function paintOasis(ctx, twin) {
  sky(ctx, [[0, '#ffd98e'], [0.5, '#ffe9bd'], [1, '#fff6dd']]);
  sunFace(ctx, 84, 72, 30, '#ffb703', '#fb8500');
  cloud(ctx, 330, 54, 0.9, '#fff3d6');
  cloud(ctx, 492, 92, 0.7, '#fff3d6');
  bird(ctx, 250, 96, 1, '#9a6a3a');
  // dunes
  poly(ctx, [[0, 236], [170, 176], [360, 236], [560, 196], [560, 420], [0, 420]], '#f2c879');
  poly(ctx, [[0, 300], [210, 244], [430, 300], [560, 272], [560, 420], [0, 420]], '#eab45e');
  const r = rng(23);
  ctx.strokeStyle = 'rgba(190,130,50,0.5)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 16; i++) {
    const x = r() * 520, y = 300 + r() * 105;
    ctx.beginPath(); ctx.arc(x, y, 18 + r() * 26, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
  }
  // oasis pool
  ell(ctx, 392, 356, 138, 44, '#37b8c9');
  ell(ctx, 392, 350, 120, 36, '#5fd3e0');
  ell(ctx, 352, 344, 42, 9, 'rgba(255,255,255,0.65)');
  ell(ctx, 448, 362, 30, 7, 'rgba(255,255,255,0.5)');
  // palms
  const palm = (x, y, s, lean, dates) => {
    ctx.strokeStyle = '#9a6a3a';
    ctx.lineWidth = 11 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 22 * s, y - 70 * s, x + lean * 44 * s, y - 128 * s);
    ctx.stroke();
    const tx = x + lean * 44 * s, ty = y - 128 * s;
    ctx.strokeStyle = '#2e8b57';
    ctx.lineWidth = 6 * s;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.06 + i * 0.145);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty - Math.sin(a) * 40 * s - 12 * s,
        tx + Math.cos(a) * 76 * s, ty - Math.sin(a) * 34 * s + 22 * s);
      ctx.stroke();
    }
    if (dates) {
      for (let i = 0; i < 7; i++) circ(ctx, tx - 12 + (i % 3) * 11, ty + 12 + Math.floor(i / 3) * 11, 6, dates);
    }
  };
  palm(300, 352, 1.05, -1, twin ? '#8e44ad' : '#e4572e');
  palm(498, 340, 0.88, 1, '#e4572e');
  palm(140, 318, 0.72, -1, null);
  // tent with striped roof
  poly(ctx, [[56, 348], [150, 348], [103, 262]], '#fdf0d5');
  poly(ctx, [[78, 348], [103, 262], [128, 348]], twin ? '#37b8a6' : '#c1443c');
  tri(ctx, 88, 348, 118, 348, 103, 306, '#5c3a21');
  line(ctx, 103, 262, 103, 238, '#7a4a2e', 4);
  poly(ctx, [[103, 238], [132, 245], [103, 254]], twin ? '#ffd93b' : '#c1443c');
  // camel resting by the pool
  ell(ctx, 212, 352, 52, 27, '#d9a05b');
  ell(ctx, 196, 326, 24, 20, '#d9a05b');
  ell(ctx, 232, 324, 22, 18, '#cf9448');
  rr(ctx, 192, 312, 42, 26, 8, twin ? '#37b8a6' : '#c1443c');
  for (let i = 0; i < 4; i++) circ(ctx, 200 + i * 10, 340, 3, '#ffd93b');
  ctx.strokeStyle = '#d9a05b';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(252, 338); ctx.quadraticCurveTo(282, 310, 284, 282); ctx.stroke();
  ell(ctx, 292, 278, 17, 11, '#d9a05b', -0.3);
  circ(ctx, 298, 274, 2.6, '#22303c');
  line(ctx, 182, 372, 168, 388, '#c98d45', 10);
  line(ctx, 240, 372, 254, 388, '#c98d45', 10);
  // clay jars; one vanishes in the twin
  const jar = (x, y, c) => {
    ell(ctx, x, y, 15, 19, c);
    rr(ctx, x - 7, y - 26, 14, 10, 3, c);
    line(ctx, x - 13, y - 4, x + 13, y - 4, '#fff3d6', 3);
  };
  jar(452, 318, '#c1443c');
  if (!twin) jar(486, 326, '#e07a3f');
  // lantern on a pole, lit only in the twin
  line(ctx, 332, 392, 332, 318, '#7a4a2e', 5);
  line(ctx, 332, 318, 356, 318, '#7a4a2e', 5);
  if (twin) circ(ctx, 356, 340, 21, 'rgba(255,205,60,0.45)');
  rr(ctx, 345, 324, 22, 30, 5, twin ? '#ffd93b' : '#8a8f98');
  line(ctx, 345, 339, 367, 339, '#7a4a2e', 3);
  // rug + footprints
  poly(ctx, [[52, 392], [150, 392], [166, 410], [38, 410]], twin ? '#7c5cbf' : '#c1443c');
  poly(ctx, [[70, 396], [132, 396], [140, 406], [62, 406]], '#ffd93b');
  if (!twin) {
    for (let i = 0; i < 5; i++) {
      ell(ctx, 180 + i * 26, 402 - (i % 2) * 8, 7, 4, 'rgba(160,105,40,0.65)', 0.5);
    }
  }
  // cactus with a flower
  rr(ctx, 516, 210, 22, 74, 11, '#2e8b57');
  rr(ctx, 496, 232, 14, 34, 7, '#2e8b57');
  rr(ctx, 496, 232, 30, 13, 6, '#2e8b57');
  circ(ctx, 527, 204, 9, twin ? '#ffd93b' : '#ff7bac');
  circ(ctx, 527, 204, 4, '#fff3d6');
}

// ---------------------------------------------------------------- scene 3
function paintReef(ctx, twin) {
  const sea = ctx.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#35b6d9'); sea.addColorStop(0.6, '#1d86b8'); sea.addColorStop(1, '#12648f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, W, H);
  // sun rays through the water
  ctx.fillStyle = 'rgba(255,255,220,0.16)';
  for (const x of [70, 190, 320, 450]) {
    poly(ctx, [[x, 0], [x + 44, 0], [x + 110, 300], [x + 30, 300]], 'rgba(255,255,220,0.13)');
  }
  ell(ctx, 280, 6, 300, 26, 'rgba(255,255,255,0.5)');
  // sandy floor
  poly(ctx, [[0, 356], [140, 336], [320, 354], [470, 338], [560, 352], [560, 420], [0, 420]], '#f2ddab');
  const r = rng(31);
  for (let i = 0; i < 60; i++) circ(ctx, r() * W, 356 + r() * 58, 2 + r() * 3, 'rgba(190,155,90,0.6)');
  // seaweed
  const weed = (x, h, c) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 392);
    ctx.bezierCurveTo(x - 16, 392 - h * 0.4, x + 16, 392 - h * 0.7, x - 4, 392 - h);
    ctx.stroke();
  };
  weed(40, 120, '#2e9e6b'); weed(66, 88, '#37b87f'); weed(516, 132, '#2e9e6b'); weed(490, 92, '#37b87f');
  // branching coral, pink in one panel and violet in the twin
  const coral = (x, y, s, c) => {
    ctx.strokeStyle = c;
    ctx.lineCap = 'round';
    const branch = (bx, by, len, ang, w, depth) => {
      if (depth === 0 || len < 8) { circ(ctx, bx, by, w * 0.8, c); return; }
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
      branch(ex, ey, len * 0.72, ang - 0.5, w * 0.75, depth - 1);
      branch(ex, ey, len * 0.72, ang + 0.45, w * 0.75, depth - 1);
    };
    branch(x, y, 44 * s, -Math.PI / 2, 11 * s, 4);
  };
  coral(112, 392, 1.15, twin ? '#9b6dd6' : '#ff7bac');
  coral(438, 394, 0.95, '#ff9e6d');
  // brain coral + anemone
  ell(ctx, 212, 384, 42, 26, '#f4a259');
  ctx.strokeStyle = '#c97b3d';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(212, 390, 10 + i * 9, Math.PI, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const a = Math.PI + (i / 11) * Math.PI;
    line(ctx, 330, 392, 330 + Math.cos(a) * 30, 392 + Math.sin(a) * 34, '#37d0b0', 5);
    circ(ctx, 330 + Math.cos(a) * 30, 392 + Math.sin(a) * 34, 4, '#a7f3e4');
  }
  // turtle cruising; gone in the twin
  if (!twin) {
    ell(ctx, 150, 118, 52, 34, '#3d9970');
    ell(ctx, 150, 112, 42, 27, '#57b98a');
    for (const [x, y] of [[132, 104], [156, 98], [172, 114], [140, 124], [164, 126]]) {
      poly(ctx, [[x - 11, y], [x, y - 9], [x + 11, y], [x, y + 9]], '#2e7a57');
    }
    circ(ctx, 208, 108, 14, '#57b98a');
    circ(ctx, 212, 104, 2.8, '#12303c');
    ell(ctx, 112, 148, 20, 9, '#3d9970', 0.7);
    ell(ctx, 188, 146, 20, 9, '#3d9970', -0.7);
  }
  // clownfish pair; stripes turn blue in the twin
  const clown = (x, y, s, flip, stripe) => {
    ell(ctx, x, y, 30 * s, 18 * s, '#ff8c42');
    tri(ctx, x - flip * 28 * s, y, x - flip * 46 * s, y - 14 * s, x - flip * 46 * s, y + 14 * s, '#ff8c42');
    for (const dx of [-8, 10]) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(x, y, 30 * s, 18 * s, 0, 0, Math.PI * 2); ctx.clip();
      rect(ctx, x + flip * dx * s - 5 * s, y - 20 * s, 10 * s, 40 * s, stripe);
      ctx.restore();
    }
    circ(ctx, x + flip * 20 * s, y - 4 * s, 3.2 * s, '#12303c');
  };
  clown(392, 150, 1, 1, twin ? '#37b8e6' : '#ffffff');
  clown(452, 196, 0.72, -1, '#ffffff');
  clown(96, 228, 0.8, 1, '#ffffff');
  // seahorse, facing the other way in the twin
  const horse = (x, y, flip) => {
    ctx.strokeStyle = '#ffd93b';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y - 34);
    ctx.quadraticCurveTo(x + flip * 20, y - 6, x + flip * 4, y + 22);
    ctx.quadraticCurveTo(x - flip * 14, y + 44, x + flip * 8, y + 48);
    ctx.stroke();
    circ(ctx, x + flip * 6, y - 40, 13, '#ffd93b');
    line(ctx, x + flip * 16, y - 38, x + flip * 34, y - 34, '#ffd93b', 8);
    circ(ctx, x + flip * 9, y - 44, 2.8, '#12303c');
    tri(ctx, x - flip * 8, y - 16, x - flip * 26, y - 4, x - flip * 6, y + 6, '#f4a259');
  };
  horse(262, 212, twin ? -1 : 1);
  // jellyfish; missing in the twin
  if (!twin) {
    ctx.fillStyle = 'rgba(255,158,199,0.85)';
    ctx.beginPath(); ctx.arc(492, 84, 27, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,158,199,0.8)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      const x = 472 + i * 10;
      ctx.beginPath();
      ctx.moveTo(x, 86);
      ctx.quadraticCurveTo(x - 7, 112, x + 3, 138);
      ctx.stroke();
    }
    circ(ctx, 484, 72, 3, '#7a2e52'); circ(ctx, 500, 72, 3, '#7a2e52');
  }
  // treasure chest, open only in the twin
  rr(ctx, 356, 352, 74, 42, 6, '#8d5a38');
  line(ctx, 356, 366, 430, 366, '#6e452a', 4);
  if (twin) {
    poly(ctx, [[356, 352], [430, 352], [442, 322], [368, 322]], '#a9714b');
    for (let i = 0; i < 9; i++) circ(ctx, 368 + (i % 5) * 13, 346 - Math.floor(i / 5) * 9, 7, '#ffd93b');
    circ(ctx, 393, 330, 6, '#ff7bac');
  } else {
    poly(ctx, [[356, 352], [430, 352], [418, 330], [368, 330]], '#a9714b');
  }
  rr(ctx, 385, 356, 16, 18, 3, '#ffd93b');
  circ(ctx, 393, 364, 3.4, '#8a5a1d');
  // starfish + clam with a pearl
  const star = (x, y, s, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 === 0 ? 22 * s : 10 * s;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    circ(ctx, x, y, 3.4 * s, 'rgba(255,255,255,0.75)');
  };
  star(276, 388, 1, twin ? '#37b8a6' : '#ff9e6d');
  ell(ctx, 140, 398, 30, 15, '#c9a7d8');
  poly(ctx, [[112, 396], [168, 396], [152, 372], [126, 372]], '#b28cc4');
  if (!twin) circ(ctx, 140, 388, 8, '#ffffff');
  // anchor half-buried
  line(ctx, 64, 300, 64, 368, '#5c6b7a', 9);
  ring(ctx, 64, 292, 12, '#5c6b7a', 6);
  line(ctx, 40, 318, 88, 318, '#5c6b7a', 7);
  ctx.strokeStyle = '#5c6b7a';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(64, 344, 30, 0.25, Math.PI - 0.25); ctx.stroke();
  // bubbles; a taller stream in the twin
  const bubbles = twin ? 9 : 5;
  for (let i = 0; i < bubbles; i++) {
    ring(ctx, 316 + (i % 3) * 13, 300 - i * 24, 5 + (i % 3) * 2.4, 'rgba(255,255,255,0.8)', 2.2);
  }
  for (let i = 0; i < 5; i++) {
    ring(ctx, 120 + (i % 2) * 12, 286 - i * 26, 4.5 + (i % 3) * 2, 'rgba(255,255,255,0.7)', 2);
  }
}

// ---------------------------------------------------------------- scene 4
function paintBakery(ctx, twin) {
  sky(ctx, [[0, '#ffe3c2'], [0.6, '#fff1dc'], [1, '#fff8ec']]);
  sunFace(ctx, 64, 60, 25, '#ffd93b', '#ffb347');
  cloud(ctx, 452, 52, 0.85, '#ffffff');
  // neighbouring rooftops
  poly(ctx, [[0, 150], [70, 104], [140, 150]], '#c97b6a');
  rect(ctx, 8, 150, 124, 190, '#f2c4a7');
  poly(ctx, [[420, 146], [490, 100], [560, 146]], '#a9714b');
  rect(ctx, 428, 146, 132, 194, '#f7d9b0');
  rr(ctx, 34, 186, 34, 44, 4, '#fff7e0');
  rr(ctx, 468, 182, 34, 44, 4, '#fff7e0');
  // bakery building
  rect(ctx, 132, 118, 296, 252, '#fff3df');
  poly(ctx, [[118, 122], [442, 122], [396, 66], [164, 66]], '#c1443c');
  for (let i = 0; i < 7; i++) line(ctx, 150 + i * 42, 116, 176 + i * 36, 72, 'rgba(120,40,35,0.45)', 4);
  rect(ctx, 372, 40, 26, 42, '#b08968');
  circ(ctx, 386, 30, 10, 'rgba(255,255,255,0.9)');
  circ(ctx, 400, 16, 13, 'rgba(255,255,255,0.75)');
  // shop sign with a pretzel
  rr(ctx, 176, 128, 208, 44, 12, '#7a4a2e');
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MORNING CRUMB', 280, 158);
  ring(ctx, 156, 150, 13, '#e0a458', 7);
  ring(ctx, 404, 150, 13, '#e0a458', 7);
  // striped awning; stripes turn teal in the twin
  for (let i = 0; i < 8; i++) {
    const x = 146 + i * 34;
    poly(ctx, [[x, 186], [x + 34, 186], [x + 40, 216], [x - 6, 216]],
      i % 2 === 0 ? (twin ? '#37b8a6' : '#c1443c') : '#fff7e0');
    ell(ctx, x + 17, 216, 20, 8, i % 2 === 0 ? (twin ? '#37b8a6' : '#c1443c') : '#fff7e0');
  }
  // big window
  rr(ctx, 152, 222, 256, 128, 8, '#bfe6f2');
  rr(ctx, 152, 222, 256, 128, 8, 'rgba(255,255,255,0.12)');
  line(ctx, 280, 222, 280, 350, '#7a4a2e', 7);
  poly(ctx, [[170, 340], [238, 232], [268, 232], [200, 340]], 'rgba(255,255,255,0.35)');
  // shelves inside
  rect(ctx, 162, 282, 236, 8, '#a9714b');
  rect(ctx, 162, 330, 236, 8, '#a9714b');
  // layer cake; frosting changes colour
  rr(ctx, 176, 252, 56, 30, 5, '#fff7e0');
  rr(ctx, 184, 234, 40, 22, 5, twin ? '#37b8e6' : '#ff7bac');
  for (let i = 0; i < 4; i++) circ(ctx, 190 + i * 10, 232, 4.5, '#c1443c');
  // croissants; one is eaten in the twin
  const croissant = (x, y) => {
    ctx.strokeStyle = '#e0a458';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, 14, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    line(ctx, x - 8, y - 12, x - 4, y - 4, '#b97e35', 3);
    line(ctx, x + 6, y - 13, x + 8, y - 5, '#b97e35', 3);
  };
  croissant(262, 276);
  croissant(300, 276);
  if (!twin) croissant(338, 276);
  // bread loaves on the lower shelf
  for (let i = 0; i < 3; i++) {
    const x = 188 + i * 52;
    ell(ctx, x, 318, 24, 14, '#d99a4e');
    line(ctx, x - 12, 310, x - 4, 318, '#b97e35', 3);
    line(ctx, x + 2, 308, x + 10, 316, '#b97e35', 3);
  }
  // cupcake, cherry on top only in the original
  poly(ctx, [[356, 330], [392, 330], [384, 302], [364, 302]], '#7c5cbf');
  ell(ctx, 374, 300, 19, 12, '#fff7e0');
  if (!twin) { circ(ctx, 374, 286, 7, '#c1443c'); line(ctx, 374, 280, 380, 272, '#3d7a44', 2.4); }
  // cat asleep in the window corner; off exploring in the twin
  if (!twin) {
    ell(ctx, 382, 268, 24, 13, '#f4a259');
    circ(ctx, 402, 260, 11, '#f4a259');
    tri(ctx, 394, 252, 398, 240, 404, 252, '#f4a259');
    tri(ctx, 406, 252, 412, 242, 414, 254, '#f4a259');
    line(ctx, 398, 260, 404, 260, '#7a4a2e', 2.4);
    ctx.strokeStyle = '#e08a3c';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(360, 262, 12, 0.4, 2.4); ctx.stroke();
  }
  // door with OPEN sign; flipped to CLOSED in the twin
  rr(ctx, 452, 232, 62, 138, 6, '#7a4a2e');
  rr(ctx, 462, 244, 42, 58, 4, '#bfe6f2');
  rr(ctx, 466, 256, 34, 20, 4, '#fff7e0');
  ctx.fillStyle = twin ? '#c1443c' : '#2e8b57';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText(twin ? 'CLOSED' : 'OPEN', 483, 270);
  circ(ctx, 504, 318, 4.5, '#ffd93b');
  // menu board; the price changes
  poly(ctx, [[56, 372], [116, 372], [108, 300], [64, 300]], '#4a5a52');
  poly(ctx, [[64, 364], [108, 364], [102, 308], [70, 308]], '#5c7065');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('BUN', 86, 326);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(twin ? '$9' : '$3', 86, 350);
  // street lamp, lit in the twin
  line(ctx, 532, 384, 532, 268, '#4a5a52', 6);
  if (twin) circ(ctx, 532, 252, 26, 'rgba(255,205,60,0.5)');
  circ(ctx, 532, 252, 13, twin ? '#ffd93b' : '#dfe9ee');
  tri(ctx, 514, 244, 550, 244, 532, 228, '#4a5a52');
  // pavement + flower boxes
  rect(ctx, 0, 370, W, 50, '#d8c3a5');
  for (let i = 0; i < 8; i++) line(ctx, i * 72, 370, i * 72 - 18, 420, 'rgba(150,120,85,0.6)', 3);
  rr(ctx, 150, 352, 260, 20, 5, '#a9714b');
  flowers(ctx, 77, 280, 350, 240, twin ? ['#ffd93b', '#ffb347'] : ['#ff7bac', '#c1443c'], 20);
  // bicycle leaning by the door
  ring(ctx, 150, 392, 17, '#4a5a52', 4);
  ring(ctx, 202, 392, 17, '#4a5a52', 4);
  line(ctx, 150, 392, 176, 362, '#c1443c', 4);
  line(ctx, 176, 362, 202, 392, '#c1443c', 4);
  line(ctx, 176, 362, 172, 392, '#c1443c', 4);
  line(ctx, 164, 358, 188, 358, '#7a4a2e', 5);
  rr(ctx, 196, 352, 26, 18, 3, '#e0a458');
}

// ---------------------------------------------------------------- scene 5
function paintWinter(ctx, twin) {
  sky(ctx, [[0, '#2b3a67'], [0.55, '#49639c'], [1, '#8fb3d9']]);
  stars(ctx, 17, 90, 210);
  // moon; a crescent in the twin
  circ(ctx, 486, 66, 30, '#fdf6d8');
  if (twin) circ(ctx, 502, 56, 26, '#31477a');
  else {
    circ(ctx, 476, 58, 6, '#e8dcb0');
    circ(ctx, 496, 78, 4.5, '#e8dcb0');
  }
  cloud(ctx, 130, 62, 0.9, 'rgba(220,232,248,0.85)');
  cloud(ctx, 330, 44, 0.7, 'rgba(220,232,248,0.7)');
  // snowy hills + village houses
  poly(ctx, [[0, 252], [150, 196], [320, 252], [470, 206], [560, 244], [560, 420], [0, 420]], '#e8f1fa');
  const house = (x, y, w, wall, lit) => {
    rect(ctx, x, y, w, 58, wall);
    poly(ctx, [[x - 8, y], [x + w + 8, y], [x + w / 2, y - 36]], '#ffffff');
    poly(ctx, [[x - 2, y], [x + w + 2, y], [x + w / 2, y - 28]], '#c1443c');
    rr(ctx, x + 12, y + 16, 18, 20, 3, lit ? '#ffd93b' : '#33455e');
    rr(ctx, x + w - 30, y + 16, 18, 20, 3, '#ffd93b');
    rr(ctx, x + w / 2 - 10, y + 28, 20, 30, 3, '#6e452a');
  };
  house(36, 196, 96, '#f2c4a7', true);
  house(420, 188, 104, '#f7d9b0', !twin);
  house(238, 178, 84, '#e8b4b8', true);
  // decorated pines; the lights change colour
  const litPine = (x, y, s, bulbs) => {
    pine(ctx, x, y, s, '#24513c', '#2e6b4c');
    ell(ctx, x, y - 104 * s, 15 * s, 8 * s, '#ffffff');
    const r = rng(x);
    for (let i = 0; i < 16; i++) {
      const t = r();
      const bx = x + (r() - 0.5) * 52 * s * (1 - t * 0.6);
      const by = y - 16 * s - t * 82 * s;
      circ(ctx, bx, by, 3.6, bulbs[i % bulbs.length]);
    }
    star5(ctx, x, y - 116 * s, 9 * s, '#ffd93b');
  };
  function star5(c, x, y, s, color) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 === 0 ? s : s * 0.45;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  }
  litPine(182, 292, 1.05, twin ? ['#37b8e6', '#ffffff'] : ['#ff5d5d', '#ffd93b', '#37d0b0']);
  litPine(382, 286, 0.9, ['#ff5d5d', '#ffd93b', '#37d0b0']);
  // frozen pond
  ell(ctx, 286, 356, 218, 52, '#cfe9f7');
  ell(ctx, 286, 350, 196, 44, '#e3f3fc');
  ctx.strokeStyle = 'rgba(120,175,215,0.75)';
  ctx.lineWidth = 2.4;
  for (const [x, y, w] of [[150, 352, 70], [330, 372, 92], [420, 344, 56], [220, 382, 64]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  // a crack across the ice, only in the twin
  if (twin) {
    ctx.strokeStyle = '#7fb3d9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(196, 330); ctx.lineTo(238, 348); ctx.lineTo(226, 366); ctx.lineTo(272, 380);
    ctx.stroke();
    line(ctx, 238, 348, 268, 340, '#7fb3d9', 2.4);
  }
  // skaters; one dress changes colour
  const skater = (x, y, dress, skin) => {
    tri(ctx, x - 17, y + 26, x + 17, y + 26, x, y - 16, dress);
    circ(ctx, x, y - 26, 10, skin);
    ctx.fillStyle = '#5c3a21';
    ctx.beginPath(); ctx.arc(x, y - 29, 10, Math.PI, Math.PI * 2); ctx.fill();
    line(ctx, x - 4, y + 26, x - 18, y + 44, '#33455e', 5);
    line(ctx, x + 4, y + 26, x + 20, y + 40, '#33455e', 5);
    line(ctx, x - 26, y + 46, x - 8, y + 46, '#8a8f98', 3);
    line(ctx, x + 12, y + 42, x + 30, y + 42, '#8a8f98', 3);
    line(ctx, x, y - 8, x - 24, y + 2, dress, 6);
    line(ctx, x, y - 8, x + 24, y - 16, dress, 6);
  };
  skater(252, 322, twin ? '#37b8a6' : '#e4572e', '#f2c49b');
  skater(356, 334, '#7c5cbf', '#c98d64');
  skater(150, 338, '#37b8e6', '#f2c49b');
  // snowman; hat colour + scarf come and go
  circ(ctx, 84, 368, 34, '#ffffff');
  ring(ctx, 84, 368, 34, '#c9dcee', 2.5);
  circ(ctx, 84, 320, 24, '#ffffff');
  ring(ctx, 84, 320, 24, '#c9dcee', 2.5);
  circ(ctx, 84, 284, 17, '#ffffff');
  ring(ctx, 84, 284, 17, '#c9dcee', 2.5);
  circ(ctx, 78, 280, 2.6, '#22303c'); circ(ctx, 90, 280, 2.6, '#22303c');
  tri(ctx, 84, 284, 106, 289, 84, 292, '#f59e0b');
  rr(ctx, 64, 252, 40, 8, 4, twin ? '#37b8a6' : '#c1443c');
  rr(ctx, 71, 226, 26, 28, 4, twin ? '#37b8a6' : '#c1443c');
  if (!twin) {
    rr(ctx, 66, 298, 36, 11, 5, '#e4572e');
    rr(ctx, 92, 306, 11, 30, 5, '#e4572e');
  }
  circ(ctx, 84, 326, 3.4, '#22303c'); circ(ctx, 84, 342, 3.4, '#22303c');
  line(ctx, 62, 322, 30, 296, '#7a4a2e', 5);
  line(ctx, 106, 322, 136, 300, '#7a4a2e', 5);
  // bench with forgotten mittens
  rect(ctx, 452, 330, 84, 9, '#8d5a38');
  rect(ctx, 452, 312, 84, 8, '#a9714b');
  rect(ctx, 458, 339, 8, 26, '#6e452a');
  rect(ctx, 522, 339, 8, 26, '#6e452a');
  if (!twin) {
    ell(ctx, 478, 326, 9, 12, '#e4572e');
    ell(ctx, 500, 326, 9, 12, '#e4572e');
  }
  // flag pole by the pond; the flag is gone in the twin
  line(ctx, 500, 300, 500, 196, '#8a8f98', 5);
  if (!twin) poly(ctx, [[500, 198], [534, 208], [500, 220]], '#37d0b0');
  // snowballs; a bigger pile in the twin
  const balls = twin ? 6 : 3;
  for (let i = 0; i < balls; i++) {
    circ(ctx, 452 + (i % 3) * 24, 388 - Math.floor(i / 3) * 20, 12, '#ffffff');
    ring(ctx, 452 + (i % 3) * 24, 388 - Math.floor(i / 3) * 20, 12, '#c9dcee', 2);
  }
  // falling snow
  const r = rng(71);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 70; i++) circ(ctx, r() * W, r() * H, 1.6 + r() * 2.4, 'rgba(255,255,255,0.85)');
}

// ---------------------------------------------------------------- scene 6
function paintBalloon(ctx, twin) {
  sky(ctx, [[0, '#7ec8f7'], [0.55, '#bde7ff'], [1, '#fff3d6']]);
  sunFace(ctx, 70, 64, 27, '#ffd93b', '#ffb347');
  if (twin) {
    rr(ctx, 44, 52, 22, 14, 6, '#22303c');
    rr(ctx, 74, 52, 22, 14, 6, '#22303c');
    line(ctx, 66, 57, 74, 57, '#22303c', 4);
  }
  cloud(ctx, 220, 56, 1, '#ffffff');
  cloud(ctx, 420, 110, 0.8, '#ffffff');
  cloud(ctx, 96, 140, 0.7, '#f4fbff');
  bird(ctx, 320, 84, 1, '#3c5a72');
  // rolling fairground meadow
  poly(ctx, [[0, 300], [180, 262], [380, 300], [560, 272], [560, 420], [0, 420]], '#7cc97e');
  poly(ctx, [[0, 348], [220, 318], [440, 348], [560, 330], [560, 420], [0, 420]], '#69b96a');
  grass(ctx, 13, 356, 416, '#4c9450', 90);
  // ferris wheel; one cabin changes colour
  const fx = 452, fy = 216, fr = 86;
  line(ctx, fx, fy, fx - 44, 356, '#7c5cbf', 7);
  line(ctx, fx, fy, fx + 44, 356, '#7c5cbf', 7);
  ring(ctx, fx, fy, fr, '#7c5cbf', 6);
  ring(ctx, fx, fy, fr * 0.62, 'rgba(124,92,191,0.55)', 4);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const cx = fx + Math.cos(a) * fr, cy = fy + Math.sin(a) * fr;
    line(ctx, fx, fy, cx, cy, 'rgba(124,92,191,0.7)', 3.4);
    const colors = ['#e4572e', '#ffd93b', '#37b8a6', '#ff7bac'];
    let c = colors[i % 4];
    if (twin && i === 2) c = '#37b8e6';
    rr(ctx, cx - 13, cy - 2, 26, 20, 6, c);
    tri(ctx, cx - 15, cy - 2, cx + 15, cy - 2, cx, cy - 16, '#fff7e0');
  }
  circ(ctx, fx, fy, 11, '#ffd93b');
  // big balloon; its stripes change colour
  const balloon = (x, y, s, c1, c2) => {
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      ctx.fillStyle = i % 2 === 0 ? c1 : c2;
      ctx.beginPath();
      ctx.ellipse(x, y, 52 * s * (1 - Math.abs(t - 0.5) * 0.9), 62 * s, 0, 0, Math.PI * 2);
      ctx.save();
      ctx.beginPath(); ctx.rect(x - 54 * s + i * 22 * s, y - 64 * s, 22 * s, 128 * s); ctx.clip();
      ctx.beginPath(); ctx.ellipse(x, y, 52 * s, 62 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    poly(ctx, [[x - 20 * s, y + 54 * s], [x + 20 * s, y + 54 * s], [x + 10 * s, y + 74 * s], [x - 10 * s, y + 74 * s]], c1);
    line(ctx, x - 12 * s, y + 72 * s, x - 14 * s, y + 92 * s, '#7a4a2e', 3);
    line(ctx, x + 12 * s, y + 72 * s, x + 14 * s, y + 92 * s, '#7a4a2e', 3);
    rr(ctx, x - 17 * s, y + 92 * s, 34 * s, 24 * s, 4, '#a9714b');
    line(ctx, x - 17 * s, y + 102 * s, x + 17 * s, y + 102 * s, '#8d5a38', 3);
  };
  balloon(150, 138, 1.15, twin ? '#37b8a6' : '#e4572e', '#fff7e0');
  if (!twin) balloon(316, 96, 0.55, '#7c5cbf', '#ffd93b');
  balloon(84, 268, 0.42, '#37b8e6', '#ffffff');
  // striped fair tent; roof colour changes
  rect(ctx, 196, 318, 150, 66, '#fff7e0');
  for (let i = 0; i < 6; i++) {
    poly(ctx, [[271, 252], [196 + i * 25, 318], [221 + i * 25, 318]],
      i % 2 === 0 ? (twin ? '#7c5cbf' : '#c1443c') : '#fff7e0');
  }
  line(ctx, 271, 252, 271, 226, '#7a4a2e', 4);
  poly(ctx, [[271, 226], [298, 233], [271, 242]], '#ffd93b');
  tri(ctx, 246, 384, 296, 384, 271, 330, '#5c3a21');
  rr(ctx, 212, 336, 24, 24, 4, '#bfe6f2');
  rr(ctx, 306, 336, 24, 24, 4, '#bfe6f2');
  // bunting between poles; one flag missing in the twin
  line(ctx, 36, 384, 36, 300, '#7a4a2e', 5);
  line(ctx, 196, 384, 196, 300, '#7a4a2e', 5);
  ctx.strokeStyle = '#5c4633';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(36, 304); ctx.quadraticCurveTo(116, 340, 196, 304); ctx.stroke();
  const flagColors = ['#e4572e', '#ffd93b', '#37b8a6', '#ff7bac', '#37b8e6', '#7c5cbf', '#e4572e'];
  for (let i = 0; i < 7; i++) {
    if (twin && i === 1) continue;
    const t = (i + 0.5) / 7;
    const x = 36 + t * 160;
    const y = 304 + Math.sin(t * Math.PI) * 26;
    tri(ctx, x - 10, y, x + 10, y, x, y + 20, flagColors[i]);
  }
  // kite in the sky; gone in the twin
  if (!twin) {
    poly(ctx, [[368, 150], [392, 178], [368, 212], [344, 178]], '#ff7bac');
    poly(ctx, [[368, 150], [392, 178], [368, 178]], '#ffd93b');
    ctx.strokeStyle = '#5c4633';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(368, 212); ctx.quadraticCurveTo(348, 248, 366, 282); ctx.stroke();
    tri(ctx, 356, 236, 368, 242, 354, 248, '#37b8a6');
    tri(ctx, 360, 262, 372, 268, 358, 274, '#e4572e');
  }
  // carousel horse on a pole; saddle colour changes
  line(ctx, 120, 404, 120, 330, '#8a8f98', 5);
  ell(ctx, 120, 356, 34, 19, '#ffffff');
  ell(ctx, 150, 338, 15, 11, '#ffffff', -0.5);
  tri(ctx, 158, 330, 164, 318, 168, 332, '#ffffff');
  circ(ctx, 154, 336, 2.6, '#22303c');
  poly(ctx, [[132, 330], [148, 330], [142, 348], [128, 346]], '#e4572e');
  rr(ctx, 106, 338, 28, 16, 5, twin ? '#37b8e6' : '#c1443c');
  line(ctx, 96, 368, 84, 388, '#e8eef2', 8);
  line(ctx, 140, 368, 152, 386, '#e8eef2', 8);
  ctx.strokeStyle = '#ffd93b';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(88, 348); ctx.quadraticCurveTo(70, 366, 80, 388); ctx.stroke();
  // welcome banner; one star fewer in the twin
  rr(ctx, 382, 366, 150, 34, 8, '#7a4a2e');
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FAIR DAY', 482, 389);
  const bannerStars = twin ? 2 : 3;
  for (let i = 0; i < bannerStars; i++) {
    circ(ctx, 394 + i * 15, 383, 5, '#ffd93b');
  }
  flowers(ctx, 101, 280, 404, 420, ['#ff7bac', '#ffd93b', '#ffffff'], 18);
}

export const SCENES = [
  {
    id: 'cabin', name: 'Lakeside Cabin', sub: 'Morning on the still water', time: 170,
    paint: paintCabin,
    diffs: [
      { id: 'sun', x: 472, y: 66, r: 44, label: 'The sun shrank and turned orange' },
      { id: 'snowcap', x: 322, y: 104, r: 40, label: 'The mountain lost its snowcap' },
      { id: 'smoke', x: 140, y: 118, r: 40, label: 'Two smoke puffs drifted away' },
      { id: 'window', x: 194, y: 226, r: 32, label: 'The cabin window went dark' },
      { id: 'shirt', x: 240, y: 222, r: 34, label: 'The shirt on the line changed colour' },
      { id: 'pine', x: 238, y: 268, r: 44, label: 'A pine by the shore vanished' },
      { id: 'sail', x: 434, y: 306, r: 42, label: 'The sail turned teal' },
      { id: 'duck', x: 308, y: 350, r: 42, label: 'Mother duck swam off' },
      { id: 'flowers', x: 118, y: 392, r: 46, label: 'The flower patch turned violet' },
    ],
  },
  {
    id: 'oasis', name: 'Desert Oasis', sub: 'Shade, dates and a resting camel', time: 170,
    paint: paintOasis,
    diffs: [
      { id: 'dates', x: 244, y: 212, r: 44, label: 'The dates turned purple' },
      { id: 'tent', x: 103, y: 306, r: 48, label: 'The tent stripe turned teal' },
      { id: 'flag', x: 116, y: 246, r: 32, label: 'The tent flag turned gold' },
      { id: 'saddle', x: 213, y: 324, r: 40, label: 'The camel saddle changed colour' },
      { id: 'jar', x: 486, y: 320, r: 36, label: 'A clay jar disappeared' },
      { id: 'lantern', x: 356, y: 338, r: 38, label: 'The lantern lit up' },
      { id: 'rug', x: 102, y: 400, r: 44, label: 'The rug turned violet' },
      { id: 'prints', x: 232, y: 398, r: 46, label: 'The footprints blew away' },
      { id: 'cactus', x: 527, y: 204, r: 34, label: 'The cactus flower turned gold' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', sub: 'A slow parade under the waves', time: 190,
    paint: paintReef,
    diffs: [
      { id: 'turtle', x: 158, y: 118, r: 58, label: 'The turtle cruised away' },
      { id: 'jelly', x: 492, y: 100, r: 48, label: 'The jellyfish drifted off' },
      { id: 'clown', x: 392, y: 150, r: 44, label: 'The clownfish stripes turned blue' },
      { id: 'horse', x: 262, y: 212, r: 48, label: 'The seahorse turned around' },
      { id: 'bubbles', x: 328, y: 196, r: 52, label: 'More bubbles are rising' },
      { id: 'coral', x: 112, y: 340, r: 52, label: 'The coral turned violet' },
      { id: 'chest', x: 393, y: 348, r: 50, label: 'The treasure chest opened' },
      { id: 'star', x: 276, y: 388, r: 36, label: 'The starfish turned teal' },
      { id: 'pearl', x: 140, y: 388, r: 38, label: 'The pearl is gone' },
    ],
  },
  {
    id: 'bakery', name: 'The Bakery Window', sub: 'Warm bread, one sleepy cat', time: 190,
    paint: paintBakery,
    diffs: [
      { id: 'awning', x: 280, y: 200, r: 52, label: 'The awning stripes turned teal' },
      { id: 'cake', x: 204, y: 248, r: 42, label: 'The cake frosting turned blue' },
      { id: 'croissant', x: 338, y: 272, r: 36, label: 'A croissant was eaten' },
      { id: 'cat', x: 384, y: 262, r: 42, label: 'The cat went exploring' },
      { id: 'cherry', x: 374, y: 292, r: 34, label: 'The cherry vanished' },
      { id: 'sign', x: 483, y: 266, r: 38, label: 'The sign flipped to CLOSED' },
      { id: 'price', x: 86, y: 338, r: 40, label: 'The bun price went up' },
      { id: 'lamp', x: 532, y: 252, r: 40, label: 'The street lamp lit up' },
      { id: 'box', x: 280, y: 350, r: 52, label: 'The window flowers turned gold' },
    ],
  },
  {
    id: 'winter', name: 'Winter Ice Rink', sub: 'Skaters under a cold moon', time: 210,
    paint: paintWinter,
    diffs: [
      { id: 'moon', x: 486, y: 66, r: 44, label: 'The moon became a crescent' },
      { id: 'house', x: 444, y: 214, r: 40, label: 'A house window went dark' },
      { id: 'lights', x: 182, y: 238, r: 52, label: 'The pine lights turned icy blue' },
      { id: 'hat', x: 84, y: 246, r: 40, label: 'The snowman hat changed colour' },
      { id: 'scarf', x: 84, y: 306, r: 38, label: 'The snowman lost his scarf' },
      { id: 'dress', x: 252, y: 322, r: 46, label: 'A skater dress turned teal' },
      { id: 'crack', x: 222, y: 364, r: 46, label: 'A crack split the ice' },
      { id: 'mittens', x: 489, y: 326, r: 40, label: 'The mittens were picked up' },
      { id: 'flag', x: 516, y: 208, r: 36, label: 'The rink flag blew away' },
      { id: 'balls', x: 476, y: 378, r: 42, label: 'More snowballs piled up' },
    ],
  },
  {
    id: 'balloon', name: 'Balloon Fair Day', sub: 'Stripes over the fairground', time: 210,
    paint: paintBalloon,
    diffs: [
      { id: 'sun', x: 70, y: 64, r: 46, label: 'The sun put on sunglasses' },
      { id: 'big', x: 150, y: 138, r: 66, label: 'The big balloon changed colour' },
      { id: 'small', x: 316, y: 110, r: 52, label: 'A small balloon floated away' },
      { id: 'kite', x: 368, y: 190, r: 52, label: 'The kite slipped its string' },
      { id: 'cabin', x: 419, y: 292, r: 40, label: 'A ferris cabin turned blue' },
      { id: 'tent', x: 271, y: 286, r: 54, label: 'The tent roof turned violet' },
      { id: 'bunting', x: 70, y: 324, r: 38, label: 'A bunting flag went missing' },
      { id: 'saddle', x: 120, y: 346, r: 42, label: 'The carousel saddle turned blue' },
      { id: 'banner', x: 410, y: 383, r: 42, label: 'The banner lost a star' },
    ],
  },
];
