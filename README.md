# DYK facts-video template

JSON-driven 60 s vertical (1080×1920) "Did You Know?" videos: Remotion + Kokoro TTS (voice `am_michael`).
One JSON spec per video in `remotion/src/facts/specs/`. Full authoring guide: [FACTS_TEMPLATE.md](FACTS_TEMPLATE.md).
Examples: `earth-template.json`, `tech-wild.json`, `faraday-cage.json`, `animals-wild.json`.

## Setup (new machine)
Needs Apple Silicon Mac (mlx-audio), Python 3.10+, Node 18+, ffmpeg.
```bash
git clone <this repo> && cd dyk-facts-template && ./setup.sh
```

## Make a video
```bash
.venv/bin/python tools/facts.py vo <id>        # narration + pause cues → set element "at" frames
.venv/bin/python tools/facts.py stills <id>    # contact sheet: remotion/out/stills/<id>.png
.venv/bin/python tools/facts.py render <id>    # renders/<id>.mp4   (add --send for Telegram)
```
`vo` generates the timing file and registers the spec; run it on each machine before `stills`/`render`
(timing and voice files are not committed).

## Telegram (optional)
`tools/send_telegram.sh` reads `TELEGRAM_BOT_TOKEN` from `$TELEGRAM_STATE_DIR/.env` (default `~/.claude/channels/telegram/.env`)
and the chat id from `access.json` (`allowFrom[0]`) there. Never commit the token.

## Cost of a Claude Code session
`python3 tools/session_cost.py` reads the newest transcript of the current folder.
