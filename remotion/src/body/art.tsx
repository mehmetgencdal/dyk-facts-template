import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { H, W } from "../theme";

export const B = {
  bg: "#1A0F2E", bg2: "#0E3B43", cell: "#FF8FA3", skin: "#FFB4A2", skinShade: "#E5989B",
  bone: "#F8F1E5", acid: "#9EF01A", stomach: "#FF7096", lining: "#FFC2D1", metal: "#ADB5BD",
  blood: "#EF233C", sun: "#FFD166", coral: "#FF6B6B", mint: "#06D6A0", star: "#FFF3B0", cyan: "#9BF6FF",
};

const CELLS = Array.from({ length: 16 }, (_, i) => ({
  x: (i * 241 + 70) % W, y: (i * 367 + 140) % H, r: 30 + ((i * 53) % 60), sp: 0.2 + ((i * 7) % 5) / 10,
}));

export const BodyBg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${B.bg} 0%, ${B.bg2} 100%)` }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {CELLS.map((c, i) => {
          const y = ((c.y - f * c.sp) % (H + 200) + H + 200) % (H + 200) - 100;
          const x = c.x + Math.sin(f * 0.02 + i) * 20;
          return (
            <g key={i} opacity={0.13}>
              <circle cx={x} cy={y} r={c.r} fill={B.cell} />
              <circle cx={x + c.r * 0.2} cy={y - c.r * 0.15} r={c.r * 0.35} fill="#fff" opacity={0.6} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Flat human figure; origin at hips, roughly -305..250 tall. */
export const Figure: React.FC<{ x: number; y: number; s?: number; c?: string; wave?: number }> = ({ x, y, s = 1, c = B.skin, wave = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <circle cx={0} cy={-250} r={55} />
    <rect x={-70} y={-185} width={140} height={220} rx={50} />
    <rect x={-112} y={-175} width={36} height={200} rx={18} transform={`rotate(${12} -94 -170)`} />
    <rect x={76} y={-175} width={36} height={200} rx={18} transform={`rotate(${-12 - wave} 94 -170)`} />
    <rect x={-62} y={10} width={54} height={235} rx={27} />
    <rect x={8} y={10} width={54} height={235} rx={27} />
  </g>
);

export const Bone: React.FC<{ x: number; y: number; s?: number; rot?: number; opacity?: number; c?: string }> = ({ x, y, s = 1, rot = 0, opacity = 1, c = B.bone }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill={c} opacity={opacity}>
    <rect x={-30} y={-8} width={60} height={16} rx={6} />
    {[[-30, -8], [-30, 8], [30, -8], [30, 8]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={11} />)}
  </g>
);
