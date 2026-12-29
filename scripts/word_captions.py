#!/usr/bin/env python3
"""
Generate 1-2 word ALL-CAPS pop/karaoke captions with optional yellow power-word
emphasis (`*WORD*`) from voice.mp3 (WhisperX word timestamps) or voice.vtt fallback.

Usage:
  python scripts/word_captions.py --audio episodes/foo/audio/voice.mp3 --out episodes/foo/audio/word_captions.json
  python scripts/word_captions.py --vtt episodes/foo/audio/voice.vtt --out episodes/foo/audio/word_captions.json
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

WHISPERX_PY = Path(r"C:\Users\ettao\.cache\watch\whisperx-venv\Scripts\python.exe")

POWER_WORDS = {
    "ABER", "DOCH", "STOPP", "SOFORT", "EXAKT", "KRAFT", "OHNE", "NIEMALS",
    "PROBLEM", "LÖSUNG", "EXPLODIERT", "BRICHT", "ABWÜRGEN", "KLACK", "FERTIG",
    "BUT", "NOW", "NEVER", "EXPLODE", "CRUSHES", "FLUSH", "STALLS", "MAIS", "SAUF",
}


def highlight_chunk(words: list[str]) -> str:
    out = []
    for w in words:
        clean = re.sub(r"[^\wÄÖÜäöüßÀ-ÿ-]", "", w).upper()
        if clean in POWER_WORDS or any(ch.isdigit() for ch in clean):
            out.append(f"*{w.upper()}*")
        else:
            out.append(w.upper())
    return " ".join(out)


def parse_ts(ts: str) -> float:
    ts = ts.replace(",", ".").strip()
    parts = [float(p) for p in ts.split(":")]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    return parts[0]


def from_vtt(vtt_path: Path, max_words: int = 2) -> list[list]:
    lines = vtt_path.read_text(encoding="utf-8-sig").splitlines()
    cues = []
    cur_t = None
    cur_txt = []
    for line in lines:
        if "-->" in line:
            if cur_t and cur_txt:
                cues.append((cur_t[0], cur_t[1], " ".join(cur_txt)))
            a, b = line.split("-->")
            cur_t = (parse_ts(a), parse_ts(b.split()[0]))
            cur_txt = []
        elif line.strip() and not line.strip().isdigit() and not line.startswith("WEBVTT"):
            cur_txt.append(line.strip())
    if cur_t and cur_txt:
        cues.append((cur_t[0], cur_t[1], " ".join(cur_txt)))

    out = []
    prev_end = 0.0
    for start, end, text in cues:
        start = max(start, prev_end)
        words = text.split()
        if not words or end <= start:
            continue
        chunks = [words[i:i + max_words] for i in range(0, len(words), max_words)]
        total_chars = sum(max(1, len("".join(c))) for c in chunks)
        t = start
        for idx, ch in enumerate(chunks):
            frac = max(1, len("".join(ch))) / total_chars
            nxt = end if idx == len(chunks) - 1 else round(t + (end - start) * frac, 3)
            if nxt > t:
                out.append([round(t, 3), round(nxt, 3), highlight_chunk(ch)])
                t = nxt
        prev_end = end
    return out


def from_whisperx(audio_path: Path, lang: str, max_words: int = 2) -> list[list]:
    if not WHISPERX_PY.is_file():
        raise FileNotFoundError("WhisperX venv not found; pass --vtt instead")
    code = (
        "import json, sys, whisperx; "
        "model = whisperx.load_model('small', 'cpu', compute_type='int8'); "
        f"audio = whisperx.load_audio({json.dumps(str(audio_path))}); "
        f"res = model.transcribe(audio, batch_size=8, language={json.dumps(lang if lang != 'auto' else None)}); "
        "al_model, meta = whisperx.load_align_model(language_code=res['language'], device='cpu'); "
        "aligned = whisperx.align(res['segments'], al_model, meta, audio, 'cpu', return_char_alignments=False); "
        "words = [w for seg in aligned['segments'] for w in seg.get('words', []) if 'start' in w and 'end' in w]; "
        "print(json.dumps(words))"
    )
    proc = subprocess.run([str(WHISPERX_PY), "-c", code], capture_output=True, text=True, check=True)
    words = json.loads(proc.stdout.strip().splitlines()[-1])
    out = []
    for i in range(0, len(words), max_words):
        grp = words[i:i + max_words]
        s = round(float(grp[0]["start"]), 3)
        e = round(float(grp[-1]["end"]), 3)
        if out and s < out[-1][1]:
            s = out[-1][1]
        if e > s:
            out.append([s, e, highlight_chunk([w["word"].strip() for w in grp])])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", type=Path)
    ap.add_argument("--vtt", type=Path)
    ap.add_argument("--lang", default="auto")
    ap.add_argument("--max-words", type=int, default=2)
    ap.add_argument("--out", type=Path, required=True)
    args = ap.parse_args()

    if args.audio and args.audio.is_file():
        try:
            cues = from_whisperx(args.audio, args.lang, args.max_words)
        except Exception as exc:
            if args.vtt and args.vtt.is_file():
                print(f"WhisperX fallback to VTT ({exc})", file=sys.stderr)
                cues = from_vtt(args.vtt, args.max_words)
            else:
                raise
    elif args.vtt and args.vtt.is_file():
        cues = from_vtt(args.vtt, args.max_words)
    else:
        raise SystemExit("Provide --audio or --vtt")

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(cues, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {len(cues)} word-pop captions to {args.out}")


if __name__ == "__main__":
    main()
