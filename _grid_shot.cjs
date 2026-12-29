const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const [,, id, side = 'px', out = 'grid.png', extra = ''] = process.argv;
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await b.newPage({ viewport: { width: 1400, height: 800 } });
  p.on('console', m => console.log('CONSOLE', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:8765/_grid.html?id=${id}&side=${side}${extra ? '&' + extra : ''}`);
  await p.waitForFunction(() => window.__done === true, { timeout: 60000 });
  await p.screenshot({ path: path.join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'audit_draisienne', out) });
  await b.close();
})();
