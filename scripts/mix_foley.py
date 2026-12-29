#!/usr/bin/env python3
"""
Reusable Studio Foley + Music Mixer
Combines voiceover, toon-kit-v5 music bed, real assets/sfx/*.wav files,
and procedural toon-kit-v5 SFX from a declarative foley_cues.json file.

Example foley_cues.json:
{
  "music": { "style": "doc", "bpm": 96, "energy": 0.8 },
  "sfx": [
    { "t": 1.2, "file": "assets/sfx/heavy_thud.wav", "gain": 0.7 },
    { "t": 3.5, "synth": "boom", "gain": 0.6 },
    { "t": 6.8, "file": "assets/sfx/water_flow.wav", "gain": 0.65, "dur": 2.4 }
  ]
}
"""
import argparse
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 24000
REPO = Path(__file__).resolve().parents[1]
TOOLS = REPO / "kits" / "toon-kit-v5" / "tools"


def read_wav_f64(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768.0
        if w.getnchannels() > 1:
            x = x.reshape(-1, w.getnchannels()).mean(1)
    return x


def write_wav_i16(path: Path, x: np.ndarray):
    x = np.clip(x, -1.0, 1.0)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767.0).astype("<i2").tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", type=Path, required=True)
    ap.add_argument("--cues", type=Path, required=True)
    ap.add_argument("--duration", type=float, required=True)
    ap.add_argument("--out", type=Path, required=True)
    args = ap.parse_args()

    spec = json.loads(args.cues.read_text(encoding="utf-8-sig"))
    dur = float(args.duration)
    n_total = int(round(dur * SR))

    with tempfile.TemporaryDirectory() as tmp:
        td = Path(tmp)
        raw_voice = td / "v_raw.wav"
        voice_wav = td / "voice.wav"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(args.voice), "-ar", str(SR), "-ac", "1", str(raw_voice)],
            check=True,
        )
        v_raw = read_wav_f64(raw_voice)
        v = np.zeros(n_total, dtype=np.float64)
        v[:min(len(v_raw), n_total)] = v_raw[:min(len(v_raw), n_total)]
        write_wav_i16(voice_wav, v)

        # Build cues.json for audio.py (music + any synth SFX cues in frames at 30fps)
        synth_map = {}
        file_cues = []
        for item in spec.get("sfx", []):
            if "file" in item:
                file_cues.append(item)
            elif "synth" in item:
                key = item["synth"]
                frame = int(round(float(item["t"]) * 30.0))
                synth_map.setdefault(key, []).append(frame)

        music_cfg = spec.get("music", {"style": "doc", "bpm": 96, "energy": 0.78, "fade": 1.8})
        music_cfg.setdefault("stop", dur)
        cues_json = td / "cues.json"
        cues_json.write_text(json.dumps({"music": music_cfg, "sfx": synth_map}), encoding="utf-8")

        subprocess.run([sys.executable, str(TOOLS / "audio.py"), str(voice_wav), str(cues_json)], cwd=td, check=True)

        sfx_buf = read_wav_f64(td / "work" / "sfx.wav")
        if len(sfx_buf) < n_total:
            sfx_buf = np.pad(sfx_buf, (0, n_total - len(sfx_buf)))
        else:
            sfx_buf = sfx_buf[:n_total]

        # Layer real WAV samples cleanly at exact timestamps
        for idx, item in enumerate(file_cues):
            src = Path(item["file"])
            if not src.is_absolute():
                src = REPO / src
            if not src.is_file():
                raise FileNotFoundError(f"Missing SFX file: {src}")
            tmp_sfx = td / f"s_{idx}.wav"
            cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(src), "-ar", str(SR), "-ac", "1"]
            if "dur" in item:
                cmd += ["-t", str(float(item["dur"]))]
            cmd.append(str(tmp_sfx))
            subprocess.run(cmd, check=True)
            sig = read_wav_f64(tmp_sfx)
            pk = np.max(np.abs(sig)) + 1e-9
            sig = (sig / pk) * float(item.get("gain", 0.75))
            start_i = int(round(float(item["t"]) * SR))
            if 0 <= start_i < n_total:
                m = min(len(sig), n_total - start_i)
                sfx_buf[start_i:start_i + m] += sig[:m]

        max_sfx = np.max(np.abs(sfx_buf))
        if max_sfx > 0.88:
            sfx_buf *= 0.88 / max_sfx
        write_wav_i16(td / "work" / "sfx.wav", sfx_buf)

        subprocess.run(
            [sys.executable, str(TOOLS / "mix.py"), str(voice_wav), "work/music.wav", "work/sfx.wav"],
            cwd=td,
            check=True,
        )
        args.out.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y",
                "-i", str(td / "work" / "mix.wav"),
                "-c:a", "libmp3lame", "-b:a", "192k", "-t", f"{dur:.6f}",
                str(args.out),
            ],
            check=True,
        )
        print(f"Foley mix written to {args.out}")


if __name__ == "__main__":
    main()
