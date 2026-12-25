#!/usr/bin/env bash
# frames/ + suara -> out/toba-supervulkan.mp4 + QA
set -euo pipefail; O=out/toba-supervulkan.mp4; mkdir -p out
n=$(ls frames/f*.jpg | wc -l); [ "$n" -eq 1710 ] || { echo "Frame belum lengkap: $n dari 1710"; exit 1; }
python3 audio.py; python3 mix.py voiceover.wav music.wav sfx.wav --dur 57 --out mix_raw.wav
ffmpeg -v error -y -i mix_raw.wav -af "volume=$(ffmpeg -i mix_raw.wav -af ebur128 -f null - 2>&1 | awk '/^ +I:/{v=$2} END{printf "%.2f", -14-v}')dB,alimiter=limit=0.84:level=false" -ar 48000 -ac 2 mix.wav
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix.wav -map 0:v -map 1:a -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset slow -crf 17 -c:a aac -b:a 192k -t 57 -movflags +faststart "$O"
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$O"
echo "QA (kosong = tidak ada layar beku/hitam):"; ffmpeg -i "$O" -vf "freezedetect=n=0.0003:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -v error -y -i "$O" -vf "fps=1,scale=180:-1,tile=10x6" -frames:v 1 out/qa_lembar.jpg; echo "$O"
