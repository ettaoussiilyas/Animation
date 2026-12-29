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
  const launchOpts = fs.existsSync(CHROME) ? { executablePath: CHROME, headless: true } : { headless: true };
  const b = await chromium.launch(launchOpts);
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => { console.error('ERR', e.message); });
  p.on('console', (m) => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  const names = { 1: 'v4_people_sheet', 2: 'v4_scene_sheet', 3: 'v4_env_sheet', 4: 'v4_face_sheet', 5: 'v4_animals_sheet' };
  for (const pg of (process.argv[2] || '1,2,3').split(',')) {
    await p.goto('file://' + path.resolve('sheet4.html') + '?p=' + pg);
    await p.evaluate(() => document.fonts.load('bold 60px "DejaVu Sans"'));
    await p.waitForTimeout(300);
    const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
    fs.writeFileSync(names[pg] + '.png', Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
  console.log('ok');
})();
