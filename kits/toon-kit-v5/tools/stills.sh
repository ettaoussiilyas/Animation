#!/bin/bash
# usage: bash tools/stills.sh "0,40,150,..." [columns]   -> out/sheet.jpg (look at it before the long render)
set -e
cd "$(dirname "$0")/.."; rm -rf stills; mkdir -p stills out
node render.cjs stills "$1" | tail -1
python3 sheet.py stills out/sheet.jpg ${2:-6}
