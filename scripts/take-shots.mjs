// Retakes the 4 screenshots by really playing the game in headless Chromium.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const require = createRequire('/home/hatch/workspace/shot-tools/package.json');
const { chromium } = require('playwright-core');

const here = new URL('.', import.meta.url).pathname;
const gameRoot = join(here, '..', 'game');
const outDir = join(here, '..', 'screenshots');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent((req.url ?? '/').split('?')[0]));
  const file = join(gameRoot, path === '/' ? 'index.html' : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((resolve) => server.listen(8097, resolve));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 920 } });
page.on('pageerror', (err) => { console.error('page error:', err.message); process.exitCode = 1; });
await page.goto('http://localhost:8097/', { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__mirror);

async function clickDiff(sceneIndex, diffId, panel = 1) {
  const point = await page.evaluate(([si, id]) => {
    const d = window.__mirror.SCENES[si].diffs.find((x) => x.id === id);
    return { x: d.x, y: d.y };
  }, [sceneIndex, diffId]);
  const box = await page.locator(panel === 0 ? '#canvasA' : '#canvasB').boundingBox();
  await page.mouse.click(box.x + (point.x / 560) * box.width, box.y + (point.y / 420) * box.height);
  await page.waitForTimeout(260);
}

async function shot(name) {
  await page.screenshot({ path: join(outDir, name), type: 'jpeg', quality: 82 });
  console.log('shot', name);
}

// 1 — Lakeside Cabin mid-hunt: 3 ringed on both panels, 6 still hiding.
await clickDiff(0, 'duck');
await clickDiff(0, 'sail', 0);
await clickDiff(0, 'smoke');
await shot('1-cabin-hunt.jpg');

// 2 — Coral Reef with a hint ring burning and the lens up.
await page.evaluate(() => window.__mirror.loadScene(2));
await page.waitForTimeout(200);
await clickDiff(2, 'clown');
await clickDiff(2, 'chest', 0);
await page.click('#hintBtn');
await page.click('#lensBtn');
const reefBox = await page.locator('#canvasB').boundingBox();
await page.mouse.move(reefBox.x + reefBox.width * 0.72, reefBox.y + reefBox.height * 0.34);
await page.waitForTimeout(320);
await shot('2-reef-hint-lens.jpg');
await page.click('#lensBtn');

// 3 — The scene map with live painted thumbnails.
await page.click('#mapBtn');
await page.waitForTimeout(420);
await shot('3-scene-map.jpg');
await page.click('#mapClose');

// 4 — Winter Ice Rink, half cleared under the moon.
await page.evaluate(() => window.__mirror.loadScene(4));
await page.waitForTimeout(200);
await clickDiff(4, 'moon');
await clickDiff(4, 'hat', 0);
await clickDiff(4, 'dress');
await clickDiff(4, 'flag');
await clickDiff(4, 'balls', 0);
await shot('4-winter-rink.jpg');

const summary = await page.evaluate(() => ({
  scene: window.__mirror.state.sceneIndex,
  found: window.__mirror.state.found.size,
  score: window.__mirror.state.score,
}));
console.log('final state', summary);

await browser.close();
server.close();
