#!/usr/bin/env node
/**
 * ElevenLabs Voiceover Generator for Animation (German & Moroccan Darija)
 * Zero dependencies — uses Node.js built-in fetch & fs.
 *
 * Usage:
 *   node scripts/generate_voice.mjs --list-voices
 *   node scripts/generate_voice.mjs --text "Hallo zusammen..." --lang de --out audio/scene1.mp3
 *   node scripts/generate_voice.mjs --text "السلام عليكم، اليوم غادي نشوفو..." --lang darija --out audio/scene1.mp3 --timestamps
 */

import fs from 'node:fs';
import path from 'node:path';

function loadDotEnv(envPath = path.resolve(process.cwd(), '.env')) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function parseArgs(argv) {
  const args = {
    lang: 'darija',
    model: 'eleven_multilingual_v2',
    stability: 0.45,
    similarity: 0.78,
    style: 0.25,
    timestamps: false,
    listVoices: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--list-voices') args.listVoices = true;
    else if (a === '--timestamps') args.timestamps = true;
    else if (a === '--text') args.text = argv[++i];
    else if (a === '--file') args.file = argv[++i];
    else if (a === '--voice') args.voice = argv[++i];
    else if (a === '--lang') args.lang = argv[++i];
    else if (a === '--model') args.model = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (a === '--stability') args.stability = Number(argv[++i]);
    else if (a === '--similarity') args.similarity = Number(argv[++i]);
    else if (a === '--style') args.style = Number(argv[++i]);
  }
  return args;
}

async function listVoices(apiKey) {
  const res = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': apiKey },
  });
  if (!res.ok) {
    throw new Error(`ElevenLabs /voices failed (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  console.log('\nAvailable Voices:');
  for (const v of data.voices || []) {
    const labels = Object.entries(v.labels || {})
      .map(([k, val]) => `${k}=${val}`)
      .join(', ');
    console.log(`- ${v.name} | id: ${v.voice_id}${labels ? ` | (${labels})` : ''}`);
  }
}

async function generateVoice(apiKey, opts) {
  let text = opts.text || '';
  if (!text && opts.file) {
    text = fs.readFileSync(path.resolve(opts.file), 'utf8').trim();
  }
  if (!text) {
    throw new Error('Provide --text "..." or --file path/to/script.txt');
  }

  const voiceId = opts.voice || process.env.ELEVENLABS_VOICE_ID;
  if (!voiceId) {
    throw new Error('Missing voice ID. Pass --voice <id> or set ELEVENLABS_VOICE_ID in .env (run --list-voices first).');
  }

  const outPath = path.resolve(opts.out || `audio/voice_${opts.lang}_${Date.now()}.mp3`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const endpoint = opts.timestamps
    ? `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps`
    : `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

  const body = {
    text,
    model_id: opts.model,
    voice_settings: {
      stability: opts.stability,
      similarity_boost: opts.similarity,
      style: opts.style,
      use_speaker_boost: true,
    },
  };

  // Optional language_code hint for German ('de') or Arabic ('ar')
  if (opts.lang === 'de') body.language_code = 'de';
  else if (opts.lang === 'ar' || opts.lang === 'darija') body.language_code = 'ar';

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: opts.timestamps ? 'application/json' : 'audio/mpeg',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`ElevenLabs TTS failed (${res.status}): ${await res.text()}`);
  }

  if (opts.timestamps) {
    const json = await res.json();
    const audioBuffer = Buffer.from(json.audio_base64, 'base64');
    fs.writeFileSync(outPath, audioBuffer);
    const metaPath = outPath.replace(/\.mp3$/i, '.timestamps.json');
    fs.writeFileSync(metaPath, JSON.stringify({
      text,
      lang: opts.lang,
      alignment: json.alignment || json.normalized_alignment || null,
    }, null, 2));
    console.log(`Saved audio: ${outPath}`);
    console.log(`Saved timestamps (for animation/subtitles sync): ${metaPath}`);
  } else {
    const arrayBuffer = await res.arrayBuffer();
    fs.writeFileSync(outPath, Buffer.from(arrayBuffer));
    console.log(`Saved audio: ${outPath}`);
  }
}

async function main() {
  loadDotEnv();
  const args = parseArgs(process.argv);
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey || apiKey === 'your_elevenlabs_api_key_here') {
    console.error('Error: Set ELEVENLABS_API_KEY in .env (copy .env.example to .env).');
    process.exit(1);
  }

  if (args.listVoices) {
    await listVoices(apiKey);
  } else {
    await generateVoice(apiKey, args);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
