#!/bin/bash
# Records everything on the list. Stop it and start it again at any time: finished recordings are kept.
#   bash scripts/voice/run.sh <working folder> [copies]
set -euo pipefail
mkdir -p "$1"
work="$(cd "$1" && pwd)"
copies="${2:-6}"
cd "$(dirname "$0")/../.."
site=https://demiwuraks2.co.uk/api/kokoro-model/v1.0
command -v ffmpeg >/dev/null || { echo "ffmpeg is missing. Install it with: brew install ffmpeg"; exit 1; }

for file in config.json tokenizer.json tokenizer_config.json onnx/model_quantized.onnx; do
  target="$work/model/v1.0/$file"
  [ -s "$target" ] && continue
  mkdir -p "$(dirname "$target")"
  curl -fL --retry 3 -o "$target.part" "$site/$file" && mv "$target.part" "$target"
done

node scripts/voice/list.mjs "$work/list.json" 2>/dev/null
mkdir -p "$work/recordings"
rm -f "$work/recordings/errors.tsv"
awake="$(command -v caffeinate || true)"
for part in $(seq 0 $((copies - 1))); do
  nice -n 10 ${awake:+caffeinate -i} node scripts/voice/record.mjs "$work/list.json" "$work/model" "$work/recordings" "$part" "$copies" &
done
wait
node scripts/voice/check.mjs "$work/list.json" "$work/recordings"
