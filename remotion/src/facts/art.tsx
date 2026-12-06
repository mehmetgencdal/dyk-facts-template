/** Art library for the facts template. Every piece draws inside an <svg> at (x,y). */
import React from "react";
import { Banded, Earth, Person, Saturn, Sun } from "../space/art";
import { Bone, Figure } from "../body/art";

export type ArtProps = { x: number; y: number; r: number; f: number; c?: string; c2?: string; id: string };

const Galaxy: React.FC<ArtProps> = ({ x, y, r, f, c = "#FFF3B0" }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 0.4})`}>
    <circle r={r * 0.25} fill={c} opacity={0.25} /><circle r={r * 0.11} fill={c} />
    {Array.from({ length: 140 }, (_, i) => {
      const t = (i / 140) * 4.2, a = t * 1.6 + (i % 2) * Math.PI, d = r * (0.08 + t * 0.22), j = ((i * 37) % 20) - 10;
      return <circle key={i} cx={Math.cos(a) * d + j} cy={(Math.sin(a) * d + j) * 0.75} r={2.5 + (i % 3)} fill={c} opacity={0.5 + 0.5 * Math.abs(Math.sin(f * 0.08 + i))} />;
    })}
  </g>
);
const Cloud: React.FC<ArtProps> = ({ x, y, r, c = "#5C677D" }) => (
  <g fill={c} transform={`translate(${x} ${y}) scale(${r / 300})`}>
    <ellipse cx={0} cy={0} rx={300} ry={90} /><circle cx={-110} cy={-40} r={95} /><circle cx={40} cy={-80} r={120} /><circle cx={160} cy={-20} r={80} />
  </g>
);
const Bolt: React.FC<ArtProps> = ({ x, y, r, c = "#FFE66D" }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 200}) translate(-545 -840)`}>
    <path d="M560,640 L470,840 L545,840 L455,1040 L640,790 L560,790 L630,640 Z" fill={c} stroke="#fff" strokeWidth={8} />
  </g>
);
const Tree: React.FC<ArtProps> = ({ x, y, r, c = "#2D6A4F", c2 = "#52B788" }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 70})`}>
    <rect x={-8} y={-10} width={16} height={34} fill="#8D6E63" />
    <polygon points="0,-110 -45,-10 45,-10" fill={c} /><polygon points="0,-140 -32,-60 32,-60" fill={c2} />
  </g>
);
const Star: React.FC<ArtProps> = ({ x, y, r, c = "#FFD166" }) => {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, d = i % 2 ? r * 0.45 : r; return `${x + Math.cos(a) * d},${y + Math.sin(a) * d}`; }).join(" ");
  return <polygon points={pts} fill={c} />;
};
const Heart: React.FC<ArtProps> = ({ x, y, r, c = "#FF4F6D" }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 50}) translate(-50 -45)`}>
    <path d="M50,88 C20,65 0,48 0,26 C0,10 12,0 27,0 C38,0 46,6 50,15 C54,6 62,0 73,0 C88,0 100,10 100,26 C100,48 80,65 50,88 Z" fill={c} />
  </g>
);
const Drop: React.FC<ArtProps> = ({ x, y, r, c = "#4CC9F0" }) => (
  <path d={`M${x},${y - r * 1.4} C${x + r * 0.9},${y - r * 0.3} ${x + r},${y + r} ${x},${y + r} C${x - r},${y + r} ${x - r * 0.9},${y - r * 0.3} ${x},${y - r * 1.4} Z`} fill={c} />
);
const Moon: React.FC<ArtProps> = ({ x, y, r, c = "#D9D9E8" }) => (
  <g><circle cx={x} cy={y} r={r} fill={c} /><circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.2} fill="#000" opacity={0.1} /><circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 0.14} fill="#000" opacity={0.1} /></g>
);
const Glow: React.FC<ArtProps> = ({ x, y, r, f, c = "#FFD166" }) => (
  <g>{[1.6, 1.3, 1].map((k, i) => <circle key={i} cx={x} cy={y} r={r * k * (1 + 0.04 * Math.sin(f * 0.1 + i))} fill={c} opacity={0.12 + i * 0.12} />)}</g>
);
const Ring: React.FC<ArtProps> = ({ x, y, r, c = "#FFFFFF" }) => <circle cx={x} cy={y} r={r} fill="none" stroke={c} strokeWidth={r * 0.08} />;
const Box: React.FC<ArtProps> = ({ x, y, r, c = "#1B4B73" }) => <rect x={x - r} y={y - r * 0.6} width={r * 2} height={r * 1.2} rx={r * 0.1} fill={c} />;

/** kind → component. r = radius / overall size in px. c, c2 = colors. */
export const ART: Record<string, React.FC<ArtProps>> = {
  earth: ({ x, y, r, f, id }) => <Earth cx={x} cy={y} r={r} spin={f * 1.4} id={id} />,
  sun: ({ x, y, r, f }) => <Sun cx={x} cy={y} r={r} f={f} />,
  saturn: ({ x, y, r, f }) => <Saturn cx={x} cy={y} r={r} spin={f * 0.8} />,
  planet: ({ x, y, r, f, c = "#F4B860", c2 = "#E09A3E", id }) => <Banded cx={x} cy={y} r={r} fill={c} band={c2} spin={f * 0.5} id={id} />,
  moon: Moon, galaxy: Galaxy, cloud: Cloud, bolt: Bolt, tree: Tree, star: Star, heart: Heart, drop: Drop, glow: Glow, ring: Ring, box: Box,
  figure: ({ x, y, r, f, c }) => <Figure x={x} y={y} s={r / 300} c={c} wave={Math.max(0, Math.sin(f * 0.15)) * 40} />,
  person: ({ x, y, r, c }) => <Person x={x} y={y} s={r / 60} c={c} />,
  bone: ({ x, y, r, c }) => <Bone x={x} y={y} s={r / 40} c={c} />,
};
