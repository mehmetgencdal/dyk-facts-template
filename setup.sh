#!/bin/sh
# One-time setup on a new machine (Apple Silicon Mac: Kokoro TTS runs on MLX). Needs uv and Node.
set -e
cd "$(dirname "$0")"
command -v uv >/dev/null || { echo "install uv first: https://docs.astral.sh/uv/"; exit 1; }
uv sync
(cd remotion && npm ci)
mkdir -p renders remotion/public/vo
echo "OK. Try:  uv run tools/facts.py vo earth-template && uv run tools/facts.py render earth-template"
