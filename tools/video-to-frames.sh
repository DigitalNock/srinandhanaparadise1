#!/usr/bin/env bash
# Turn a construction time-lapse video into the image sequence the site scrubs.
# Usage: tools/video-to-frames.sh my-timelapse.mp4 [frames=96] [width=1600]
# Needs ffmpeg. Replaces public/timelapse/frame_*.webp and updates manifest.json.
set -euo pipefail
IN="$1"; FRAMES="${2:-96}"; WIDTH="${3:-1600}"
OUT="$(dirname "$0")/../public/timelapse"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
FPS=$(python3 -c "print(round($FRAMES/$DUR, 4))")
rm -f "$OUT"/frame_*.webp
ffmpeg -loglevel error -i "$IN" -vf "fps=$FPS,scale=$WIDTH:-2" -frames:v "$FRAMES" -c:v libwebp -quality 62 "$OUT/frame_%03d.webp"
COUNT=$(ls "$OUT"/frame_*.webp | wc -l | tr -d ' ')
H=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$OUT/frame_001.webp")
printf '{ "count": %s, "pattern": "frame_{n}.webp", "pad": 3, "width": %s, "height": %s }\n' "$COUNT" "$WIDTH" "$H" > "$OUT/manifest.json"
echo "Wrote $COUNT frames to $OUT"
