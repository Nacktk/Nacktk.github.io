// Aligns public/words.json (edge-tts WordBoundary) to script.txt and writes src/timeline.gen.ts.
// Timings are taken verbatim from words.json; merges only affect how tokens are displayed.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const FPS = 30;

const script = fs.readFileSync(path.join(root, "script.txt"), "utf8").trim();
const words = JSON.parse(fs.readFileSync(path.join(root, "public/words.json"), "utf8"));
if (!Array.isArray(words) || words.length === 0) {
  console.error("words.json is empty — stop. Do not invent timings.");
  process.exit(1);
}

const audioSec = Number(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(root, "public/voice.mp3")])
    .toString()
    .trim(),
);
const durationInFrames = Math.ceil((audioSec + 0.5) * FPS);

// Normalised script (no whitespace) with a map back to original indices.
const normToOrig = [];
let norm = "";
for (let i = 0; i < script.length; i++) {
  if (!/\s/.test(script[i])) {
    normToOrig.push(i);
    norm += script[i];
  }
}

// 1) Map every token to a span of the normalised script.
const tokens = [];
let ptr = 0;
const unmatched = [];
for (const w of words) {
  const t = w.text.replace(/\s+/g, "");
  let idx = t ? norm.indexOf(t, ptr) : -1;
  if (idx !== -1 && idx - ptr > 12) idx = -1; // too far ahead: treat as not found
  if (idx === -1) {
    unmatched.push(w.text);
    tokens.push({ ...w, a: ptr, b: ptr });
  } else {
    tokens.push({ ...w, a: idx, b: idx + t.length });
    ptr = idx + t.length;
  }
}
// Characters not covered by any token (e.g. "ฯ") are attached to the preceding token for display.
for (let i = 0; i < tokens.length; i++) {
  const nextA = i + 1 < tokens.length ? tokens[i + 1].a : norm.length;
  if (tokens[i].b < nextA) tokens[i].b = nextA;
}

// 2) Display-only merges: a token that is only combining marks / 1 char, or has no span,
//    is shown together with its neighbour. Timings are untouched (the unit starts at the
//    first token's start and the highlight simply covers both).
const isThai = (s) => /[฀-๿]/.test(s);
const units = [];
const merges = [];
for (const tk of tokens) {
  const text = norm.slice(tk.a, tk.b);
  const prev = units[units.length - 1];
  const bare = text.replace(/[ัิ-ฺ็-๎]/g, "");
  const tiny = text.length === 0 || (isThai(text) && bare.length <= 1);
  if (prev && tiny && tk.a === prev.b) {
    merges.push(`"${prev.text}" + "${text || tk.text}"`);
    prev.text += text;
    prev.b = tk.b;
    prev.end = Math.max(prev.end, tk.end);
    continue;
  }
  units.push({ text, a: tk.a, b: tk.b, start: tk.start, end: tk.end });
}

const tokenStartAt = (normIdx) => {
  const u = units.find((x) => normIdx >= x.a && normIdx < x.b) ?? units.find((x) => x.a >= normIdx);
  return u.start;
};
let searchFrom = 0;
const cue = (phrase, { advance = true } = {}) => {
  const p = phrase.replace(/\s+/g, "");
  const idx = norm.indexOf(p, searchFrom);
  if (idx === -1) throw new Error(`Trigger phrase not found: ${phrase}`);
  if (advance) searchFrom = idx;
  return Math.round(tokenStartAt(idx) * FPS);
};

// 3) Scenes (storyboard trigger phrases) + in-scene cues.
const triggers = [
  "เมื่อวานเรา", "งานวิจัยของ", "พบว่าคำถามจาก", "ทีมวิจัยยกตัวอย่าง", "เราไม่ต้องพิมพ์", "ก่อนแก้",
  "หลังแก้", "สูตรที่เราสรุปเอง", "แล้วถามปิดท้าย", "แต่ระวังนะคะ", "ใช้ AI ช่วย", "เซฟคลิปนี้ไว้",
];
const sceneStarts = [];
const cues = {};
const sub = (key, phrase) => (cues[key] = cue(phrase, { advance: false }));
for (const [i, t] of triggers.entries()) {
  sceneStarts.push(i === 0 ? 0 : cue(t));
  const n = i + 1;
  if (n === 1) sub("s1Fix", "แก้คำถาม");
  if (n === 3) sub("s3Less", "น้อยกว่า");
  if (n === 4) {
    ["ครอบครัว", "ของใช้", "การจ่ายเงิน", "กลยุทธ์", "คริปโต", "การเติบโต"].forEach((w, k) => sub(`s4w${k}`, w));
  }
  if (n === 7) {
    sub("s7l0", "ฉันอายุ");
    sub("s7l1", "อยากมีเงินเกษียณ");
    sub("s7l2", "รับขึ้นลง");
  }
  if (n === 8) {
    sub("s8n0", "สถานการณ์");
    sub("s8n1", "เป้าหมายกับ");
    sub("s8n2", "และความเสี่ยง");
    sub("s8n3", "ไม่ต้องใส่ชื่อ");
  }
  if (n === 9) sub("s9answer", "อย่างเงินสำรอง");
  if (n === 11) {
    sub("s11a", "ให้เข้าใจ");
    sub("s11b", "ตัดสินใจเอง");
  }
}

// 4) Subtitle pages: script chunks (split on spaces), grouped up to MAX chars, never across lines
//    of the original script (sentences end where the next storyboard line starts).
const MAX = 30;
const visibleLen = (s) => s.replace(/[ัิ-ฺ็-๎]/g, "").length;
const lineStartsNorm = new Set();
{
  const lines = fs.readFileSync(path.join(root, "script.lines.txt"), "utf8").split("\n").filter(Boolean);
  let n = 0;
  for (const l of lines) {
    lineStartsNorm.add(n);
    n += l.replace(/\s+/g, "").length;
  }
}
const chunks = [];
{
  let n = 0;
  for (const c of script.split(/\s+/)) {
    chunks.push({ a: n, b: n + c.length });
    n += c.length;
  }
}
const pages = [];
let cur = null;
for (const c of chunks) {
  const len = visibleLen(norm.slice(c.a, c.b));
  if (!cur || lineStartsNorm.has(c.a) || cur.len + 1 + len > MAX) {
    cur = { a: c.a, b: c.b, len, breaks: [] };
    pages.push(cur);
  } else {
    cur.breaks.push(c.a);
    cur.b = c.b;
    cur.len += 1 + len;
  }
}
const subtitlePages = pages.map((p) => {
  const us = units.filter((u) => u.a >= p.a && u.a < p.b);
  return {
    // Each unit: display text (from the script) + timings. A space is shown before a unit
    // that starts a new script chunk.
    units: us.map((u) => ({
      text: norm.slice(u.a, Math.min(u.b, p.b)),
      space: p.breaks.includes(u.a),
      start: Math.round(u.start * FPS),
      end: Math.round(u.end * FPS),
    })),
    start: us.length ? Math.round(us[0].start * FPS) : 0,
  };
});
for (let i = 0; i < subtitlePages.length; i++) {
  subtitlePages[i].end = i + 1 < subtitlePages.length ? subtitlePages[i + 1].start : durationInFrames;
}

const out = {
  fps: FPS,
  audioSec,
  durationInFrames,
  sceneStarts,
  cues,
  subtitlePages,
};
fs.writeFileSync(
  path.join(root, "src/timeline.gen.ts"),
  `// AUTO-GENERATED by scripts/build-timeline.mjs from public/words.json — do not edit.\nimport type { Timeline } from "./types";\n\nexport const timeline: Timeline = ${JSON.stringify(out, null, 1)};\n`,
);

console.log(`audio ${audioSec.toFixed(3)}s → video ${(durationInFrames / FPS).toFixed(3)}s (${durationInFrames} frames)`);
console.log(`tokens ${words.length}, display units ${units.length}, pages ${subtitlePages.length}`);
console.log("scene starts (s):", sceneStarts.map((f) => (f / FPS).toFixed(2)).join(", "));
console.log("display-only merges:", merges.length ? merges.join(", ") : "none");
if (unmatched.length) console.log("tokens not found in script (kept, timings unchanged):", unmatched.join(" | "));
fs.writeFileSync(path.join(root, "out/timeline-report.json"), JSON.stringify({ merges, unmatched, sceneStarts, cues }, null, 1));
