#!/usr/bin/env python3
"""API-equivalent token cost of a Claude Code session transcript.
  session_cost.py [transcript.jsonl] [--from ISO] [--to ISO]   (default: newest transcript of this project)"""
import datetime as dt, glob, json, os, sys
PROJ = os.path.expanduser(os.environ.get("CLAUDE_PROJECT_DIR_LOGS") or "~/.claude/projects/" + os.getcwd().replace("/", "-").replace(".", "-"))
# $/MTok: input, 1h cache write (2× input), 5m cache write (1.25×), cache read, output
PRICE = {"opus-5-5": (4, 8, 5, 0.20, 20), "sonnet-5-5": (2, 4, 2.5, 0.10, 10), "haiku-5-5": (0.10, 0.20, 0.125, 0.01, 0.50)}
args = sys.argv[1:]; opt = lambda k: args[args.index(k) + 1] if k in args else None
pos = [a for i, a in enumerate(args) if not a.startswith("--") and (i == 0 or not args[i - 1].startswith("--"))]
F = pos[0] if pos else max(glob.glob(f"{PROJ}/*.jsonl"), key=os.path.getmtime)
ts = lambda s: dt.datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp()
a = ts(opt("--from")) if opt("--from") else 0; b = ts(opt("--to")) if opt("--to") else 1e12
calls, first, last = {}, None, None
for line in open(F):
    try: e = json.loads(line)
    except Exception: continue
    m = e.get("message")
    if e.get("type") != "assistant" or not isinstance(m, dict) or not m.get("usage") or "timestamp" not in e: continue
    t = ts(e["timestamp"])
    if a <= t <= b:
        calls[m.get("id") or e.get("uuid")] = (m.get("model", ""), m["usage"]); first = min(first or t, t); last = max(last or t, t)
tot = {"input": 0, "cache_write_1h": 0, "cache_write_5m": 0, "cache_read": 0, "output": 0}; usd = 0.0; models = set()
for model, u in calls.values():
    p = next((v for k, v in PRICE.items() if k in model), PRICE["opus-5-5"]); models.add(model)
    cc = u.get("cache_creation") or {}
    w1, w5 = cc.get("ephemeral_1h_input_tokens", 0), cc.get("ephemeral_5m_input_tokens", 0)
    if not cc: w5 = u.get("cache_creation_input_tokens", 0)
    vals = (u.get("input_tokens", 0), w1, w5, u.get("cache_read_input_tokens", 0), u.get("output_tokens", 0))
    for k, v in zip(tot, vals): tot[k] += v
    usd += sum(v * q for v, q in zip(vals, p)) / 1e6
print(json.dumps({"transcript": os.path.basename(F), "models": sorted(models), "api_calls": len(calls),
                  "wall_s": round(last - first) if calls else 0, **tot, "total_tokens": sum(tot.values()), "usd": round(usd, 2)}, indent=1))
