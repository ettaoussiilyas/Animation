#!/bin/bash
# usage: bash tools/pipeline.sh in/voice.wav "title"   — after frames/ are rendered and work/cues.json is written
set -e
cd "$(dirname "$0")/.."
python3 tools/audio.py "$1" work/cues.json
python3 tools/mix.py "$1" work/music.wav work/sfx.wav
bash tools/finish.sh "$2"
