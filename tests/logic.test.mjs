// Logic tests for MIRROR MEADOWS, run against the shipped scene data.
import { readFileSync } from 'node:fs';
import { SCENES, W, H } from '../game/src/scenes.js';

let pass = 0;
let fail = 0;
function check(name, ok, extra = '') {
  if (ok) { pass += 1; console.log(`ok   ${name}`); }
  else { fail += 1; console.log(`FAIL ${name} ${extra}`); }
}

// A recording 2d-context stand-in: every call and style set is logged, so a
// painter run can be compared between the original and the twin.
function mockCtx() {
  const log = [];
  const gradient = { addColorStop: (...a) => log.push(['stop', ...a]) };
  const target = {
    createLinearGradient: (...a) => { log.push(['grad', ...a]); return gradient; },
    measureText: () => ({ width: 10 }),
  };
  const ctx = new Proxy(target, {
    get(t, prop) {
      if (prop in t) return t[prop];
      if (prop === '__log') return log;
      return (...a) => { log.push([String(prop), ...a]); };
    },
    set(t, prop, value) {
      log.push(['set', String(prop), String(value)]);
      t[prop] = value;
      return true;
    },
  });
  return ctx;
}

check('six scenes ship', SCENES.length === 6, `got ${SCENES.length}`);
const totalDiffs = SCENES.reduce((n, s) => n + s.diffs.length, 0);
check('55 differences in all', totalDiffs === 55, `got ${totalDiffs}`);

const sceneIds = new Set();
for (const s of SCENES) {
  check(`${s.id}: unique scene id`, !sceneIds.has(s.id));
  sceneIds.add(s.id);
  check(`${s.id}: 9-10 differences`, s.diffs.length >= 9 && s.diffs.length <= 10,
    `got ${s.diffs.length}`);
  check(`${s.id}: generous clock`, s.time >= 150 && s.time <= 240, `got ${s.time}`);
  const ids = new Set();
  const labels = new Set();
  let zonesOk = true;
  for (const d of s.diffs) {
    if (ids.has(d.id) || labels.has(d.label)) zonesOk = false;
    ids.add(d.id);
    labels.add(d.label);
    if (!(d.x >= 0 && d.x <= W && d.y >= 0 && d.y <= H)) zonesOk = false;
    if (!(d.r >= 30 && d.r <= 70)) zonesOk = false;
    if (!d.label || d.label.length < 12) zonesOk = false;
  }
  check(`${s.id}: zones in bounds, labels unique`, zonesOk);
  // No two zones may share a centre click: nearest-match must stay unambiguous.
  let separated = true;
  for (let i = 0; i < s.diffs.length; i++) {
    for (let j = i + 1; j < s.diffs.length; j++) {
      const a = s.diffs[i];
      const b = s.diffs[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) < Math.min(a.r, b.r) * 0.8) separated = false;
    }
  }
  check(`${s.id}: zones separated`, separated);
  const a = mockCtx();
  const b = mockCtx();
  s.paint(a, false);
  s.paint(b, true);
  check(`${s.id}: painter draws richly`, a.__log.length > 220, `got ${a.__log.length}`);
  check(`${s.id}: twin actually differs`,
    JSON.stringify(a.__log) !== JSON.stringify(b.__log));
  const a2 = mockCtx();
  s.paint(a2, false);
  check(`${s.id}: painter is deterministic`,
    JSON.stringify(a.__log) === JSON.stringify(a2.__log));
}

// Offline promise: the shipped game files reference nothing on the network.
for (const file of ['game/index.html', 'game/src/game.js', 'game/src/scenes.js', 'game/src/audio.js']) {
  const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  check(`${file}: no network references`, !/https?:\/\//.test(text));
  check(`${file}: no fetch/XHR`, !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(text));
}

const index = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8');
check('index loads the game module', index.includes('src/game.js'));
check('index shows the STILL HIDING counter', index.includes('STILL HIDING'));
check('index has two boards', (index.match(/<canvas/g) || []).length === 2);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
