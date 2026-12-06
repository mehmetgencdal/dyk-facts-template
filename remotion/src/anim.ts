import { interpolate, spring } from "remotion";
import { FPS } from "./theme";

/** Bouncy 0→1 scale starting at `start`. */
export const popIn = (frame: number, start: number, damping = 10) =>
  spring({ frame: frame - start, fps: FPS, config: { damping, stiffness: 180, mass: 0.6 } });

/** Smooth 0→1 starting at `start`, no overshoot. */
export const ease = (frame: number, start: number, dur = 15) =>
  spring({ frame: frame - start, fps: FPS, durationInFrames: dur, config: { damping: 200 } });

/** Linear clamp helper. */
export const lin = (frame: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(frame, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Lub-dub heartbeat scale: beats every `period` frames after `start`. */
export const beat = (frame: number, start: number, period = 30, strength = 0.14) => {
  if (frame < start) return 1;
  const t = (frame - start) % period;
  const pulse = (c: number, w: number, a: number) => a * Math.exp(-(((t - c) / w) ** 2));
  return 1 + pulse(2, 2.2, strength) + pulse(8, 2.2, strength * 0.65);
};
