import { getInfo, loadFont } from "@remotion/google-fonts/BaiJamjuree";
import { continueRender, delayRender, staticFile } from "remotion";

// Default: @remotion/google-fonts. With REMOTION_LOCAL_FONTS=1 the same Google files are read from
// public/fonts (see scripts/fetch-fonts.mjs) for browsers that cannot reach fonts.gstatic.com.
const loadLocal = () => {
  const family = "Bai Jamjuree";
  const ranges = getInfo().unicodeRanges as Record<string, string>;
  const handle = delayRender("Loading local Bai Jamjuree");
  Promise.all(
    ["500", "600"].flatMap((w) =>
      ["thai", "latin"].map((sub) =>
        new FontFace(family, `url(${staticFile(`fonts/BaiJamjuree-${w}-${sub}.woff2`)}) format("woff2")`, {
          weight: w,
          unicodeRange: ranges[sub],
        })
          .load()
          .then((f) => document.fonts.add(f)),
      ),
    ),
  ).then(() => continueRender(handle));
  return family;
};

export const fontFamily =
  process.env.REMOTION_LOCAL_FONTS === "1"
    ? loadLocal()
    : loadFont("normal", { weights: ["500", "600"], subsets: ["thai", "latin"] }).fontFamily;

export const C = {
  bg: "#FFF8EE",
  teal: "#0F766E",
  coral: "#F97362",
  ink: "#1F2937",
  line: "#CBD5E1",
  paper: "#FFFFFF",
  paperDark: "#F3E6CF", // ครีมเข้ม
  inkSoft: "#4B5563",
};

export const W = 1080;
export const H = 1920;
// Safe zone: top 220, bottom 380, right 140 (left margin 60 by convention).
export const SAFE = { top: 220, bottom: H - 380, left: 60, right: W - 140 };
export const CENTER_X = (SAFE.left + SAFE.right) / 2; // 500

export const CHANNEL_NAME = "ชื่อช่อง"; // ใส่ชื่อช่องจริงเมื่อได้รับ
export const SOURCE_LINE = "ที่มา: MIT Sloan (สหรัฐฯ), 21 พ.ค. 2026 · ผลจากแบบจำลอง";
export const EXIT_FRAMES = 12;
export const EXIT_LEAD = 6;
