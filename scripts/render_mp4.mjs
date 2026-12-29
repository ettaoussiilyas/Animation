#!/usr/bin/env node
// Capture an episode at explicit times with its finished mix.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

function argVal(name, def) {
  const idx = process.argv.indexOf(name);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : def;
}

const ROOT = path.resolve(process.cwd(), argVal('--dir', ''));
const WIDTH = Number(argVal('--width', '1080'));
const HEIGHT = Number(argVal('--height', '1920'));
const FPS = Number(argVal('--fps', '24'));
const DURATION = Number(argVal('--duration', 'NaN'));
const START = Number(argVal('--start', '0'));
const END_ARG = argVal('--end', null);
const END = END_ARG !== null ? Number(END_ARG) : START + DURATION;
const IS_CLIP = START > 0 || END_ARG !== null;
const OUT_MP4 = path.join(ROOT, argVal('--out', 'video.mp4'));
const AUDIO_PATH = path.join(ROOT, 'audio', 'final_mix.mp3');
const VERIFY_DIR = path.join(ROOT, 'verify_frames');
if (!argVal('--dir', '') || !fs.existsSync(path.join(ROOT, 'index.html')) ||
    !fs.existsSync(AUDIO_PATH) || !Number.isFinite(END) || !(START >= 0 && END > START) ||
    path.dirname(OUT_MP4) !== ROOT || !OUT_MP4.endsWith('.mp4')) {
  throw new Error('Expected episode, mix, valid duration or end and local MP4 name');
}
fs.mkdirSync(VERIFY_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.hdr': 'application/octet-stream',
  '.bin': 'application/octet-stream',
  '.wasm': 'application/wasm',
};

function startServer() {
  const WORKSPACE_ROOT = process.cwd();
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      const shared = ['/node_modules/three/', '/node_modules/@dimforge/rapier3d-compat/', '/assets/hdri/', '/assets/models/',
        '/assets/textures/', '/factory/render/threejs/kit/'].find(prefix => cleanUrl.startsWith(prefix));
      const base = shared ? path.join(WORKSPACE_ROOT, shared) : ROOT;
      const relative = shared ? cleanUrl.slice(shared.length) : cleanUrl.slice(1);
      const filePath = path.resolve(base, relative || 'index.html');
      if (!filePath.startsWith(base + (base.endsWith(path.sep) ? '' : path.sep)) ||
          relative.split(/[\\/]/).some(part => part.startsWith('.'))) {
        res.writeHead(403).end();
        return;
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        console.error('404:', cleanUrl);
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function main() {
  const { server, port } = await startServer();
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
    args: [
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
    ],
  });

  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  const errors = [];
  page.on('pageerror', (err) => {
    console.error('PAGEERROR:', err.message);
    errors.push(`PAGEERROR: ${err.message}`);
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.error('CONSOLE_ERR:', msg.text());
      errors.push(`CONSOLE_ERR: ${msg.text()}`);
    }
  });

  const spec = path.join(ROOT, 'episode.json');
  const { story } = fs.existsSync(spec) ? JSON.parse(fs.readFileSync(spec, 'utf8').replace(/^\uFEFF/, '')) : {};
  if (story?.steps) {
    await page.addInitScript(steps => { window.studioSteps = steps; }, story.steps);
  }
  await page.goto(`http://127.0.0.1:${port}/index.html?export=1&t=${START}`, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.renderAtTime === 'function', null, { timeout: 45000 });

  await page.evaluate(() => document.fonts.ready.then(() => true));
  if (story?.captions) {
      await page.evaluate(async ({ captions, rtl, captionStyle, captionTheme }) => {
        const { mountCaptions } = await import('/factory/render/threejs/kit/captions.js');
        const update = mountCaptions(captions, rtl, captionStyle, captionTheme);
        const render = window.renderAtTime;
        window.renderAtTime = async time => {
          await render.call(window, time);
          update(time);
        };
      }, story);
  }
  const fps = FPS;
  if (!(Number.isInteger(fps) && fps > 0 && fps <= 120)) throw new Error('Invalid fps');
  const clipDuration = END - START;
  const totalFrames = Math.ceil(clipDuration * fps - 1e-8);

  // Keyframe timestamps to save for visual inspection
  const verifyTimestamps = new Set([0, totalFrames - 1]);
  for (let f = fps; f < totalFrames; f += 3 * fps) verifyTimestamps.add(f);
  const clipSamples = new Set([0, Math.floor(totalFrames / 2), Math.max(0, totalFrames - 1)]);

  const audioInputArgs = START > 0 ? ['-ss', String(START), '-i', AUDIO_PATH] : ['-i', AUDIO_PATH];
  const ffmpegArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-framerate', String(fps),
    '-i', '-',
    ...audioInputArgs,
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-preset', 'medium',
    '-crf', '16',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-t', String(totalFrames / fps),
    OUT_MP4,
  ];

  const ff = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'inherit', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr = (ffErr + d.toString()).slice(-4096); });

  console.log(`Rendering ${totalFrames} frames at ${fps}fps (${WIDTH}x${HEIGHT}) [${START.toFixed(2)}s -> ${END.toFixed(2)}s]...`);

  const session = await page.context().newCDPSession(page);
  const started = performance.now();
  for (let f = 0; f < totalFrames; f++) {
    const t = START + f / fps;
    const visible = await page.evaluate(async time => {
      await window.renderAtTime(time);
      return window.studioVisible;
    }, t);
    if (story?.steps) {
      if (!Array.isArray(visible)) throw new Error('Connect the scene to createAssembly');
      for (const {part, times} of story.steps) {
        if ((t <= times[0] && visible.includes(part)) || (t >= times[2] && !visible.includes(part))) {
          throw new Error('Unexpected assembly state for ' + part + ' at ' + t);
        }
      }
    }
    const { data } = await session.send('Page.captureScreenshot', {
      format: 'png', optimizeForSpeed: true,
    });
    const buf = Buffer.from(data, 'base64');

    if (IS_CLIP) {
      if (clipSamples.has(f)) {
        fs.writeFileSync(path.join(VERIFY_DIR, `clip_frame_${Math.round(t * fps)}.png`), buf);
      }
    } else if (verifyTimestamps.has(f)) {
      fs.writeFileSync(path.join(VERIFY_DIR, `frame_${String(f).padStart(4, '0')}.png`), buf);
    }

    const ok = ff.stdin.write(buf);
    if (!ok) {
      await new Promise((r) => ff.stdin.once('drain', r));
    }
    const done = f + 1;
    if (done === 1 || done % 48 === 0 || done === totalFrames) {
      const seconds = (performance.now() - started) / 1000;
      const eta = done < 24 ? '' : ' | ~' + Math.ceil(seconds * (totalFrames - done) / done) + 's left';
      console.error('Progress: ' + done + '/' + totalFrames + ' (' + Math.round(100 * done / totalFrames) + '%)' + eta);
    }
  }

  ff.stdin.end();
  await new Promise((resolve, reject) => {
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}:\n${ffErr.slice(-800)}`));
    });
  });

  await browser.close();
  server.close();

  console.log(`\nExported MP4: ${OUT_MP4}`);
  console.log(`Console/Page errors: ${errors.length}`);
  if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
