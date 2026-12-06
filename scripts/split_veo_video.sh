#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./scripts/split_veo_video.sh clip1.mp4 [clip2.mp4 ... clip7.mp4]

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DESKTOP_DIR="$ROOT_DIR/public/frames/desktop"
MOBILE_DIR="$ROOT_DIR/public/frames/mobile"
MASTER_MP4="$ROOT_DIR/scripts/.stitched_anatomy.mp4"
TMP_PNG_DIR="$ROOT_DIR/scripts/.tmp_png_frames"

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <clip1.mp4> [clip2.mp4 ...]"
  exit 1
fi

INPUT_VIDEO="$1"
if [ "$#" -gt 1 ]; then
  FILTER_COMPLEX=""
  INPUT_ARGS=()
  CONCAT_INPUTS=""
  idx=0
  for f in "$@"; do
    INPUT_ARGS+=("-i" "$f")
    if [ "$idx" -eq 0 ]; then
      FILTER_COMPLEX+="[$idx:v]fps=24,setpts=PTS-STARTPTS[v$idx];"
    else
      FILTER_COMPLEX+="[$idx:v]fps=24,trim=start_frame=1,setpts=PTS-STARTPTS[v$idx];"
    fi
    CONCAT_INPUTS+="[v$idx]"
    idx=$((idx + 1))
  done
  FILTER_COMPLEX+="${CONCAT_INPUTS}concat=n=$#:v=1:a=0,format=yuv420p[outv]"

  echo "Stitching $# clips seamlessly into master MP4..."
  ffmpeg -y "${INPUT_ARGS[@]}" \
    -filter_complex "$FILTER_COMPLEX" \
    -map "[outv]" -c:v libx264 -crf 17 -preset medium \
    "$MASTER_MP4"
  INPUT_VIDEO="$MASTER_MP4"
fi

rm -rf "$DESKTOP_DIR" "$MOBILE_DIR" "$TMP_PNG_DIR"
mkdir -p "$DESKTOP_DIR" "$MOBILE_DIR" "$TMP_PNG_DIR"

echo "Extracting 24fps intermediate frames via ffmpeg..."
ffmpeg -y -i "$INPUT_VIDEO" \
  -vf "fps=24,scale=1280:-2:flags=lanczos" \
  -q:v 2 "$TMP_PNG_DIR/frame_%04d.jpg"

echo "Converting frames to Desktop (1280w) and Mobile (640w) WebP via Pillow..."
python3 - "$TMP_PNG_DIR" "$DESKTOP_DIR" "$MOBILE_DIR" <<'PY'
import os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

src_dir, desk_dir, mob_dir = sys.argv[1], sys.argv[2], sys.argv[3]
files = sorted(f for f in os.listdir(src_dir) if f.endswith(".jpg"))

def convert_one(fname):
    stem = os.path.splitext(fname)[0]
    im = Image.open(os.path.join(src_dir, fname)).convert("RGB")
    im.save(os.path.join(desk_dir, f"{stem}.webp"), format="WEBP", quality=78, method=4)
    mob = im.resize((640, int(im.height * 640 / im.width)), Image.Resampling.BILINEAR)
    mob.save(os.path.join(mob_dir, f"{stem}.webp"), format="WEBP", quality=72, method=4)

with ThreadPoolExecutor(max_workers=8) as ex:
    list(ex.map(convert_one, files))

print(f"Converted {len(files)} frames to WebP.")
PY

rm -rf "$TMP_PNG_DIR"
COUNT=$(ls -1 "$DESKTOP_DIR"/*.webp 2>/dev/null | wc -l | tr -d ' ')
echo "{\"totalFrames\": $COUNT, \"fps\": 24}" > "$ROOT_DIR/public/frames/meta.json"
echo "Done! Extracted $COUNT frames into desktop and mobile WebP sequences."
