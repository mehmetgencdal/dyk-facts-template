/**
 * JSON-driven "Did you know?" video. A spec (specs/<id>.json) lists scenes; each scene lists elements.
 * Timing (scene lengths, narration placement) comes from timing/<id>.json, written by tools/facts.py vo <id>.
 * See FACTS_TEMPLATE.md for the spec format.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ease, lin, popIn } from "../anim";
import { FONT, H, W } from "../theme";
import { Reason, SfxGain } from "../ui";
import { ART } from "./art";
import { CUSTOM } from "./custom/index";

export type El = Record<string, any> & { type: string; at?: number; until?: number };
export type Scene = { name: string; vo: string; badge?: boolean; minLen?: number; elements: El[] };
export type Spec = { id: string; title: string; voice?: string; background?: string; colors?: Record<string, string>; badge?: string; scenes: Scene[] };
export type Timing = { lens: number[]; vo: { file: string; from: number; dur: number }[] };

const BASE: Record<string, string> = { white: "#FFFFFF", bg1: "#0B1D3A", bg2: "#0F3D3E", accent: "#FFD166", accent2: "#06D6A0", hot: "#FF6B6B", cool: "#4CC9F0", dark: "#0B1D3A" };
const Colors = React.createContext(BASE);
const useColor = () => { const p = React.useContext(Colors); return (c?: string, d = "#FFFFFF") => (!c ? d : c.startsWith("#") ? c : p[c] ?? d); };

/** "Text with [WORD|accent] highlights\nand line breaks" */
const Rich: React.FC<{ text: string }> = ({ text }) => {
  const col = useColor();
  return <>{text.split("\n").map((line, li) => (
    <React.Fragment key={li}>{li > 0 && <br />}{line.split(/(\[[^\]]+\])/).map((part, i) => {
      const m = part.match(/^\[([^|\]]+)\|?([^\]]*)\]$/);
      return m ? <span key={i} style={{ color: col(m[2] || "accent") }}>{m[1]}</span> : <React.Fragment key={i}>{part}</React.Fragment>;
    })}</React.Fragment>
  ))}</>;
};

/** Enter / exit envelope shared by all elements. */
const useEnv = (el: El) => {
  const f = useCurrentFrame();
  const at = el.at ?? 0;
  const enter = el.enter ?? "pop";
  const k = enter === "big" ? popIn(f, at, 6) : enter === "fade" || enter === "slide" || enter === "rise" || enter === "fall" ? ease(f, at, 16) : popIn(f, at, 10);
  const out = el.until != null ? ease(f, el.until, 10) : 0;
  const opacity = Math.min(1, enter === "big" ? k * 2 : enter === "pop" ? 1 : k) * (1 - out) * (f < at ? 0 : 1);
  const scale = enter === "big" ? 0.6 + 0.4 * k : enter === "pop" ? k : 1;
  const dy = enter === "slide" ? (1 - k) * 50 : enter === "rise" ? (1 - k) * 900 : enter === "fall" ? -(1 - k) * 1200 : 0;
  return { f, k, opacity, scale, dy, rot: enter === "big" ? (1 - k) * -10 : 0 };
};

const Box: React.FC<{ el: El; children: React.ReactNode; width?: string }> = ({ el, children }) => {
  const e = useEnv(el);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: el.top ?? 600, textAlign: "center", fontFamily: FONT, lineHeight: 1.08,
      opacity: e.opacity, transform: `translateY(${e.dy}px) scale(${e.scale}) rotate(${e.rot}deg)`, whiteSpace: el.nowrap ? "nowrap" : undefined }}>
      {children}
    </div>
  );
};

const fmtNum = (n: number, el: El) => {
  if (el.format === "time") { const s = Math.round(n); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
  return n.toLocaleString("en-US", { minimumFractionDigits: el.decimals ?? 0, maximumFractionDigits: el.decimals ?? 0 });
};

const Element: React.FC<{ el: El; idx: string }> = ({ el, idx }) => {
  const col = useColor();
  const f = useCurrentFrame();
  const g = React.useContext(SfxGain);
  switch (el.type) {
    case "text":
      return <Box el={el}><span style={{ fontSize: el.size ?? 80, color: col(el.color) }}><Rich text={el.text} /></span></Box>;
    case "pill":
      return <Box el={el}><span style={{ display: "inline-block", background: col(el.bg, BASE.accent), color: col(el.color, BASE.dark), fontSize: el.size ?? 58, padding: "18px 44px", borderRadius: 999, letterSpacing: 2 }}><Rich text={el.text} /></span></Box>;
    case "counter": {
      const p = ease(f, el.at ?? 0, el.dur ?? 60);
      const v = (el.from ?? 0) + ((el.to ?? 100) - (el.from ?? 0)) * p;
      return <Box el={{ ...el, enter: el.enter ?? "fade" }}><span style={{ fontSize: el.size ?? 170, color: col(el.color), fontVariantNumeric: "tabular-nums" }}>{el.prefix ?? ""}{fmtNum(v, el)}<span style={{ fontSize: (el.size ?? 170) * 0.5 }}>{el.suffix ?? ""}</span></span></Box>;
    }
    case "bars": {
      const items: { label: string; value: number; display?: string; color?: string }[] = el.items ?? [];
      const max = el.max ?? Math.max(...items.map((i) => i.value));
      return (
        <div style={{ position: "absolute", left: 90, right: 90, top: el.top ?? 1100, fontFamily: FONT, color: "#fff" }}>
          {items.map((it, i) => {
            const at = (el.at ?? 0) + i * (el.stagger ?? 25);
            const show = ease(f, at, 12), grow = ease(f, at, el.dur ?? 40);
            const out = el.until != null ? 1 - ease(f, el.until, 10) : 1;
            return (
              <div key={i} style={{ marginBottom: 36, opacity: show * out, transform: `translateY(${(1 - show) * 40}px)` }}>
                <div style={{ fontSize: el.size ?? 50 }}><Rich text={it.label} /></div>
                <div style={{ marginTop: 12, height: 84, width: `${(it.value / max) * 100 * grow}%`, minWidth: 250, background: col(it.color, BASE.accent), borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 22, boxSizing: "border-box" }}>
                  <span style={{ fontSize: 46, color: BASE.dark }}>{it.display ?? fmtNum(it.value * grow, el)}</span>
                </div>
              </div>
            );
          })}
        </div>
      );
    }
    case "flash": {
      const a = el.at ?? 0;
      return <AbsoluteFill style={{ background: col(el.color, "#fff"), opacity: f >= a ? Math.exp(-(f - a) / 4) * (el.strength ?? 0.45) : 0 }} />;
    }
    case "sfx":
      return <Sequence from={el.at ?? 0} durationInFrames={el.dur} layout="none"><Audio src={staticFile(`sfx/${el.name}.wav`)} volume={(el.volume ?? 0.6) * g} loop={el.loop} /></Sequence>;
    case "art":
    case "grid":
      return <ArtEl el={el} idx={idx} />;
    case "custom": {
      const C = CUSTOM[el.name];
      if (!C) throw new Error(`unknown custom element ${el.name}`);
      return <C {...el} />;
    }
    default:
      throw new Error(`unknown element type ${el.type}`);
  }
};

/** art: one piece; grid: many copies (count, cols, dx, dy), staggered; `remove` lists indexes that fade out at `removeAt`. */
const ArtEl: React.FC<{ el: El; idx: string }> = ({ el, idx }) => {
  const e = useEnv(el);
  const col = useColor();
  const A = ART[el.kind];
  if (!A) throw new Error(`unknown art kind ${el.kind}`);
  const f = e.f;
  const motion = (i: number) => {
    const m = el.motion;
    if (m === "bob") return { dx: 0, dy: Math.sin(f * 0.08 + i) * (el.amp ?? 14) };
    if (m === "orbit") return { dx: Math.cos(f * (el.speed ?? 0.04)) * (el.amp ?? 400), dy: Math.sin(f * (el.speed ?? 0.04)) * (el.amp ?? 400) * 0.3 };
    if (m === "drift") return { dx: Math.sin(f * 0.02 + i) * (el.amp ?? 30), dy: 0 };
    return { dx: 0, dy: 0 };
  };
  const pulse = el.motion === "pulse" ? 1 + 0.06 * Math.sin(f * 0.25) : 1;
  const path = el.to ? lin(f, el.moveAt ?? el.at ?? 0, (el.moveAt ?? el.at ?? 0) + (el.moveDur ?? 60)) : 0;
  const one = (i: number, x: number, y: number) => {
    const m = motion(i);
    const px: number = el.to ? interpolate(path, [0, 1], [x, Number(el.to[0])]) : x;
    const py: number = el.to ? interpolate(path, [0, 1], [y, Number(el.to[1])]) : y;
    return <A x={px + m.dx} y={py + m.dy} r={el.r ?? 100} f={f} c={el.c ? col(el.c) : undefined} c2={el.c2 ? col(el.c2) : undefined} id={`${idx}-${i}`} />;
  };
  const opacity = el.opacity ?? 1;
  if (el.type === "art") {
    const x = el.x ?? 540, y = el.y ?? 1000;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", opacity: e.opacity * opacity }}>
        <g transform={`translate(0 ${e.dy}) translate(${x} ${y}) scale(${e.scale * pulse}) translate(${-x} ${-y})`}>{one(0, x, y)}</g>
      </svg>
    );
  }
  const n = el.count ?? 10, cols = el.cols ?? 5;
  const fadeK = el.remove ? ease(f, el.removeAt ?? 0, 30) : 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", opacity: (el.until != null ? 1 - ease(f, el.until, 10) : 1) * opacity }}>
      {Array.from({ length: n }, (_, i) => {
        const x = (el.x ?? 200) + (i % cols) * (el.dx ?? 130) + (Math.floor(i / cols) % 2) * (el.offset ?? 0);
        const y = (el.y ?? 1000) + Math.floor(i / cols) * (el.dy ?? 120);
        const s = popIn(f, (el.at ?? 0) + i * (el.stagger ?? 3), 10);
        const gone = el.remove?.includes(i) ? fadeK : 0;
        return <g key={i} opacity={1 - gone} transform={`translate(${x} ${y}) scale(${s * (1 - 0.6 * gone)}) translate(${-x} ${-y})`}>{one(i, x, y)}</g>;
      })}
    </svg>
  );
};

/* ---------- backgrounds ---------- */
const Background: React.FC<{ kind?: string }> = ({ kind = "clouds" }) => {
  const f = useCurrentFrame();
  const col = useColor();
  const dots = Array.from({ length: kind === "space" ? 80 : 16 }, (_, i) => ({ x: (i * 137 + 53) % W, y: (i * 229 + 91) % H, r: kind === "space" ? 1.5 + ((i * 31) % 10) / 3.5 : 30 + ((i * 53) % 60), i }));
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${col("bg1")} 0%, ${col("bg2")} 100%)` }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {kind === "space" && dots.map((d) => <circle key={d.i} cx={d.x} cy={(d.y + f * 0.15 * (1 + (d.i % 3))) % H} r={d.r} fill="#fff" opacity={0.35 + 0.65 * Math.abs(Math.sin(f * 0.04 + d.i * 1.7))} />)}
        {kind === "cells" && dots.map((d) => { const y = (((d.y - f * 0.4) % (H + 200)) + H + 200) % (H + 200) - 100; return <circle key={d.i} cx={d.x} cy={y} r={d.r} fill={col("hot")} opacity={0.12} />; })}
        {kind === "ocean" && dots.map((d) => { const y = H + 40 - ((f * (2 + (d.i % 4) / 2) + d.y) % (H + 120)); return <circle key={d.i} cx={d.x + Math.sin(f * 0.05 + d.i) * 15} cy={y} r={d.r / 4} fill="none" stroke="#7FB3E0" strokeWidth={5} opacity={0.4} />; })}
        {kind === "clouds" && dots.slice(0, 6).map((d) => { const x = ((d.i * 377 + f * (0.4 + (d.i % 3) * 0.25)) % (W + 600)) - 300; return <ellipse key={d.i} cx={x} cy={300 + d.i * 270} rx={260 + (d.i * 90) % 220} ry={55} fill="#fff" opacity={0.05} />; })}
      </svg>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{ scene: Scene; len: number; last: boolean; si: number }> = ({ scene, len, last, si }) => {
  const f = useCurrentFrame();
  const exit = last ? 0 : ease(f, len - 15, 13);
  return (
    <AbsoluteFill style={{ opacity: 1 - exit }}>
      {scene.elements.map((el, i) => <Element key={i} el={el} idx={`s${si}e${i}`} />)}
    </AbsoluteFill>
  );
};

const Badge: React.FC<{ label: string; n: number; of: number; len: number }> = ({ label, n, of, len }) => {
  const f = useCurrentFrame();
  return <Reason label={label} n={n} of={of} scale={popIn(f, 2)} opacity={1 - ease(f, len - 16, 12)} />;
};

export const FactsVideo: React.FC<{ spec: Spec; timing: Timing }> = ({ spec, timing }) => {
  const of = spec.scenes.filter((s) => s.badge).length;
  let at = 0, n = 0;
  return (
    <Colors.Provider value={{ ...BASE, ...(spec.colors ?? {}) }}>
      <SfxGain.Provider value={0.45}>
        <AbsoluteFill>
          <Background kind={spec.background} />
          {spec.scenes.map((s, i) => {
            const len = timing.lens[i], from = at;
            at += len;
            if (s.badge) n++;
            return (
              <Sequence key={i} name={s.name} from={from} durationInFrames={len}>
                <SceneView scene={s} len={len} last={i === spec.scenes.length - 1} si={i} />
                {s.badge && <Badge label={spec.badge ?? "FACT"} n={n} of={of} len={len} />}
              </Sequence>
            );
          })}
          {timing.vo.map((l) => (
            <Sequence key={l.file} name={`VO ${l.file.split("/").pop()}`} from={l.from} durationInFrames={l.dur + 3}><Audio src={staticFile(l.file)} /></Sequence>
          ))}
        </AbsoluteFill>
      </SfxGain.Provider>
    </Colors.Provider>
  );
};
