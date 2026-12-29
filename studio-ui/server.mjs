import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INDEX = 'TOPIC_INDEX.json';
const FILES = ['video.mp4', 'thumbnail.png', 'post_info.txt'];
const DAY = 86_400_000;
const run = promisify(execFile);
const relative = (root, p) => path.relative(root, p).split(path.sep).join('/');
const normalize = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function slugify(s) { return normalize(s).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'sujet'; }

function dirs(dir, warnings, expectedDirectory = null) {
  try {
    const info=fs.lstatSync(dir);
    if(!info.isDirectory()||info.isSymbolicLink()) throw new Error('Not a regular directory');
    const entries=fs.readdirSync(dir, {withFileTypes:true});
    for(const e of entries.filter(e=>e.isSymbolicLink()||(expectedDirectory?.test(e.name)&&!e.isDirectory()))) warnings.push(`${path.join(dir,e.name)}: linked or non-directory entry not followed`);
    return entries.filter(e => e.isDirectory() && !e.isSymbolicLink()).map(e => e.name);
  }
  catch (e) { if (e.code !== 'ENOENT') warnings.push(`${dir}: ${e.code ?? 'lecture impossible'}`); return []; }
}
function probe(p) {
  try { const s = fs.lstatSync(p); return s.isFile() && !s.isSymbolicLink() ? { state: 'present', bytes: s.size, mtime: s.mtimeMs } : { state: 'not-file' }; }
  catch (e) { return { state: e.code === 'ENOENT' ? 'missing' : 'unverified', error: e.code }; }
}
function probeExport(p) {
  const info = probe(p);
  if (info.state !== 'present') return info;
  try {
    const fd = fs.openSync(p, 'r');
    try { if (info.bytes > 0 && fs.readSync(fd, Buffer.alloc(1), 0, 1, 0) !== 1) return { state: 'unverified', error: 'short-read' }; }
    finally { fs.closeSync(fd); }
    return info;
  } catch (e) { return { state: 'unverified', error: e.code ?? 'read-error' }; }
}
function jsonFile(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { if (e.code === 'ENOENT') return fallback; throw e; }
}

export function scanExports(root = ROOT, now = Date.now()) {
  const warnings = [], rows = [], folder = path.join(root, 'export');
  for (const sprint of dirs(folder, warnings, /^sprint_\d+$/).filter(s => /^sprint_\d+$/.test(s)).sort()) {
    for (const name of dirs(path.join(folder, sprint), warnings, /^\d{2}_[a-z0-9_-]+$/).sort()) {
      const match = /^(\d{2})_([a-z0-9_-]+)$/.exec(name);
      if (!match) continue;
      const dir = path.join(folder, sprint, name);
      const files = Object.fromEntries(FILES.map(n => [n, probeExport(path.join(dir, n))]));
      const values = Object.values(files);
      const all = values.every(f => f.state === 'present' && f.bytes > 0);
      const unknown = values.some(f => f.state === 'unverified');
      const bytes = all ? values.reduce((n, f) => n + f.bytes, 0) : null;
      const latest = all ? Math.max(...values.map(f => f.mtime)) : null;
      const ageDays = latest === null ? null : Math.max(0, Math.floor((now - latest) / DAY));
      rows.push({ slug: match[2], sprint, slot: match[1], path: relative(root, dir), files, bytes, ageDays, lastWrite: latest === null ? null : new Date(latest).toISOString(), state: all ? 'files-present' : unknown ? 'unverified' : 'incomplete', reviewCandidate: all && ageDays >= 10 });
    }
  }
  return { rows, warnings, thresholdDays: 10, knownBytes: rows.reduce((n, r) => n + (r.bytes ?? 0), 0), unknownCount: rows.filter(r => r.bytes === null).length, blocked: warnings.length > 0 || rows.some(r => r.state !== 'files-present') };
}

// Requests are separate evidence, not episodes or proof that an agent ran.
export function scanRequests(root = ROOT) {
  const warnings = [], requests = [], dir = path.join(root, 'input', 'requests');
  try {
    for (const part of [path.join(root, 'input'), dir]) {
      if (fs.existsSync(part) && fs.lstatSync(part).isSymbolicLink()) throw new Error('Linked request folder');
    }
    for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!file.name.endsWith('.md')) continue;
      try {
        if (!file.isFile() || file.isSymbolicLink()) throw new Error('Not a regular request file');
        const p = path.join(dir, file.name);
        if (fs.statSync(p).size > 65536) throw new Error('Request too large');
        const line = fs.readFileSync(p, 'utf8').split(/\r?\n/).find(l => l.startsWith('SUJET: '));
        if (!line) throw new Error('Missing SUJET');
        const m = /^SUJET: (.+?)(?: \| MODE: (PLAN|AUDIT|PRODUCTION))?$/.exec(line);
        if (!m) throw new Error('Invalid SUJET');
        const {subject, mode} = parseSubject({subject:m[1],mode:m[2] ?? 'PRODUCTION'});
        requests.push({file:relative(root,p),subject,mode});
      } catch(e) { warnings.push(`Request ${file.name}: ${e.message}`); }
    }
  } catch(e) { if(e.code !== 'ENOENT') warnings.push(`Requests: ${e.message}`); }
  return {requests:requests.sort((a,b)=>a.file.localeCompare(b.file)), warnings};
}

export function scanTopics(root = ROOT) {
  const warnings = [];
  let previous = {};
  try {
    previous = jsonFile(path.join(root, INDEX), {});
    if (!previous || typeof previous !== 'object' || Array.isArray(previous) ||
        (previous.entries !== undefined && !Array.isArray(previous.entries)) ||
        (previous.observations !== undefined && (!previous.observations || typeof previous.observations !== 'object' || Array.isArray(previous.observations))) ||
        Object.values(previous.observations ?? {}).some(o => !o || !Array.isArray(o.aliases ?? []) || (o.aliases ?? []).some(a => typeof a !== 'string'))) throw new Error('Invalid index structure');
  }
  catch { previous = {}; warnings.push('Index illisible : préserver le fichier et corriger avant tout rafraîchissement.'); }
  const observations = previous.observations ?? {};
  const oldEntries = new Map((Array.isArray(previous.entries) ? previous.entries : []).filter(e => e && /^[a-z0-9_-]+$/.test(e.slug)).map(e => [e.slug, e]));
  const exports = scanExports(root);
  const names = dirs(path.join(root, 'episodes'), warnings).filter(n => /^[a-z0-9_-]+$/.test(n));
  const all = new Set([...names, ...exports.rows.map(r => r.slug), ...Object.keys(observations), ...oldEntries.keys()]);
  const entries = [...all].sort().map(slug => {
    const present = names.includes(slug);
    const dir = path.join(root, 'episodes', slug);
    let spec = null;
    if (present) try { spec = jsonFile(path.join(dir, 'episode.json'), null); } catch { warnings.push(`episode.json illisible : ${slug}`); }
    const inputs = present ? ['episode.json', 'index.html', 'VISUAL_SPEC.md', 'audio/final_mix.mp3'].map(n => ({ file: n, ...probe(path.join(dir, n)) })) : [];
    const sourceState = !present ? 'no-folder' : !spec ? 'folder-only' : inputs.every(f => f.state === 'present' && f.bytes > 0) ? 'inputs-present' : 'plan-present';
    const old = oldEntries.get(slug);
    return { slug, title: spec?.story?.object ?? old?.title ?? slug, question: spec?.story?.question ?? old?.question ?? null, duration: Number.isFinite(spec?.duration) ? spec.duration : old?.duration ?? null, source: present ? `episodes/${slug}` : null, sourceState, exports: exports.rows.filter(r => r.slug === slug).map(({path,state,ageDays,bytes}) => ({path,state,ageDays,bytes})), publication: observations[slug]?.publication ?? null, aliases: observations[slug]?.aliases ?? [] };
  });
  const pending = scanRequests(root);
  return { version: 1, snapshotAt: previous.snapshotAt ?? null, scannedAt: new Date().toISOString(), entries, observations, warnings: [...warnings, ...pending.warnings, ...exports.warnings], historyBlocked: warnings.length > 0 || pending.warnings.length > 0, requests: pending.requests, exportAccessUnknown: exports.unknownCount, exportBlocked: exports.blocked };
}

function refreshIndex(root = ROOT) {
  const target = path.join(root, INDEX);
  // Never overwrite an unreadable index or silently lose publication evidence.
  jsonFile(target, {});
  const current = scanTopics(root);
  if (current.warnings.some(w => w.includes('Index illisible'))) throw new Error('Index illisible.');
  // Requests are live files; do not duplicate their contents in the portable index.
  const {requests, historyBlocked, exportBlocked, ...snapshot} = current;
  if (historyBlocked) throw new Error('History or request metadata not readable; keep the previous index.');
  const data = { ...snapshot, snapshotAt: current.scannedAt };
  const tmp = path.join(root, `.${INDEX}.${randomUUID()}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
  fs.renameSync(tmp, target);
  return data;
}

export function matchSubject(subject, entries, requests = []) {
  const query = normalize(subject);
  const topics = entries.flatMap(e => {
    const keys = [e.slug, e.title, ...e.aliases].map(normalize).filter(Boolean);
    const exact = keys.includes(query) || normalize(e.question) === query;
    const related = keys.some(k => k.length >= 4 && (` ${query} `.includes(` ${k} `) || (query.length >= 5 && k.startsWith(query))));
    return exact || related ? [{ slug: e.slug, title: e.title, kind: exact ? 'exact' : 'possible', origin: 'episode' }] : [];
  });
  return topics.concat(requests.flatMap(r => normalize(r.subject) === query ? [{slug:null,title:r.subject,kind:'exact',origin:'request',file:r.file}] : []));
}
function parseSubject(body) {
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  if (!subject || subject.length > 300 || /[\x00-\x1f\x7f]/.test(subject)) throw Object.assign(new Error('Saisir un sujet sur une ligne (1–300 caractères).'), { status: 400 });
  const mode = body.mode ?? 'PRODUCTION';
  if (/\|\s*MODE\s*:/i.test(subject)) throw Object.assign(new Error('Choose the mode separately; do not include | MODE: in the subject.'), {status:400});
  if (!['PRODUCTION', 'PLAN', 'AUDIT'].includes(mode)) throw Object.assign(new Error('Mode invalide.'), { status: 400 });
  return {subject, mode};
}
async function studio(args) {
  const { stdout } = await run('python', ['-B', '-m', 'factory.orchestrator.factory', ...args], { cwd: ROOT, encoding: 'utf8', timeout: 15000, windowsHide: true, maxBuffer: 1024 * 1024 });
  return stdout.trim();
}
function requestInfo(subject, mode, id) {
  const file = `input/requests/${id}.md`;
  const prompt = `SUJET: ${subject}${mode === 'PRODUCTION' ? '' : ` | MODE: ${mode}`}`;
  return { file, prompt, instruction: `REPRENDRE DEMANDE: ${file}`, command: `antigravity-ide.cmd chat --mode agent --add-file "${file}" "REPRENDRE DEMANDE: ${file}"` };
}
function response(res, status, obj, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'" });
  res.end(type.startsWith('application/json') ? JSON.stringify(obj) : obj);
}
async function readBody(req) {
  if (!String(req.headers['content-type']).startsWith('application/json')) throw Object.assign(new Error('JSON requis.'), {status: 415});
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 8192) throw Object.assign(new Error('Requête trop grande.'), {status: 413}); }
  try { return JSON.parse(raw); } catch { throw Object.assign(new Error('JSON invalide.'), {status: 400}); }
}

export function start(port = Number(process.env.STUDIO_UI_PORT || 4178)) {
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Port invalide.');
  const allowedOrigin = `http://127.0.0.1:${port}`;
  const server = http.createServer(async (req, res) => {
    try {
      if (req.headers.host !== `127.0.0.1:${port}` || (req.headers.origin && req.headers.origin !== allowedOrigin)) return response(res, 403, { error: 'Accès local uniquement (127.0.0.1).' });
      const url = new URL(req.url, allowedOrigin);
      if (req.method === 'GET' && url.pathname === '/') return response(res, 200, fs.readFileSync(path.join(ROOT, 'studio-ui', 'index.html'), 'utf8'), 'text/html; charset=utf-8');
      if (req.method === 'GET' && url.pathname === '/api/topics') return response(res, 200, scanTopics());
      if (req.method === 'GET' && url.pathname === '/api/exports') return response(res, 200, scanExports());
      if (req.method === 'POST' && url.pathname === '/api/preflight') {
        const {subject, mode} = parseSubject(await readBody(req));
        const data = scanTopics(), matches = matchSubject(subject, data.entries, data.requests);
        const cli = await studio(['topics']);
        return response(res, 200, {subject, mode, matches, suggestedSlug: slugify(subject), cli, count: data.entries.length, requestCount:data.requests.length, historyBlocked:data.historyBlocked, exportBlocked:data.exportBlocked, warnings:data.warnings, notes: 'Contrôle texte + sujets locaux uniquement. Antigravity doit vérifier les synonymes/faits. Aucun appel modèle ni production.'});
      }
      if (req.method === 'POST' && url.pathname === '/api/requests') {
        const body = await readBody(req), {subject, mode} = parseSubject(body);
        const data = scanTopics(), matches = matchSubject(subject, data.entries, data.requests);
        if (data.historyBlocked) return response(res, 409, {error:'Historique non vérifiable : corriger avant toute demande.',warnings:data.warnings});
        if (mode === 'PRODUCTION' && data.exportBlocked) return response(res, 409, {error:'Exports non vérifiables : production bloquée. Choisir PLAN ou AUDIT.'});
        if (matches.length && body.allowVariant !== true) return response(res, 409, {error: 'Sujet déjà présent ou proche. Confirmer une variante explicitement.', matches});
        if (mode === 'AUDIT' && body.dryRun !== true) return response(res, 400, {error: 'MODE AUDIT : lecture seule, aucune demande écrite.'});
        if (body.dryRun !== true && body.confirmLocalSave !== true) return response(res, 400, {error: 'Confirmer l’écriture locale (aucun appel modèle).'});
        const id = `${new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)}-${slugify(subject)}-${randomUUID().slice(0, 8)}`;
        const info = requestInfo(subject, mode, id);
        if (body.dryRun === true) return response(res, 200, {...info, saved: false, dryRun: true, status: 'simulation locale seulement'});
        const dir = path.join(ROOT, 'input', 'requests');
        for (const part of [path.join(ROOT, 'input'), dir]) { if (fs.existsSync(part) && fs.lstatSync(part).isSymbolicLink()) throw new Error('Dossier de demandes non local.'); }
        fs.mkdirSync(dir, {recursive: true});
        fs.writeFileSync(path.join(ROOT, ...info.file.split('/')), `# Demande locale à reprendre par Antigravity\n\n${info.prompt}\n\nStatut : à transmettre, modèle non appelé. Lire AGENTS.md et SUJET_WORKFLOW.md. Vérifier doublons, sources et autorisations. Ne jamais publier automatiquement.\n${matches.length ? '\nVariante demandée : oui ; vérifier la distinction avec les épisodes existants.\n' : ''}`, {flag: 'wx'});
        return response(res, 201, {...info, saved: true, status: 'demande locale enregistrée / non exécutée'});
      }
      if (req.method === 'POST' && url.pathname === '/api/plan') {
        const {slug} = await readBody(req);
        if (typeof slug !== 'string' || !/^[a-z0-9_-]+$/.test(slug) || !scanTopics().entries.some(e => e.slug === slug && e.source && ['plan-present','inputs-present'].includes(e.sourceState))) return response(res, 400, {error: 'Plan existant requis.'});
        return response(res, 200, {slug, stdout: await studio(['plan', '--dir', `episodes/${slug}`]), note: 'Validation structurelle en lecture seule, pas de vérification des visuels/faits.'});
      }
      return response(res, 404, {error: 'Route non disponible.'});
    } catch(e) { return response(res, e.status ?? 500, {error: e.message || 'Contrôle local impossible.'}); }
  });
  server.listen(port, '127.0.0.1', () => console.log(`Animation Studio — ${allowedOrigin} (local uniquement, Ctrl+C pour arrêter)`));
  return server;
}

function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'animation-studio-fixture-'));
  try {
    const now = Date.now();
    for (const [name, days, files] of [['01_test_ancien', 12, FILES], ['02_test_recent', 2, FILES], ['03_test_partiel', 21, ['video.mp4']]]) {
      const dir = path.join(tmp, 'export', 'sprint_99', name); fs.mkdirSync(dir, {recursive: true});
      for (const f of files) { const p = path.join(dir, f); fs.writeFileSync(p, 'fixture'); fs.utimesSync(p, new Date(now - days*DAY), new Date(now - days*DAY)); }
    }
    const e = path.join(tmp, 'episodes', 'test_ancien'); fs.mkdirSync(e, {recursive: true});
    fs.writeFileSync(path.join(e,'episode.json'), JSON.stringify({duration:50,story:{object:'Test ancien',question:'Test ?'}}));
    const rows = scanExports(tmp, now).rows;
    assert.equal(rows.filter(r => r.reviewCandidate).length, 1); assert.equal(rows[0].ageDays,12); assert.equal(rows[0].bytes,21); assert.equal(rows[1].reviewCandidate,false); assert.equal(rows[2].bytes,null);
    const index = refreshIndex(tmp); assert.equal(index.entries.length,3); assert.equal(matchSubject('Test ancien',index.entries)[0].kind,'exact'); assert.equal(matchSubject('autre sujet',index.entries).length,0);
    const reqDir=path.join(tmp,'input','requests'); fs.mkdirSync(reqDir,{recursive:true});
    fs.writeFileSync(path.join(reqDir,'fixture.md'),'# Test\n\nSUJET: Sujet fictif en attente | MODE: PLAN\n');
    const live=scanTopics(tmp); assert.equal(live.requests.length,1); assert.equal(live.entries.length,3);
    assert.equal(matchSubject('Sujet fictif en attente',live.entries,live.requests)[0].origin,'request');
    assert.equal(live.exportBlocked,true);
    // An archived source must not silently disappear from the portable subject list.
    fs.renameSync(e, path.join(tmp, 'archived-source')); const refreshed = refreshIndex(tmp);
    assert.equal(refreshed.entries.find(x => x.slug === 'test_ancien').sourceState, 'no-folder');
    assert.equal(refreshed.entries.find(x => x.slug === 'test_ancien').title, 'Test ancien');
    assert.ok(fs.existsSync(path.join(tmp,'export','sprint_99','01_test_ancien','video.mp4')));
    console.log('PASS : 3 slots fictifs (ancien/récent/partiel), bytes/âge/aucune suppression, index, doublon exact.');
  } finally { const safe = path.resolve(tmp); const base = path.resolve(os.tmpdir()) + path.sep; if (safe.startsWith(base) && path.basename(safe).startsWith('animation-studio-fixture-')) fs.rmSync(safe,{recursive:true,force:true}); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--refresh-index')) { const index = refreshIndex(); console.log(`Index actualisé : ${index.entries.length} sujets ; ${index.exportAccessUnknown} slots non mesurables. ${index.warnings.join('; ')}`); }
  else if (process.argv.includes('--self-test')) selfTest();
  else start();
}
