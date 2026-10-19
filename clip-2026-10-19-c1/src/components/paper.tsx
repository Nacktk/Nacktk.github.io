import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, fontFamily } from "../theme";

// Stop-motion: cards update at 12fps (30 / 2.5).
export const quantize = (frame: number) => Math.floor(frame / 2.5) * 2.5;

const SHADOW = "drop-shadow(0 12px 12px rgba(31,41,55,0.18))";

// Seeded torn-edge rectangle path.
export const tornPath = (w: number, h: number, seed: string, j = 7, step = 16) => {
  let k = 0;
  const r = () => random(`${seed}-${k++}`);
  const pts: [number, number][] = [];
  for (let x = 0; x < w; x += step) pts.push([x, r() * j]);
  for (let y = 0; y < h; y += step) pts.push([w - r() * j, y]);
  for (let x = w; x > 0; x -= step) pts.push([x, h - r() * j]);
  for (let y = h; y > 0; y -= step) pts.push([r() * j, y]);
  return "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L") + " Z";
};

type PaperProps = {
  w: number;
  h: number;
  seed: string;
  color?: string;
  shadow?: boolean;
  tail?: "left" | "right"; // speech-bubble tail at the bottom
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

export const TornPaper: React.FC<PaperProps> = ({ w, h, seed, color = C.paper, shadow = true, tail, style, children }) => {
  const tailPath =
    tail === "left"
      ? `M${w * 0.14},${h - 4} L${w * 0.08},${h + 58} L${w * 0.3},${h - 4} Z`
      : tail === "right"
        ? `M${w * 0.7},${h - 4} L${w * 0.92},${h + 58} L${w * 0.86},${h - 4} Z`
        : null;
  return (
    <div style={{ position: "relative", width: w, height: h, ...style }}>
      <svg
        width={w + 20}
        height={h + 80}
        viewBox={`-10 -10 ${w + 20} ${h + 80}`}
        style={{ position: "absolute", left: -10, top: -10, overflow: "visible", filter: shadow ? SHADOW : undefined }}
      >
        {/* white torn fibres behind coloured paper */}
        {color !== C.paper && <path d={tornPath(w, h, seed + "w", 5, 12)} fill="#FFFDF8" transform="translate(-3,-3) scale(1.006)" />}
        {tailPath && <path d={tailPath} fill={color} />}
        <path d={tornPath(w, h, seed)} fill={color} />
      </svg>
      <div style={{ position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
};

export const Tape: React.FC<{ x: number; y: number; rot: number; w?: number; seed: string; color?: string }> = ({
  x,
  y,
  rot,
  w = 150,
  seed,
  color = "rgba(255, 236, 190, 0.62)",
}) => {
  const h = 44;
  const zig = (side: number) =>
    Array.from({ length: 5 }, (_, i) => `${side + (random(`${seed}${side}${i}`) - 0.5) * 8}px ${(i / 4) * 100}%`);
  const clip = `polygon(${[...zig(0), ...zig(w).reverse()].join(",")})`;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        background: color,
        transform: `rotate(${rot}deg)`,
        clipPath: clip,
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.35)",
        zIndex: 5,
      }}
    />
  );
};

export type Enter = "none" | "left" | "right" | "bottom" | "drop" | "flip" | "pop";
type CardProps = {
  x: number; // centre
  y: number;
  rot: number;
  from?: Enter;
  delay?: number; // local frame when the card starts entering
  exitAt?: number; // local frame when the card is pulled out
  exitDir?: "up" | "left" | "right";
  jitter?: number; // px of stop-motion wobble
  seed: string;
  z?: number;
  children: React.ReactNode;
};

export const Card: React.FC<CardProps> = ({ x, y, rot, from = "left", delay = 0, exitAt, exitDir = "up", jitter = 0, seed, z = 1, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const qf = quantize(frame);
  if (from !== "none" && qf < delay) return null;
  const p =
    from === "none"
      ? 1
      : spring({ frame: qf - delay, fps, durationInFrames: 13, config: { damping: from === "pop" || from === "drop" ? 10 : 16, stiffness: 120 } });
  let dx = 0;
  let dy = 0;
  let r = rot;
  let scale = 1;
  let rotY = 0;
  if (from === "left") (dx = -1200 * (1 - p)), (r = rot - 12 * (1 - p));
  if (from === "right") (dx = 1200 * (1 - p)), (r = rot + 12 * (1 - p));
  if (from === "bottom") (dy = 1300 * (1 - p)), (r = rot + 8 * (1 - p));
  if (from === "drop") (dy = -260 * (1 - p)), (scale = 1 + 0.25 * (1 - p));
  if (from === "pop") scale = Math.max(0.01, p);
  if (from === "flip") (rotY = 90 * (1 - p)), (scale = 0.9 + 0.1 * p);

  if (exitAt !== undefined) {
    const e = interpolate(qf, [exitAt, exitAt + 12], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    });
    if (exitDir === "up") (dy -= 1500 * e), (r += 20 * e);
    if (exitDir === "left") (dx -= 1300 * e), (r -= 10 * e);
    if (exitDir === "right") (dx += 1300 * e), (r += 10 * e);
  }
  if (jitter) {
    const step = Math.floor(frame / 2.5);
    dx += (random(`${seed}jx${step}`) - 0.5) * 2 * jitter;
    dy += (random(`${seed}jy${step}`) - 0.5) * 2 * jitter;
    r += (random(`${seed}jr${step}`) - 0.5) * 0.5 * jitter;
  }
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) perspective(1400px) rotateY(${rotY}deg) rotate(${r}deg) scale(${scale})`,
      }}
    >
      {children}
    </div>
  );
};

// Text helpers
export const T: React.FC<{ size: number; weight?: 500 | 600; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  size,
  weight = 600,
  color = C.ink,
  style,
  children,
}) => (
  <div style={{ fontFamily, fontSize: size, fontWeight: weight, color, lineHeight: 1.45, ...style }}>{children}</div>
);
export const Hi: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.coral }) => (
  <span style={{ color }}>{children}</span>
);

// Marker-pen strokes (smooth 30fps, not quantised).
export const useDraw = (start: number, dur = 10) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
};

export const MarkerCircle: React.FC<{ w: number; h: number; progress: number; color?: string }> = ({ w, h, progress, color = C.coral }) => {
  const d = `M${w * 0.1},${h * 0.18} C${w * 0.42},${-h * 0.12} ${w * 1.05},${h * 0.0} ${w * 1.0},${h * 0.5} C${w * 0.96},${h * 1.02} ${w * 0.1},${h * 1.08} ${w * 0.02},${h * 0.55} C${-w * 0.03},${h * 0.2} ${w * 0.3},${h * 0.02} ${w * 0.55},${h * 0.04}`;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} opacity={0.9} />
    </svg>
  );
};

export const Tag: React.FC<{ text: string; bg: string; color?: string; size?: number; seed: string; style?: React.CSSProperties }> = ({
  text,
  bg,
  color = "#fff",
  size = 30,
  seed,
  style,
}) => {
  const w = Math.round(text.length * size * 0.62 + size * 1.2);
  const h = Math.round(size * 1.9);
  return (
    <TornPaper w={w} h={h} seed={seed} color={bg} style={style}>
      <T size={size} color={color} style={{ height: h, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" }}>
        {text}
      </T>
    </TornPaper>
  );
};

// Paper-cut icons
export const AiStar: React.FC<{ size: number; color?: string }> = ({ size, color = C.teal }) => {
  const s = size / 2;
  const star = (cx: number, cy: number, R: number) =>
    `M${cx},${cy - R} Q${cx + R * 0.16},${cy - R * 0.16} ${cx + R},${cy} Q${cx + R * 0.16},${cy + R * 0.16} ${cx},${cy + R} Q${cx - R * 0.16},${cy + R * 0.16} ${cx - R},${cy} Q${cx - R * 0.16},${cy - R * 0.16} ${cx},${cy - R} Z`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible", filter: SHADOW }}>
      <path d={star(s, s, s * 0.98)} fill="#FFFDF8" transform={`translate(-3,-2)`} />
      <path d={star(s, s, s * 0.92)} fill={color} />
      <path d={star(size * 0.86, size * 0.16, s * 0.28)} fill={C.coral} />
      <text x={s} y={s + size * 0.09} textAnchor="middle" fontFamily={fontFamily} fontWeight={600} fontSize={size * 0.24} fill="#fff">
        AI
      </text>
    </svg>
  );
};

export const Bulb: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 100 125" style={{ overflow: "visible", filter: SHADOW }}>
    <path d="M50,6 C24,6 10,26 12,46 C14,62 28,70 32,84 L68,84 C72,70 86,62 88,46 C90,26 76,6 50,6 Z" fill="#FFE28A" stroke="#FFFDF8" strokeWidth={4} />
    <rect x={32} y={88} width={36} height={10} rx={3} fill={C.inkSoft} />
    <rect x={35} y={101} width={30} height={10} rx={3} fill={C.inkSoft} />
    <path d="M40,60 L46,44 L54,44 L60,60" fill="none" stroke={C.coral} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

export const Person: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{ overflow: "visible", filter: SHADOW }}>
    <circle cx={50} cy={30} r={22} fill={C.coral} stroke="#FFFDF8" strokeWidth={4} />
    <path d="M12,116 C12,80 26,62 50,62 C74,62 88,80 88,116 Z" fill={C.teal} stroke="#FFFDF8" strokeWidth={4} />
  </svg>
);

export const Check: React.FC<{ size: number; color?: string }> = ({ size, color = C.teal }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
    <path d="M7,21 L16,30 L34,9" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
