import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { H, W } from "../theme";

export const S = {
  sky: "#0B0F2E", sky2: "#1C1450", star: "#FFFFFF",
  sun: "#FFB703", sunGlow: "#FFD166", venus: "#F4B860", venusBand: "#E09A3E",
  earth: "#3A86FF", land: "#06D6A0", saturn: "#E9C46A", saturnBand: "#D4A64A", ring: "#C9A66B",
  water: "#4CC9F0", waterDark: "#2A9BC4", tub: "#E8EEF7", neutron: "#9BF6FF", spoon: "#C9D6E8",
  coral: "#FF6B6B", sunText: "#FFD166", mint: "#06D6A0", plank: "#8D6E63",
};

const STARS = Array.from({ length: 80 }, (_, i) => ({
  x: (i * 137 + 53) % W, y: (i * 229 + 91) % H, r: 1.5 + ((i * 31) % 10) / 3.5, layer: 1 + (i % 3),
}));

export const Space: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${S.sky} 0%, ${S.sky2} 100%)` }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <ellipse cx={780} cy={500} rx={520} ry={260} fill="#7B2CBF" opacity={0.12} transform="rotate(-25 780 500)" />
        <ellipse cx={260} cy={1500} rx={480} ry={220} fill="#3A86FF" opacity={0.1} transform="rotate(20 260 1500)" />
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={(s.y + f * 0.15 * s.layer) % H} r={s.r} fill={S.star}
            opacity={0.35 + 0.65 * Math.abs(Math.sin(f * 0.04 + i * 1.7))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Planet with horizontal bands that slide (reads as spin). */
export const Banded: React.FC<{ cx: number; cy: number; r: number; fill: string; band: string; spin: number; id: string }> = ({ cx, cy, r, fill, band, spin, id }) => (
  <g>
    <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
    <circle cx={cx} cy={cy} r={r} fill={fill} />
    <g clipPath={`url(#${id})`}>
      {[-0.55, -0.15, 0.3, 0.62].map((k, i) => (
        <rect key={i} x={cx - r * 3 + ((spin * (1 + i * 0.3)) % (r * 2))} y={cy + k * r} width={r * 6} height={r * (0.1 + (i % 2) * 0.08)} rx={r * 0.05} fill={band} opacity={0.8} />
      ))}
      <circle cx={cx + r * 0.35} cy={cy + r * 0.35} r={r} fill="#000" opacity={0.12} />
    </g>
  </g>
);

export const Earth: React.FC<{ cx: number; cy: number; r: number; spin: number; id?: string }> = ({ cx, cy, r, spin, id = "earthclip" }) => {
  const off = (spin % (r * 4)) - r * 2;
  const blobs = [[-0.4, -0.3, 0.45, 0.3], [0.5, 0.2, 0.35, 0.45], [-0.1, 0.55, 0.3, 0.18], [1.6, -0.2, 0.4, 0.35]];
  return (
    <g>
      <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <circle cx={cx} cy={cy} r={r * 1.12} fill={S.earth} opacity={0.2} />
      <circle cx={cx} cy={cy} r={r} fill={S.earth} />
      <g clipPath={`url(#${id})`}>
        {[0, r * 4].map((shift) => blobs.map(([x, y, rx, ry], i) => (
          <ellipse key={`${shift}-${i}`} cx={cx + x * r + off - shift} cy={cy + y * r} rx={rx * r} ry={ry * r} fill={S.land} />
        )))}
        <circle cx={cx + r * 0.35} cy={cy + r * 0.35} r={r} fill="#000" opacity={0.15} />
      </g>
    </g>
  );
};

export const Sun: React.FC<{ cx: number; cy: number; r: number; f: number }> = ({ cx, cy, r, f }) => (
  <g>
    {[1.6, 1.35, 1.15].map((k, i) => (
      <circle key={i} cx={cx} cy={cy} r={r * k * (1 + 0.03 * Math.sin(f * 0.08 + i))} fill={S.sunGlow} opacity={0.12 + i * 0.08} />
    ))}
    <circle cx={cx} cy={cy} r={r} fill={S.sun} />
    <circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.45} fill="#FFD166" opacity={0.5} />
  </g>
);

/** Saturn: back ring half, body, front ring half. */
export const Saturn: React.FC<{ cx: number; cy: number; r: number; spin: number; tilt?: number }> = ({ cx, cy, r, spin, tilt = -14 }) => (
  <g transform={`rotate(${tilt} ${cx} ${cy})`}>
    <clipPath id="satBack"><rect x={cx - r * 3} y={cy - r * 3} width={r * 6} height={r * 3} /></clipPath>
    <clipPath id="satFront"><rect x={cx - r * 3} y={cy} width={r * 6} height={r * 3} /></clipPath>
    <g clipPath="url(#satBack)">
      <ellipse cx={cx} cy={cy} rx={r * 2} ry={r * 0.5} fill="none" stroke={S.ring} strokeWidth={r * 0.28} />
      <ellipse cx={cx} cy={cy} rx={r * 1.62} ry={r * 0.38} fill="none" stroke="#E0C08A" strokeWidth={r * 0.12} />
    </g>
    <Banded cx={cx} cy={cy} r={r} fill={S.saturn} band={S.saturnBand} spin={spin} id="satBody" />
    <g clipPath="url(#satFront)">
      <ellipse cx={cx} cy={cy} rx={r * 2} ry={r * 0.5} fill="none" stroke={S.ring} strokeWidth={r * 0.28} />
      <ellipse cx={cx} cy={cy} rx={r * 1.62} ry={r * 0.38} fill="none" stroke="#E0C08A" strokeWidth={r * 0.12} />
    </g>
  </g>
);

export const Person: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#FFC9B9" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-62} r={16} fill={c} />
    <path d="M-20,-40 Q0,-48 20,-40 L24,0 L-24,0 Z" fill={c} opacity={0.85} />
  </g>
);
