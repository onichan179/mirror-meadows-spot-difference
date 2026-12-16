// MIRROR MEADOWS — game state, input, markers, lens, reticle and overlays.
import { SCENES, W, H } from './scenes.js';
import { sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvasA = $('canvasA');
const canvasB = $('canvasB');
const ctxA = canvasA.getContext('2d');
const ctxB = canvasB.getContext('2d');

const state = {
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  sceneScore: 0,
  combo: 0,
  bestCombo: 0,
  wrongs: 0,
  hintsLeft: 3,
  timeLeft: 0,
  playing: false,
  paused: false,
  cleared: false,
  hintId: null,
  hintUntil: 0,
  wrongMark: null,
  lens: false,
  lensPos: null,
  reticle: { panel: 0, x: W / 2, y: H / 2, visible: false },
  best: {},
};

try {
  state.best = JSON.parse(localStorage.getItem('mirror-meadows-best') || '{}');
} catch { state.best = {}; }

function scene() { return SCENES[state.sceneIndex]; }
function remaining() { return scene().diffs.filter((d) => !state.found.has(d.id)); }

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function say(text) {
  $('message').firstChild.textContent = text + ' ';
  $('combo').textContent = state.combo >= 2 ? `Combo ×${Math.min(state.combo, 8)}!` : '';
}

function refreshHud() {
  $('hiding').textContent = remaining().length;
  $('clock').textContent = fmtTime(state.timeLeft);
  $('clockStat').classList.toggle('danger', state.timeLeft <= 30 && state.playing);
  $('score').textContent = state.score;
  $('hints').textContent = state.hintsLeft;
  $('hintBtn').disabled = state.hintsLeft <= 0 || !state.playing;
  const dots = $('dots');
  dots.innerHTML = '';
  for (const d of scene().diffs) {
    const el = document.createElement('div');
    el.className = 'dot' + (state.found.has(d.id) ? ' found' : '');
    dots.appendChild(el);
  }
}

function drawMarker(ctx, d, now) {
  ctx.save();
  ctx.strokeStyle = '#1d9e75';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 46), 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 46) + 4, 0, Math.PI * 2); ctx.stroke();
  const bx = d.x + Math.min(d.r, 46) * 0.72;
  const by = d.y - Math.min(d.r, 46) * 0.72;
  ctx.fillStyle = '#1d9e75';
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 7, by - 5.5);
  ctx.stroke();
  ctx.restore();
}

function drawHint(ctx, now) {
  if (!state.hintId || now > state.hintUntil) return;
  const d = scene().diffs.find((x) => x.id === state.hintId);
  if (!d) return;
  const pulse = 1 + Math.sin(now / 160) * 0.14;
  ctx.save();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 8]);
  ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r + 12, 58) * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawWrong(ctx, panel, now) {
  const m = state.wrongMark;
  if (!m || m.panel !== panel || now > m.until) return;
  const fade = Math.min(1, (m.until - now) / 300);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.strokeStyle = '#e4572e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const s = 17;
  ctx.beginPath();
  ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
  ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
  ctx.stroke();
  ctx.restore();
}

function drawReticle(ctx, panel) {
  const r = state.reticle;
  if (!r.visible || r.panel !== panel) return;
  ctx.save();
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(r.x, r.y, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(r.x, r.y, 28, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#22303c';
  for (const [dx, dy] of [[-36, 0], [36, 0], [0, -36], [0, 36]]) {
    ctx.beginPath();
    ctx.moveTo(r.x + dx * 0.72, r.y + dy * 0.72);
    ctx.lineTo(r.x + dx, r.y + dy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLens(ctx, panel, twin) {
  if (!state.lens || !state.lensPos || state.lensPos.panel !== panel) return;
  const { x, y } = state.lensPos;
  const R = 84;
  const zoom = 2.1;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.translate(-x, -y);
  scene().paint(ctx, twin);
  for (const d of scene().diffs) if (state.found.has(d.id)) drawMarker(ctx, d, performance.now());
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#7a4a2e';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, R - 5, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#7a4a2e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + R * 0.72, y + R * 0.72);
  ctx.lineTo(x + R * 1.12, y + R * 1.12);
  ctx.stroke();
  ctx.restore();
}

function render(now = performance.now()) {
  const s = scene();
  s.paint(ctxA, false);
  s.paint(ctxB, true);
  for (const d of s.diffs) {
    if (state.found.has(d.id)) {
      drawMarker(ctxA, d, now);
      drawMarker(ctxB, d, now);
    }
  }
  if (!state.playing && !state.cleared && state.timeLeft <= 0) {
    for (const d of remaining()) {
      drawHintRing(ctxA, d);
      drawHintRing(ctxB, d);
    }
  }
  drawHint(ctxA, now);
  drawHint(ctxB, now);
  drawWrong(ctxA, 0, now);
  drawWrong(ctxB, 1, now);
  drawReticle(ctxA, 0);
  drawReticle(ctxB, 1);
  drawLens(ctxA, 0, false);
  drawLens(ctxB, 1, true);
}

function drawHintRing(ctx, d) {
  ctx.save();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 7]);
  ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 46), 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function confetti() {
  const box = $('confetti');
  const colors = ['#e4572e', '#ffb703', '#37b8a6', '#ff7bac', '#37b8e6', '#7c5cbf'];
  for (let i = 0; i < 90; i++) {
    const el = document.createElement('i');
    el.style.left = `${Math.random() * 100}%`;
    el.style.background = colors[i % colors.length];
    el.style.animationDuration = `${1.6 + Math.random() * 1.8}s`;
    el.style.animationDelay = `${Math.random() * 0.5}s`;
    el.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }
}

function loadScene(index, keepScore = true) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.combo = 0;
  state.wrongs = 0;
  state.hintsLeft = 3;
  state.timeLeft = scene().time;
  state.playing = true;
  state.paused = false;
  state.cleared = false;
  state.hintId = null;
  state.wrongMark = null;
  state.sceneScore = 0;
  if (!keepScore) state.score = 0;
  $('sceneName').textContent = scene().name;
  $('sceneSub').textContent = scene().sub;
  $('endOverlay').classList.remove('show');
  say(`Find ${scene().diffs.length} differences. Click either picture.`);
  refreshHud();
  render();
}

function starsFor() {
  const frac = state.timeLeft / scene().time;
  if (frac > 0.4 && state.wrongs <= 2) return 3;
  if (frac > 0.15) return 2;
  return 1;
}

function finish(cleared) {
  state.playing = false;
  state.cleared = cleared;
  if (cleared) {
    const bonus = Math.ceil(state.timeLeft) * 10;
    state.score += bonus;
    state.sceneScore += bonus;
    const stars = starsFor();
    const prev = state.best[scene().id] || 0;
    if (stars > prev) {
      state.best[scene().id] = stars;
      try { localStorage.setItem('mirror-meadows-best', JSON.stringify(state.best)); } catch { /* offline file */ }
    }
    $('endTitle').textContent = `${scene().name} Cleared!`;
    $('endStars').innerHTML = [1, 2, 3]
      .map((i) => `<span class="${i <= stars ? 'lit' : ''}">★</span>`).join('');
    $('endText').textContent =
      `All ${scene().diffs.length} differences found with ${fmtTime(state.timeLeft)} to spare. ` +
      `Time bonus +${bonus}. Best combo ×${Math.min(state.bestCombo, 8)}. Score ${state.score}.`;
    sound.clear();
    confetti();
  } else {
    $('endTitle').textContent = 'Time Up!';
    $('endStars').innerHTML = '<span>★</span><span>★</span><span>★</span>';
    $('endText').textContent =
      `${remaining().length} difference${remaining().length === 1 ? '' : 's'} stayed hidden — ` +
      'the golden rings show where they were. Score ' + state.score + '.';
    sound.over();
  }
  refreshHud();
  render();
  setTimeout(() => $('endOverlay').classList.add('show'), cleared ? 650 : 900);
}

function guess(x, y, panel) {
  if (!state.playing || state.paused) return false;
  const candidates = remaining()
    .map((d) => ({ d, dist: Math.hypot(x - d.x, y - d.y) }))
    .filter((c) => c.dist <= c.d.r)
    .sort((a, b) => a.dist / a.d.r - b.dist / b.d.r);
  if (candidates.length) {
    const d = candidates[0].d;
    state.found.add(d.id);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 * Math.min(state.combo, 8);
    state.score += points;
    state.sceneScore += points;
    if (state.hintId === d.id) state.hintId = null;
    sound.found(state.combo);
    say(`${d.label}. +${points} — ${remaining().length} still hiding.`);
    refreshHud();
    render();
    if (remaining().length === 0) finish(true);
    return true;
  }
  state.combo = 0;
  state.wrongs += 1;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMark = { x, y, panel, until: performance.now() + 750 };
  sound.wrong();
  const board = panel === 0 ? $('boardA') : $('boardB');
  board.classList.remove('shake');
  void board.offsetWidth;
  board.classList.add('shake');
  say('Nothing changed there — minus 5 seconds.');
  refreshHud();
  render();
  if (state.timeLeft <= 0) finish(false);
  return false;
}

function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return;
  const left = remaining();
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 150);
  state.hintId = d.id;
  state.hintUntil = performance.now() + 2600;
  sound.hint();
  say('The golden ring is watching one of them… (−150)');
  refreshHud();
  render();
}

function buildMap() {
  const grid = $('mapGrid');
  grid.innerHTML = '';
  SCENES.forEach((s, i) => {
    const btn = document.createElement('button');
    const thumb = document.createElement('canvas');
    thumb.width = 280;
    thumb.height = 210;
    const tctx = thumb.getContext('2d');
    tctx.scale(0.5, 0.5);
    s.paint(tctx, false);
    const stars = state.best[s.id] || 0;
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = `${i + 1}. ${s.name}`;
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `${s.diffs.length} differences · ${fmtTime(s.time)}` +
      (stars ? ` · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : '');
    btn.append(thumb, name, meta);
    btn.addEventListener('click', () => {
      $('mapOverlay').classList.remove('show');
      sound.click();
      loadScene(i);
    });
    grid.appendChild(btn);
  });
}

function canvasPos(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

[canvasA, canvasB].forEach((canvas, panel) => {
  canvas.addEventListener('click', (event) => {
    const p = canvasPos(event, canvas);
    state.reticle = { panel, x: p.x, y: p.y, visible: false };
    guess(p.x, p.y, panel);
  });
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPos(event, canvas);
    state.lensPos = { panel, x: p.x, y: p.y };
    if (state.lens) render();
  });
  canvas.addEventListener('mouseleave', () => {
    state.lensPos = null;
    if (state.lens) render();
  });
});

$('hintBtn').addEventListener('click', useHint);
$('lensBtn').addEventListener('click', () => {
  state.lens = !state.lens;
  $('lensBtn').classList.toggle('on', state.lens);
  say(state.lens ? 'Lens on — hover a picture to zoom in.' : 'Lens off.');
  render();
});
$('mapBtn').addEventListener('click', () => { buildMap(); $('mapOverlay').classList.add('show'); });
$('mapClose').addEventListener('click', () => $('mapOverlay').classList.remove('show'));
$('restartBtn').addEventListener('click', () => {
  state.score = Math.max(0, state.score - state.sceneScore);
  loadScene(state.sceneIndex);
});
$('soundBtn').addEventListener('click', () => {
  const muted = sound.toggle();
  $('soundBtn').textContent = muted ? 'Sound Off' : 'Sound On';
});
$('nextBtn').addEventListener('click', () => loadScene(state.sceneIndex + 1));
$('againBtn').addEventListener('click', () => {
  state.score = Math.max(0, state.score - state.sceneScore);
  loadScene(state.sceneIndex);
});
$('endMapBtn').addEventListener('click', () => {
  $('endOverlay').classList.remove('show');
  buildMap();
  $('mapOverlay').classList.add('show');
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const r = state.reticle;
  const step = event.shiftKey ? 34 : 16;
  if (key === 'arrowleft') { r.x = Math.max(0, r.x - step); r.visible = true; }
  else if (key === 'arrowright') { r.x = Math.min(W, r.x + step); r.visible = true; }
  else if (key === 'arrowup') { r.y = Math.max(0, r.y - step); r.visible = true; }
  else if (key === 'arrowdown') { r.y = Math.min(H, r.y + step); r.visible = true; }
  else if (key === 'tab') { r.panel = 1 - r.panel; r.visible = true; }
  else if (key === 'enter' && r.visible) { guess(r.x, r.y, r.panel); return; }
  else if (key === 'h') { useHint(); return; }
  else if (key === 'l') { $('lensBtn').click(); return; }
  else if (key === 'm') { $('soundBtn').click(); return; }
  else if (key === 'p') {
    if (state.playing) {
      state.paused = !state.paused;
      say(state.paused ? 'Paused. Press P to keep hunting.' : 'Back to the hunt.');
    }
    return;
  } else if (/^[1-6]$/.test(key)) {
    loadScene(Number(key) - 1);
    return;
  } else return;
  event.preventDefault();
  render();
});

let lastTick = performance.now();
let lastSecond = -1;
function loop(now) {
  const dt = (now - lastTick) / 1000;
  lastTick = now;
  if (state.playing && !state.paused) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    const sec = Math.ceil(state.timeLeft);
    if (sec !== lastSecond) {
      lastSecond = sec;
      if (sec <= 10 && sec > 0) sound.tick();
      refreshHud();
    }
    if (state.timeLeft <= 0) finish(false);
  }
  if (state.hintId || state.wrongMark || state.lens) render(now);
  requestAnimationFrame(loop);
}

loadScene(0, false);
requestAnimationFrame(loop);

// Small handle for automated play-testing and screenshots.
window.__mirror = { state, guess, loadScene, useHint, SCENES };
