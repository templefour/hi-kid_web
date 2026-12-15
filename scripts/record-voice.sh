#!/bin/bash
# Record every line that has no clip yet with the "sweet little girl" voice.
# Run on an Apple Silicon Mac:  bash scripts/record-voice.sh
# Safe to stop and run again: lines that already have an mp3 are skipped.
set -euo pipefail
cd "$(dirname "$0")/.."

VENV="${HIKID_VOICE_VENV:-$HOME/hikid-voice/.venv}"
if [ ! -d "$VENV" ]; then
  python3 -m venv "$VENV"
fi
source "$VENV/bin/activate"
pip install -q -U mlx-audio lameenc -i https://pypi.tuna.tsinghua.edu.cn/simple

HF_HUB_DISABLE_XET=1 HF_ENDPOINT="${HF_ENDPOINT:-https://hf-mirror.com}" \
  python scripts/generate-voice-clips.py "$@"

echo "clips: $(ls src/assets/voice/qwen-a/*.mp3 | wc -l | tr -d ' ') / $(grep -c '"key":' src/assets/voice/lines.json)"
