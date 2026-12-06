#!/bin/sh
# One-time setup on a new machine (Apple Silicon Mac: Kokoro TTS runs on MLX).
set -e
cd "$(dirname "$0")"
python3 -m venv .venv
.venv/bin/pip install -U pip
.venv/bin/pip install -r requirements.txt
(cd remotion && npm ci)
mkdir -p renders remotion/public/vo
echo "OK. Try:  .venv/bin/python tools/facts.py vo earth-template && .venv/bin/python tools/facts.py render earth-template"
