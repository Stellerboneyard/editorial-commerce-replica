#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./scripts/split_veo_video.sh path/to/stitched_veo_suit.mp4
# Or pass multiple clip MP4s in order to concatenate + split automatically:
#   ./scripts/split_veo_video.sh clip1.mp4 clip2.mp4 ... clip7.mp4

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DESKTOP_DIR="$ROOT_DIR/public/frames/desktop"
MOBILE_DIR="$ROOT_DIR/public/frames/mobile"
TMP_STITCHED="$ROOT_DIR/scripts/.stitched_anatomy.mp4"

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <veo_video.mp4> [clip2.mp4 ...]"
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Error: ffmpeg is required. Install via: brew install ffmpeg"
  exit 1
fi

INPUT_VIDEO="$1"
if [ "$#" -gt 1 ]; then
  LIST_FILE="$ROOT_DIR/scripts/.concat_list.txt"
  : > "$LIST_FILE"
  for f in "$@"; do
    ABS_F="$(cd "$(dirname "$f")" && pwd)/$(basename "$f")"
    echo "file '$ABS_F'" >> "$LIST_FILE"
  done
  echo "Concatenating $# Veo clips into seamless master MP4..."
  ffmpeg -y -f concat -safe 0 -i "$LIST_FILE" \
    -vf "fps=24,format=yuv420p" -c:v libx264 -crf 16 -preset slow \
    "$TMP_STITCHED"
  rm -f "$LIST_FILE"
  INPUT_VIDEO="$TMP_STITCHED"
fi

rm -rf "$DESKTOP_DIR" "$MOBILE_DIR"
mkdir -p "$DESKTOP_DIR" "$MOBILE_DIR"

echo "Extracting Desktop 1440w WebP frames (24fps)..."
ffmpeg -y -i "$INPUT_VIDEO" \
  -vf "fps=24,scale=1440:-2:flags=lanczos" \
  -c:v libwebp -quality 84 -compression_level 6 \
  "$DESKTOP_DIR/frame_%04d.webp"

echo "Extracting Mobile 720w WebP frames (24fps)..."
ffmpeg -y -i "$INPUT_VIDEO" \
  -vf "fps=24,scale=720:-2:flags=lanczos" \
  -c:v libwebp -quality 78 -compression_level 6 \
  "$MOBILE_DIR/frame_%04d.webp"

rm -f "$TMP_STITCHED"

COUNT=$(ls -1 "$DESKTOP_DIR"/*.webp 2>/dev/null | wc -l | tr -d ' ')
echo "{\"totalFrames\": $COUNT, \"fps\": 24}" > "$ROOT_DIR/public/frames/meta.json"
echo "Done! Extracted $COUNT frames into public/frames/desktop and public/frames/mobile."
