// usage: node render.cjs <outDir> all|"0,40,150" [story.js]    (TOTAL is read from story.js; RESUME=1 skips existing)
const fs = require('node:fs');
const path = require('node:path');
function loadPW() {
  for (const mod of ['playwright', 'playwright-core', path.resolve('node_modules/playwright-core'), path.resolve('../../node_modules/playwright-core')]) {
    try { return require(mod); } catch {}
  }
  throw new Error('Could not locate playwright or playwright-core');
}
const { chromium } = loadPW();
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const dir = process.argv[2];
  const list = process.argv[3];
  fs.mkdirSync(dir, { recursive: true });
  const launchOpts = fs.existsSync(CHROME) ? { executablePath: CHROME, headless: true } : { headless: true };
  const b = await chromium.launch(launchOpts);
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => { console.error('PAGEERR', e.message); process.exit(1); });
  p.on('console', (m) => { if (m.type() === 'error') console.error('CONSOLE_ERR', m.text()); });
  await p.goto('file://' + path.resolve('index.html'));
  await p.evaluate(() => document.fonts.load('bold 60px "DejaVu Sans"'));
  const total = await p.evaluate(() => window.TOTAL || 0);
  let frames = [];
  if (list === 'all') {
    if (!total) { console.error('no TOTAL in story.js'); process.exit(1); }
    for (let i = 0; i < total; i++) frames.push(i);
  } else {
    frames = list.split(',').map(Number);
  }
  let n = 0;
  for (const f of frames) {
    const fn = path.join(dir, 'f' + String(f).padStart(4, '0') + '.jpg');
    if (process.env.RESUME && fs.existsSync(fn)) continue;
    const d = await p.evaluate((fr) => {
      window.drawFrame(fr);
      return document.getElementById('c').toDataURL('image/jpeg', 0.92);
    }, f);
    fs.writeFileSync(fn, Buffer.from(d.split(',')[1], 'base64'));
    if (++n % 100 === 0) console.log('done', n, 'of', frames.length);
  }
  await b.close();
  console.log('FINISHED', n, 'TOTAL', total);
})();
