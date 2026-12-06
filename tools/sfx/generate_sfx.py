"""Procedural SFX library for the "Did You Know?" series.

All sounds are synthesized from scratch (no samples) -> no licensing issues.
Output: assets/sfx/<name>.wav  (44.1 kHz, 16-bit, mono)

Run:  .venv/bin/python tools/sfx/generate_sfx.py
"""
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "sfx"
rng = np.random.default_rng(7)  # deterministic: same sounds every run


# ---------- helpers ----------
def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def sweep_sine(f0, f1, dur, curve="exp"):
    """Sine whose frequency moves from f0 to f1 (phase-continuous)."""
    t = t_axis(dur)
    if curve == "exp":
        f = f0 * (f1 / f0) ** (t / dur)
    else:
        f = f0 + (f1 - f0) * t / dur
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def env_ad(n, attack, decay_tau):
    """Fast attack, exponential decay. attack/decay in seconds."""
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / decay_tau)


def bell_env(n, peak=0.5, power=2.0):
    """Smooth rise and fall; peak = relative position of maximum."""
    x = np.linspace(0, 1, n)
    rise = np.clip(x / peak, 0, 1)
    fall = np.clip((1 - x) / (1 - peak), 0, 1)
    return (np.minimum(rise, fall) ** power) * (np.sin(np.pi * x) ** 0.5)


def bandpass(x, lo, hi, order=4):
    sos = butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return sosfilt(sos, x)


def lowpass(x, fc, order=4):
    return sosfilt(butter(order, fc, btype="low", fs=SR, output="sos"), x)


def highpass(x, fc, order=4):
    return sosfilt(butter(order, fc, btype="high", fs=SR, output="sos"), x)


def moving_lowpass(x, cutoff):
    """One-pole lowpass with a per-sample cutoff array (for whooshes)."""
    y = np.zeros_like(x)
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s)
        y[i] = s
    return y


def room(x, length=0.35, mix=0.15, tone=5000):
    """Tiny synthetic reverb: convolve with decaying filtered noise."""
    n = int(SR * length)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * length / 5))
    ir = lowpass(ir, tone)
    ir /= np.max(np.abs(ir))
    wet = np.convolve(x, ir)[: len(x) + n]
    wet = np.pad(wet, (0, len(x) + n - len(wet)))
    dry = np.concatenate([x, np.zeros(n)])
    wet *= np.max(np.abs(dry)) / (np.max(np.abs(wet)) + 1e-9)
    return (1 - mix) * dry + mix * wet


def pad(x, after=0.05):
    return np.concatenate([x, np.zeros(int(SR * after))])


def finish(x, peak_db=-1.0, fade_ms=4):
    x = np.asarray(x, dtype=np.float64)
    x -= np.mean(x)
    f = int(SR * fade_ms / 1000)
    if f and len(x) > 2 * f:
        ramp = np.linspace(0, 1, f)
        x[:f] *= ramp
        x[-f:] *= ramp[::-1]
    peak = np.max(np.abs(x)) + 1e-12
    return x / peak * 10 ** (peak_db / 20)


def save(name, x, **kw):
    x = finish(x, **kw)
    wavfile.write(OUT / f"{name}.wav", SR, (x * 32767).astype(np.int16))
    print(f"  {name:<14} {len(x) / SR:5.2f}s")


# ---------- sounds ----------
def pop():
    d = 0.12
    body = sweep_sine(900, 260, d) * env_ad(int(SR * d), 0.002, 0.03)
    click = highpass(rng.standard_normal(int(SR * d)), 2000) * env_ad(int(SR * d), 0.0005, 0.004) * 0.3
    return room(pad(body + click), 0.25, 0.12)


def bubble(f0=380, f1=1300, d=0.07):
    x = sweep_sine(f0, f1, d) * env_ad(int(SR * d), 0.004, 0.025)
    return room(pad(x, 0.03), 0.2, 0.1)


def bubbles():
    """Cluster of small bubbles, ~1 s."""
    out = np.zeros(int(SR * 1.1))
    pos = 0.0
    while pos < 0.95:
        f0 = rng.uniform(300, 700)
        b = bubble(f0, f0 * rng.uniform(2.2, 3.5), rng.uniform(0.04, 0.08)) * rng.uniform(0.3, 1.0)
        i = int(pos * SR)
        out[i : i + len(b)] += b[: len(out) - i]
        pos += rng.uniform(0.04, 0.14)
    return out


def whoosh(d=0.7, f_lo=250, f_hi=3500, peak=0.55):
    n = int(SR * d)
    noise = rng.standard_normal(n)
    e = bell_env(n, peak=peak, power=1.6)
    cutoff = f_lo + (f_hi - f_lo) * e
    x = moving_lowpass(noise, cutoff)
    x = highpass(x, 120, 2) * e
    return pad(x)


def swoosh():
    return whoosh(d=0.35, f_lo=600, f_hi=6000, peak=0.4)


def heartbeat():
    def thump(amp, f0, f1):
        d = 0.18
        x = sweep_sine(f0, f1, d) * env_ad(int(SR * d), 0.006, 0.05)
        x += lowpass(rng.standard_normal(int(SR * d)), 180) * env_ad(int(SR * d), 0.003, 0.02) * 0.6
        return x * amp

    out = np.zeros(int(SR * 0.75))
    lub, dub = thump(1.0, 75, 42), thump(0.7, 90, 50)
    out[: len(lub)] += lub
    i = int(SR * 0.2)
    out[i : i + len(dub)] += dub
    return lowpass(out, 400, 2)


def blip(f=880, d=0.08):
    t = t_axis(d)
    x = np.tanh(2.5 * np.sin(2 * np.pi * f * t)) * env_ad(len(t), 0.002, 0.03)
    return room(pad(lowpass(x, 6000)), 0.2, 0.12)


def click():
    d = 0.02
    x = highpass(rng.standard_normal(int(SR * d)), 3000) * env_ad(int(SR * d), 0.0003, 0.003)
    x += np.sin(2 * np.pi * 1800 * t_axis(d)) * env_ad(int(SR * d), 0.0003, 0.004) * 0.5
    return pad(x, 0.02)


def ding(f=1046.5, d=1.6):
    t = t_axis(d)
    partials = [(1.0, 1.0, 0.7), (2.76, 0.45, 0.35), (5.40, 0.25, 0.18), (8.93, 0.12, 0.09)]
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / tau) for r, a, tau in partials)
    x *= np.clip(t / 0.002, 0, 1)
    return room(x, 0.6, 0.18)


def shimmer(d=1.3):
    t = t_axis(d)
    x = np.zeros_like(t)
    for _ in range(14):
        f = rng.uniform(2200, 6500)
        trem = 0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(5, 14) * t + rng.uniform(0, 6.28))
        x += np.sin(2 * np.pi * f * t) * trem * rng.uniform(0.3, 1)
    x *= bell_env(len(t), peak=0.35, power=1.2)
    return room(x, 0.5, 0.25)


def sparkle(d=0.9):
    out = np.zeros(int(SR * (d + 0.4)))
    pos = 0.0
    while pos < d:
        f = rng.uniform(2500, 5500)
        dd = 0.06
        p = np.sin(2 * np.pi * f * t_axis(dd)) * env_ad(int(SR * dd), 0.001, 0.015) * rng.uniform(0.3, 1)
        i = int(pos * SR)
        out[i : i + len(p)] += p
        pos += rng.uniform(0.03, 0.09)
    return room(out, 0.4, 0.25)


def reveal():
    """Rising arpeggio C5-E5-G5-C6, soft sine bells."""
    notes = [523.25, 659.25, 783.99, 1046.5]
    out = np.zeros(int(SR * 1.3))
    for k, f in enumerate(notes):
        d = 0.9
        t = t_axis(d)
        n = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env_ad(len(t), 0.004, 0.22)
        i = int(SR * 0.09 * k)
        out[i : i + len(n)] += n * (0.8 + 0.07 * k)
    return room(out, 0.5, 0.2)


def riser(d=1.2):
    n = int(SR * d)
    ramp = np.linspace(0, 1, n) ** 2
    noise = moving_lowpass(rng.standard_normal(n), 300 + 7000 * ramp)
    tone = sweep_sine(200, 1200, d) * 0.25
    return pad((noise + tone) * ramp, 0.02)


def low_hum(d=4.0):
    """Seamless loop: 55 Hz fits exactly 220 cycles in 4 s."""
    t = t_axis(d)
    lfo = 0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * t)  # 2 full cycles in 4 s
    x = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 110 * t) + 0.15 * np.sin(2 * np.pi * 165 * t)) * lfo
    return x  # no fade: loopable


SOUNDS = {
    "pop": pop,
    "bubble": bubble,
    "bubbles": bubbles,
    "whoosh": whoosh,
    "swoosh": swoosh,
    "heartbeat": heartbeat,
    "blip": blip,
    "click": click,
    "ding": ding,
    "shimmer": shimmer,
    "sparkle": sparkle,
    "reveal": reveal,
    "riser": riser,
    "low_hum": low_hum,
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    print(f"Writing to {OUT}")
    for name, fn in SOUNDS.items():
        kw = {"fade_ms": 0, "peak_db": -6.0} if name == "low_hum" else {}
        save(name, fn(), **kw)
