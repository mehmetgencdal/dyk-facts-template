# DYK facts-video template

JSON-driven 60 s vertical (1080×1920) "Did You Know?" videos: Remotion + Kokoro TTS (voice `am_michael`).
One JSON spec per video in `remotion/src/facts/specs/`. Full authoring guide: [FACTS_TEMPLATE.md](FACTS_TEMPLATE.md).
Examples: `earth-template.json`, `tech-wild.json`, `faraday-cage.json`, `animals-wild.json`.

## Setup (new machine)
Needs [uv](https://docs.astral.sh/uv/), Node 18+, ffmpeg. Works on macOS, Windows and Linux:
the right TTS backend is picked automatically (MLX Kokoro on Apple Silicon, PyTorch `kokoro` elsewhere).
```bash
gh repo clone mehmetgencdal/dyk-facts-template && cd dyk-facts-template
./setup.sh        # macOS / Linux
# Windows (PowerShell): .\setup.ps1
```
On Windows/Linux the first `vo` run downloads the Kokoro model and may need `espeak-ng`
(Linux: `apt install espeak-ng`; Windows: install from the espeak-ng releases page). PyTorch voices are
slightly different/slower than MLX, so re-run `vo` and re-check timing there.

## Make a video
```bash
uv run tools/facts.py vo <id>        # narration + pause cues → set element "at" frames
uv run tools/facts.py stills <id>    # contact sheet: remotion/out/stills/<id>.png
uv run tools/facts.py render <id>    # renders/<id>.mp4
```
`vo` generates the timing file and registers the spec; run it on each machine before `stills`/`render`
(timing and voice files are not committed).

## Cost of a Claude Code session
`python3 tools/session_cost.py` reads the newest transcript of the current folder.
