import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { C, CHANNEL_NAME, SAFE, SOURCE_LINE, fontFamily } from "../theme";
import type { SubPage } from "../types";
import { T, TornPaper, tornPath } from "./paper";

// Cream background + faint paper noise + static grey paper scraps.
export const Background: React.FC = () => {
  const scraps = Array.from({ length: 16 }, (_, i) => {
    const side = i % 2 === 0;
    return {
      x: side ? 10 + random(`sx${i}`) * 60 : 950 + random(`sx${i}`) * 100,
      y: 120 + random(`sy${i}`) * 1700,
      w: 26 + random(`sw${i}`) * 46,
      h: 14 + random(`sh${i}`) * 26,
      r: random(`sr${i}`) * 360,
    };
  });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.04 }}>
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>
      <svg width="100%" height="100%" style={{ position: "absolute" }}>
        {scraps.map((s, i) => (
          <path key={i} d={tornPath(s.w, s.h, `scrap${i}`, 4, 8)} fill={C.line} opacity={0.75} transform={`translate(${s.x},${s.y}) rotate(${s.r})`} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const Logo: React.FC = () => (
  <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top + 2 }}>
    <TornPaper w={150} h={40} seed="logo" color={C.teal} shadow={false}>
      <T size={22} color="#fff" style={{ lineHeight: "40px", textAlign: "center" }}>
        {CHANNEL_NAME}
      </T>
    </TornPaper>
  </div>
);

// Word-by-word subtitles on a white torn strip at the top (smooth 30fps).
const STRIP = { left: 48, top: 274, w: 880, h: 206 };
export const Subtitles: React.FC<{ pages: SubPage[] }> = ({ pages }) => {
  const frame = useCurrentFrame();
  const page = pages.find((p) => frame >= p.start && frame < p.end);
  return (
    <div style={{ position: "absolute", left: STRIP.left, top: STRIP.top, transform: "rotate(-0.8deg)", zIndex: 50 }}>
      <TornPaper w={STRIP.w} h={STRIP.h} seed="substrip" color={C.paper}>
        <div
          style={{
            height: "100%",
            padding: "0 40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          {page && (
            <div style={{ fontFamily, fontWeight: 500, fontSize: 60, lineHeight: 1.5, color: C.ink, maxWidth: STRIP.w - 80 }}>
              {page.units.map((u, i) => {
                const next = page.units[i + 1]?.start ?? page.end;
                const active = frame >= u.start && frame < next;
                return (
                  <React.Fragment key={i}>
                    {u.space ? " " : null}
                    <Word text={u.text} active={active} since={frame - u.start} />
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>
      </TornPaper>
    </div>
  );
};

const Word: React.FC<{ text: string; active: boolean; since: number }> = ({ text, active, since }) => {
  const draw = active ? interpolate(since, [0, 5], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }) : 0;
  return (
    <span style={{ position: "relative", color: active ? C.coral : C.ink, whiteSpace: "nowrap" }}>
      {text}
      {active && (
        <svg
          viewBox="0 0 100 10"
          preserveAspectRatio="none"
          style={{ position: "absolute", left: "-2%", width: "104%", bottom: -2, height: 14, overflow: "visible" }}
        >
          <path
            d="M2,6 C30,3 60,8 98,4"
            fill="none"
            stroke={C.coral}
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.55}
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
        </svg>
      )}
    </span>
  );
};

// Footer: per-scene captions, source line, permanent disclaimer.
export const Footer: React.FC<{ source: boolean; caption?: string }> = ({ source, caption }) => (
  <>
    {caption && (
      <div style={{ position: "absolute", left: SAFE.left, width: SAFE.right - SAFE.left, top: 1362, zIndex: 40 }}>
        <T size={26} weight={500} color={C.inkSoft} style={{ lineHeight: 1.35 }}>
          {caption}
        </T>
      </div>
    )}
    {source && (
      <div style={{ position: "absolute", left: SAFE.left, width: SAFE.right - SAFE.left, top: 1446, zIndex: 40 }}>
        <T size={28} weight={500} color={C.inkSoft} style={{ lineHeight: 1.3 }}>
          {SOURCE_LINE}
        </T>
      </div>
    )}
    <div style={{ position: "absolute", left: SAFE.left, top: 1494, zIndex: 40 }}>
      <T size={26} weight={500} color={C.inkSoft} style={{ lineHeight: 1.3, opacity: 0.9 }}>
        ไม่ใช่คำแนะนำการลงทุน
      </T>
    </div>
  </>
);

