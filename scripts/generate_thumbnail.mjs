#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

function argVal(name, def) {
  const idx = process.argv.indexOf(name);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : def;
}

function required(flag) {
  const value = argVal(flag, '').trim();
  if (!value || value.startsWith('--')) throw new Error('Missing ' + flag);
  return value;
}
function escapeText(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
const framePath = path.resolve(required('--frame'));
const outPath = path.resolve(required('--out'));
const tag = escapeText(argVal('--tag', ''));
const title = escapeText(required('--title'));
const badge = escapeText(argVal('--badge', ''));
const width = Number(argVal('--width', '1080'));
const height = Number(argVal('--height', '1920'));
const dir = argVal('--dir', 'ltr');
const lang = argVal('--lang', dir === 'rtl' ? 'ar' : 'de');
if (!['rtl', 'ltr'].includes(dir) || !/^[a-zA-Z-]+$/.test(lang)) throw new Error('Invalid language');
const theme = argVal('--theme', dir === 'rtl' ? 'gold' : 'blue');
const isRTL = dir === 'rtl';
const isGold = theme === 'gold';
const isWissenssnack = theme === 'wissenssnack';
const brand = isWissenssnack ? JSON.parse(fs.readFileSync(new URL('../branding/wissenssnack/brand.json', import.meta.url), 'utf8')).colors : null;

const imgB64 = fs.readFileSync(framePath).toString('base64');
const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    position: relative;
    background: ${brand?.black ?? '#070b14'};
    font-family: ${isRTL ? '"Segoe UI", "Tahoma", "Arial", sans-serif' : 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'};
    color: #fff;
  }
  .bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: contrast(1.12) saturate(1.18);
  }
  .frame-border {
    position: absolute;
    inset: 22px;
    border: 5px solid ${brand?.gold ?? (isGold ? 'rgba(251, 191, 36, 0.80)' : 'rgba(56, 189, 248, 0.75)')};
    border-radius: 36px;
    box-shadow: inset 0 0 80px rgba(7, 11, 20, 0.85);
    pointer-events: none;
  }
  .top-gradient {
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 36%;
    background: linear-gradient(180deg, rgba(6, 10, 18, 0.96) 0%, rgba(6, 10, 18, 0.7) 65%, transparent 100%);
  }
  .bottom-gradient {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 24%;
    background: linear-gradient(0deg, rgba(6, 10, 18, 0.95) 0%, transparent 100%);
  }
  .header {
    position: absolute;
    top: 224px;
    left: 60px;
    right: 60px;
    text-align: center;
  }
  .pills {
    display: flex;
    justify-content: center;
    gap: 16px;
    margin-bottom: 22px;
  }
  .pills:has(.pill-red:empty):has(.pill-blue:empty), .pills div:empty { display: none; }
  .pill-red {
    background: ${brand?.gold ?? (isGold ? '#f59e0b' : '#ef4444')};
    color: ${brand?.black ?? (isGold ? '#0f172a' : '#fff')};
    font-weight: 900;
    font-size: 30px;
    letter-spacing: ${isRTL ? '0' : '2px'};
    padding: 10px 28px;
    border-radius: 12px;
  }
  .pill-blue {
    background: ${isWissenssnack ? brand.black : 'rgba(15, 23, 42, 0.92)'};
    border: 3px solid ${brand?.gold ?? (isGold ? '#fbbf24' : '#38bdf8')};
    color: ${brand?.gold ?? (isGold ? '#fde68a' : '#7dd3fc')};
    font-weight: 900;
    font-size: 30px;
    letter-spacing: ${isRTL ? '0' : '2px'};
    padding: 10px 28px;
    border-radius: 12px;
  }
  h1 {
    font-size: ${isRTL ? '78px' : '76px'};
    font-weight: 900;
    line-height: ${isRTL ? '1.30' : '1.12'};
    ${isRTL ? '' : 'text-transform: uppercase;'}
    text-shadow: 0 8px 28px rgba(0,0,0,0.95);
  }
</style>
</head>
<body>
  <img class="bg" src="data:image/png;base64,${imgB64}" />
  <div class="top-gradient"></div>
  <div class="bottom-gradient"></div>
  <div class="frame-border"></div>
  <div class="header">
    <div class="pills">
      <div class="pill-red">${tag}</div>
      <div class="pill-blue">${badge}</div>
    </div>
    <h1>${title}</h1>
  </div>
</body>
</html>`;

async function main() {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,

  });
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(html, { waitUntil: 'load' });
  const fits = await page.evaluate(async () => {
    await document.fonts.ready;
    await document.querySelector('img').decode();
    const box = document.querySelector('.header');
    return box.scrollWidth <= box.clientWidth && box.offsetHeight <= 360;
  });
  if (!fits) throw new Error('Cover title too long for phone');
  await page.screenshot({ path: outPath, type: 'png' });
  await browser.close();
  console.log('Saved thumbnail:', outPath);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
