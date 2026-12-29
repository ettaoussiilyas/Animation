#!/bin/bash
# usage: bash tools/finish.sh "title"   (needs frames/ + work/mix.wav) -> out/final.mp4 + QA
set -e
cd "$(dirname "$0")/.."; mkdir -p out
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 work/mix.wav)
L=$(ffmpeg -hide_banner -i work/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A1 "Integrated loudness" | grep "I:" | awk '{print $2}')
G=$(python3 -c "print(round(-14-($L),2))")
echo "loudness $L LUFS -> gain $G dB, duration $DUR"
ffmpeg -hide_banner -y -framerate 30 -i frames/f%04d.jpg -i work/mix.wav -af "volume=${G}dB,alimiter=limit=0.72:level=disabled" \
 -c:v libx264 -crf 17 -preset veryfast -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -t $DUR -movflags +faststart -metadata title="$1" out/final.mp4 2>&1 | tail -2
ffmpeg -hide_banner -i out/final.mp4 -vf freezedetect=n=-60dB:d=0.4 -an -f null - 2>&1 | grep -E "freeze_(start|duration)" || echo "no freeze"
ffmpeg -hide_banner -i out/final.mp4 -vf blackdetect=d=0.1 -an -f null - 2>&1 | grep black_start || echo "no black"
ffmpeg -hide_banner -i out/final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
N=$(ls frames/f*.jpg | wc -l)
mkdir -p qa && rm -f qa/*.jpg && for i in $(python3 -c "n=$N;print(' '.join(str(int(i*(n-1)/13)) for i in range(14)))"); do cp frames/f$(printf %04d $i).jpg qa/; done
python3 sheet.py qa out/qa_sheet.jpg 7
