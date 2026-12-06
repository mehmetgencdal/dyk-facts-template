import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { C, FONT } from "./theme";

/** Global SFX gain: lowered under narration so the voice stays on top. */
export const SfxGain = React.createContext(1);

/** One-shot sound effect at a local frame. */
export const Sfx: React.FC<{ at: number; name: string; volume?: number; loop?: boolean; dur?: number }> = ({ at, name, volume = 0.6, loop, dur }) => {
  const g = React.useContext(SfxGain);
  return (
    <Sequence from={at} durationInFrames={dur} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume * g} loop={loop} />
    </Sequence>
  );
};

/** Centered text block, positioned by `top` (px in 1080×1920 space). */
export const Txt: React.FC<{
  top: number; size?: number; color?: string; opacity?: number; y?: number; scale?: number;
  style?: React.CSSProperties; children: React.ReactNode;
}> = ({ top, size = 72, color = C.white, opacity = 1, y = 0, scale = 1, style, children }) => (
  <div style={{
    position: "absolute", left: 40, right: 40, top, textAlign: "center", color, fontFamily: FONT,
    fontSize: size, lineHeight: 1.08, opacity, transform: `translateY(${y}px) scale(${scale})`, ...style,
  }}>{children}</div>
);

export const Pill: React.FC<{ children: React.ReactNode; scale?: number; bg?: string; color?: string; size?: number }> = ({ children, scale = 1, bg = C.sun, color = C.navy, size = 58 }) => (
  <span style={{
    display: "inline-block", background: bg, color, fontSize: size, padding: "18px 44px",
    borderRadius: 999, letterSpacing: 2, transform: `scale(${scale})`,
  }}>{children}</span>
);

export const Hl: React.FC<{ c: string; children: React.ReactNode; scale?: number }> = ({ c, children, scale = 1 }) => (
  <span style={{ color: c, display: "inline-block", transform: `scale(${scale})` }}>{children}</span>
);

/** "REASON 1/4" badge pinned above a scene's headline. */
export const Reason: React.FC<{ n: number; of: number; scale?: number; opacity?: number; label?: string }> = ({ n, of, scale = 1, opacity = 1, label = "REASON" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 56, textAlign: "center", opacity, fontFamily: FONT }}>
    <span style={{
      display: "inline-block", background: C.coral, color: C.white, fontSize: 40, padding: "12px 34px",
      borderRadius: 999, letterSpacing: 3, transform: `scale(${scale})`, boxShadow: "0 6px 0 rgba(0,0,0,0.18)",
    }}>{label} {n}<span style={{ opacity: 0.7 }}> / {of}</span></span>
  </div>
);
