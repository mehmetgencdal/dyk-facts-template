# "Did You Know?" facts-video template

These are ~60 s vertical (1080×1920, 30 fps) flat-vector explainer videos with Kokoro narration.
Each video is **one JSON spec**. You write no React code unless a scene needs a special animation.

Reference spec (a full, working video): `remotion/src/facts/specs/earth-template.json`.

## Workflow (run from the project root)

```bash
# 1. Write remotion/src/facts/specs/<id>.json  (id: lowercase-kebab)
.venv/bin/python tools/facts.py vo <id>          # narration → scene lengths + pause cues (scene frames)
# 2. Set each element's "at" frames from the printed pauses
.venv/bin/python tools/facts.py stills <id>      # contact sheet → remotion/out/stills/<id>.png (Read it)
.venv/bin/python tools/facts.py render <id> --send   # renders/<id>.mp4 + Telegram
```

After changing narration text, run `vo` again. Changing only elements needs no `vo` run.
Type-check custom code with `cd remotion && npx tsc --noEmit -p .`.

## Content rules

- **The hook must cover the whole video.** Use the form "N facts / reasons" with a FACT n/N badge on each fact scene.
  The last fact is "the craziest one", and the outro asks a question ("Which one surprised you most?") and shows FOLLOW FOR MORE.
- **Every fact must be true.** Check numbers before writing; prefer safe wording ("about", "up to").
  A mistake found earlier: "every atom in your body was made in stars" is false, because most atoms are hydrogen.
- **Keep the total under 60 s.** Six scenes: hook (~6 s), four facts (~9–11 s of narration each), outro (~4 s).
  That is roughly 25–35 words per fact. `vo` warns when you go over.
- Narration is English. Fact lines start with "Number one: …", and the last fact starts with "And number four, the craziest: …".

## Spec format

```jsonc
{
  "id": "earth-template", "title": "caption for Telegram", "voice": "am_michael",
  "background": "clouds",            // clouds | space | cells | ocean
  "colors": { "bg1": "#0B1D3A", "bg2": "#0F3D3E", "accent": "#FFD166", "accent2": "#06D6A0", "hot": "#FF6B6B", "cool": "#4CC9F0", "...": "your own names" },
  "badge": "FACT",
  "scenes": [ { "name": "Hook", "vo": "narration text", "badge": false, "minLen": 0, "elements": [ ... ] } ]
}
```

**Colors.** Any `color` / `bg` / `c` / `c2` value can be a key from `colors` (also `white`, `dark`) or a hex value.

**Rich text.** Use `\n` for a line break. `[WORD|colorKey]` highlights a word; plain `[WORD]` uses `accent`.

**Timing.** Every frame value (`at`, `until`, …) is **scene-relative**. Narration starts at frame 6 of each scene.
`vo` prints the pause frames between sentences, so make each visual appear when its sentence starts.
Each scene fades out by itself in its last 15 frames.

**Layout guide (px).**

| Area | Vertical range |
|---|---|
| FACT badge | 56 |
| Title | 200–450 |
| Main visual | 500–1500 |
| Captions / pills | 1550–1800 |

Text is centered and `top` is its top edge. Title size is 84–96 for two lines and 104–110 for a short line.
A word that pops at 150–170 should stay under about 9 characters.

### Element types

Common fields for all types:
- `at`: appear frame
- `until`: fade-out frame
- `enter`: `pop` (default), `big` (bouncy and rotating, for key words), `fade`, `slide`, `rise` (from below), `fall` (from above)

| type | fields |
|---|---|
| `text` | `text`, `top`, `size` (80), `color`, `nowrap` |
| `pill` | `text`, `top`, `size` (58), `bg` (accent), `color` (dark) |
| `counter` | `to`, `from` (0), `dur` (60 frames counting), `top`, `size` (170), `color`, `prefix`, `suffix`, `decimals`, `format: "time"` (m:ss) |
| `bars` | `items: [{label, value, display?, color?}]`, `top`, `stagger` (25), `dur` (40), `max` |
| `art` | `kind`, `x`, `y`, `r` (size), `c`, `c2`, `motion` (`bob` / `pulse` / `orbit` / `drift`, with `amp`, `speed`), `to: [x,y]` with `moveAt`, `moveDur` (moves from x,y to there), `opacity` |
| `grid` | many copies of an art `kind`: `count`, `cols`, `x`, `y` (first item), `dx`, `dy`, `offset` (odd-row shift), `r`, `stagger` (3); `remove: [indexes]` with `removeAt` fades some items away (e.g. "300 bones → 206") |
| `flash` | `at`, `color`, `strength` (0.45): full-screen flash |
| `sfx` | `name`, `at`, `volume` (0.6), `dur`, `loop` |
| `custom` | `name` (registered component) plus any props |

**Art kinds.** `r` is the radius or overall size.

| kind | what it is |
|---|---|
| `earth` | spinning globe |
| `sun` | glowing sun |
| `saturn` | planet with rings |
| `planet` | banded planet; `c` body, `c2` bands |
| `moon` | |
| `galaxy` | spiral, rotating |
| `cloud` | storm cloud |
| `bolt` | lightning |
| `tree` | |
| `star` | 5-point star |
| `heart` | |
| `drop` | water drop |
| `glow` | pulsing halo |
| `ring` | |
| `box` | rounded panel, `c` color |
| `figure` | human silhouette; `r` ≈ 300 is full size, origin at the hips |
| `person` | small person icon |
| `bone` | |

**SFX names** (`remotion/public/sfx/`): blip, bubble, bubbles, click, ding, heartbeat, low_hum, pop, reveal, riser, shimmer, sparkle, swoosh, whoosh.
Typical use:
- `pop` when text appears
- `blip` for a key word
- `ding` for a payoff
- `riser` while a counter runs
- `whoosh` / `swoosh` for movement

### Custom element (one per video at most, only if it adds real value)

1. Write `remotion/src/facts/custom/<Name>.tsx`. Export a React component that renders full-frame (an `AbsoluteFill` or a 1080×1920 `<svg style={{position:"absolute"}}>`).
   It receives the element's JSON as props, and `useCurrentFrame()` is scene-relative.
   Animation helpers are in `src/anim.ts`: `popIn(f, start)`, `ease(f, start, dur)`, `lin(f, a, b)`.
   Art components can be reused from `src/facts/art.tsx` (`ART[kind]`).
2. Register it in `custom/index.ts`, then use it as `{ "type": "custom", "name": "<Name>", "at": 0 }`.

## Delivery and measurement

- Send only the final render to Telegram, with `render --send`. The bot token must never be printed.
- Cost and time of a session: `python3 tools/session_cost.py` reads the newest transcript of this project.
