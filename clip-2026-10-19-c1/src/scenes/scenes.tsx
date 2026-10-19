import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AiStar, Bulb, Card, Check, Enter, Hi, MarkerCircle, Person, T, Tag, Tape, TornPaper, quantize, useDraw } from "../components/paper";
import { C, CENTER_X } from "../theme";

export type SceneProps = {
  exitAt?: number; // local frame the cards are pulled out (undefined = last scene)
  cue: (key: string) => number; // in-scene cue, local frames
};

const center: React.CSSProperties = {
  height: "100%",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
};

const NW: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: "nowrap" }}>{children}</span>;

// Torn label holding the scene's on-screen text.
const Headline: React.FC<{
  w?: number;
  h: number;
  y?: number;
  rot?: number;
  from?: Enter;
  delay?: number;
  exitAt?: number;
  exitDir?: "up" | "left" | "right";
  seed: string;
  color?: string;
  children: React.ReactNode;
}> = ({ w = 820, h, y = 600, rot = -1.5, from = "left", delay = 0, exitAt, exitDir, seed, color = C.paperDark, children }) => (
  <Card x={CENTER_X} y={y} rot={rot} from={from} delay={delay} exitAt={exitAt} exitDir={exitDir} seed={seed} z={10}>
    <TornPaper w={w} h={h} seed={seed} color={color}>
      <div style={center}>{children}</div>
    </TornPaper>
    <Tape x={w / 2} y={0} rot={-4} seed={seed + "t"} />
  </Card>
);

// 1 ─ "เมื่อวานเรา": hook. First frame is fully composed (no entrance).
export const Scene1: React.FC<SceneProps & { hideHeadline?: boolean; circleDone?: boolean }> = ({ exitAt, cue, hideHeadline, circleDone }) => {
  const circle = useDraw(cue("s1Fix"), 12);
  return (
    <>
      {!hideHeadline && (
        <Headline h={230} y={640} from="none" exitAt={exitAt} seed="h1">
          <T size={58}>ถาม AI เรื่องเงิน</T>
          <div style={{ position: "relative", display: "inline-block" }}>
            <T size={84}>
              <span style={{ position: "relative", display: "inline-block", padding: "0 10px" }}>
                แก้คำถาม
                <MarkerCircle w={360} h={120} progress={circleDone ? 1 : circle} />
              </span>
              <Hi>ก่อน!</Hi>
            </T>
          </div>
        </Headline>
      )}
      <Card x={CENTER_X} y={1090} rot={2} from="none" exitAt={exitAt} seed="base1">
        <TornPaper w={800} h={560} seed="base1" color={C.paper} />
        <Tape x={60} y={20} rot={-35} seed="b1a" />
        <Tape x={740} y={540} rot={-35} seed="b1b" />
      </Card>
      <Card x={CENTER_X - 30} y={1080} rot={-4} from="none" exitAt={exitAt} jitter={2.5} seed="bub1" z={2}>
        <TornPaper w={600} h={250} seed="bub1" color={C.paperDark} tail="left">
          <div style={center}>
            <T size={70}>ควรออมยังไงดี?</T>
          </div>
        </TornPaper>
        <Tape x={540} y={10} rot={28} seed="bub1t" />
      </Card>
      <Card x={790} y={880} rot={10} from="none" exitAt={exitAt} jitter={2} seed="star1" z={3}>
        <AiStar size={190} />
      </Card>
    </>
  );
};

// 2 ─ "งานวิจัยของ": source label + 1,000 question bubbles flowing into the model box.
export const Scene2: React.FC<SceneProps> = ({ exitAt }) => {
  const frame = useCurrentFrame();
  const qf = quantize(frame);
  const N = 9;
  return (
    <>
      <Headline h={180} y={615} from="left" exitAt={exitAt} seed="h2">
        <T size={40} color={C.coral}>
          งานวิจัยสหรัฐฯ
        </T>
        <T size={52}>MIT Sloan · สหรัฐฯ · พ.ค. 2026</T>
      </Headline>
      <Card x={680} y={860} rot={3} from="right" delay={6} exitAt={exitAt} seed="c2">
        <TornPaper w={420} h={190} seed="c2" color={C.paper}>
          <div style={center}>
            <T size={40}>คำถามจริง</T>
            <T size={64} color={C.coral}>
              1,000 คน
            </T>
          </div>
        </TornPaper>
        <Tape x={30} y={20} rot={-30} seed="c2t" w={110} />
      </Card>
      {/* small bubbles: a stack on the left, then one by one into the box (step motion) */}
      {Array.from({ length: N }, (_, i) => {
        const t0 = 16 + i * 7.5;
        const p = interpolate(qf, [t0, t0 + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const sx = 230 + (i % 3) * 14;
        const sy = 880 - i * 16;
        const tx = 470 + (i % 3) * 40;
        const ty = 1190;
        const x = sx + (tx - sx) * p;
        const y = sy + (ty - sy) * p - Math.sin(p * Math.PI) * 140;
        if (p >= 1) return null;
        return (
          <Card key={i} x={x} y={y} rot={-8 + (i % 4) * 5} from="pop" delay={4 + i} exitAt={exitAt} seed={`sb${i}`} z={3}>
            <TornPaper w={150} h={80} seed={`sb${i}`} color={i % 2 ? C.paper : C.paperDark} tail={i % 2 ? "right" : "left"}>
              <div style={center}>
                <T size={36} color={C.inkSoft}>
                  ?
                </T>
              </div>
            </TornPaper>
          </Card>
        );
      })}
      <Card x={CENTER_X + 20} y={1250} rot={-2} from="bottom" delay={4} exitAt={exitAt} seed="box2" z={4}>
        <TornPaper w={640} h={190} seed="box2" color={C.teal}>
          <div style={center}>
            <T size={50} color="#fff">
              แบบจำลองชีวิตการเงิน
            </T>
          </div>
        </TornPaper>
        <Tape x={600} y={10} rot={30} seed="box2t" w={120} />
      </Card>
    </>
  );
};

// 3 ─ "พบว่าคำถามจาก": two paper bars; the gap is taped in coral and blinks twice.
export const Scene3: React.FC<SceneProps> = ({ exitAt, cue }) => {
  const frame = useCurrentFrame();
  const qf = quantize(frame);
  const FULL = 440;
  const grow = (d: number) => interpolate(qf, [d, d + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hA = Math.max(8, FULL * grow(6));
  const hB = Math.max(8, FULL * (1 - 0.0571) * grow(10));
  const blinkT = qf - cue("s3Less");
  const blinkOn = blinkT >= 0 && blinkT < 20 ? Math.floor(blinkT / 5) % 2 === 0 : false;
  const base = 1240;
  const gapH = FULL * 0.0571;
  return (
    <>
      <Headline h={220} y={640} from="right" exitAt={exitAt} seed="h3" rot={1.5}>
        <T size={56}>
          น้อยกว่าเกือบ <Hi>$100,000</Hi>
        </T>
        <T size={44} weight={500}>
          ตอนอายุ 60 (ในแบบจำลอง)
        </T>
      </Headline>
      {[
        { x: 330, h: hA, color: C.inkSoft, label: ["เคยถาม AI", "เรื่องเงิน"], seed: "barA" },
        { x: 670, h: hB, color: C.line, label: ["ไม่เคยถาม", ""], seed: "barB" },
      ].map((b, i) => (
        <Card key={i} x={b.x} y={base - b.h / 2} rot={i ? 1 : -1} from="none" exitAt={exitAt} seed={b.seed}>
          <TornPaper w={210} h={b.h} seed={b.seed} color={b.color} />
        </Card>
      ))}
      {/* the missing piece on the "never asked" bar */}
      {hB >= FULL * (1 - 0.0571) - 1 && (
        <Card x={670} y={base - FULL + gapH / 2} rot={-3} from="none" exitAt={exitAt} seed="gap3" z={3}>
          <div
            style={{
              width: 250,
              height: Math.max(gapH, 26),
              background: blinkOn ? C.coral : "rgba(249,115,98,0.55)",
              border: `3px dashed ${C.coral}`,
            }}
          />
          <div style={{ position: "absolute", left: 262, top: -18, whiteSpace: "nowrap" }}>
            <T size={34} color={C.coral}>
              −5.71%
            </T>
          </div>
        </Card>
      )}
      <Card x={CENTER_X} y={base + 4} rot={0} from="none" exitAt={exitAt} seed="axis3">
        <div style={{ width: 640, height: 6, background: C.ink, borderRadius: 3 }} />
      </Card>
      {[
        { x: 330, t: "เคยถาม AI เรื่องเงิน" },
        { x: 670, t: "ไม่เคยถาม" },
      ].map((l, i) => (
        <Card key={i} x={l.x} y={base + 52} rot={0} from="none" exitAt={exitAt} seed={`l3${i}`}>
          <T size={32} weight={500} style={{ whiteSpace: "nowrap" }}>
            {l.t}
          </T>
        </Card>
      ))}
    </>
  );
};

// 4 ─ "ทีมวิจัยยกตัวอย่าง": two note columns, word chips drop in on cue.
export const Scene4: React.FC<SceneProps> = ({ exitAt, cue }) => {
  const cols = [
    { x: 285, rot: -3, title: "คำที่ผู้หญิงใช้บ่อย", words: [["family", "ครอบครัว"], ["grocery", "ของใช้"], ["pay", "การจ่ายเงิน"]], dir: "left" as const, k: 0 },
    { x: 705, rot: 2.5, title: "คำที่ผู้ชายใช้บ่อย", words: [["strategy", "กลยุทธ์"], ["crypto", "คริปโต"], ["growth", "การเติบโต"]], dir: "right" as const, k: 3 },
  ];
  return (
    <>
      <Headline h={130} y={580} from="left" exitAt={exitAt} seed="h4" rot={-1}>
        <T size={64}>
          คำที่ใช้ <Hi>ต่างกัน</Hi>
        </T>
      </Headline>
      {cols.map((c) => (
        <React.Fragment key={c.k}>
          <Card x={c.x} y={1030} rot={c.rot} from={c.dir} delay={c.k ? 4 : 0} exitAt={exitAt} exitDir={c.dir} seed={`col${c.k}`}>
            <TornPaper w={390} h={620} seed={`col${c.k}`} color={C.paperDark}>
              <T size={36} style={{ textAlign: "center", marginTop: 28 }}>
                {c.title}
              </T>
            </TornPaper>
            <Tape x={195} y={0} rot={c.rot * 2} seed={`col${c.k}t`} />
          </Card>
          {c.words.map(([en, th], i) => (
            <Card
              key={en}
              x={c.x + (i % 2 ? 12 : -10)}
              y={880 + i * 165}
              rot={(i % 2 ? 4 : -4) + c.rot / 2}
              from="drop"
              delay={cue(`s4w${c.k + i}`)}
              exitAt={exitAt}
              exitDir={c.dir}
              seed={`w${c.k}${i}`}
              z={2}
            >
              <TornPaper w={310} h={135} seed={`w${c.k}${i}`} color={C.paper}>
                <div style={center}>
                  <T size={48} style={{ lineHeight: 1.2 }}>
                    {en}
                  </T>
                  <T size={30} weight={500} color={C.inkSoft} style={{ lineHeight: 1.4 }}>
                    {th}
                  </T>
                </div>
              </TornPaper>
            </Card>
          ))}
        </React.Fragment>
      ))}
    </>
  );
};

// 5 ─ "เราไม่ต้องพิมพ์": the opinion card flips in.
export const Scene5: React.FC<SceneProps> = ({ exitAt }) => {
  const underline = useDraw(14, 10);
  return (
    <>
      <Headline h={130} y={580} from="right" exitAt={exitAt} seed="h5" rot={1}>
        <T size={64}>
          ให้ข้อมูล<Hi>ครบขึ้น</Hi>
        </T>
      </Headline>
      <Card x={CENTER_X} y={1030} rot={3} from="flip" exitAt={exitAt} seed="c5">
        <TornPaper w={760} h={560} seed="c5" color={C.paper}>
          <div style={center}>
            <T size={52} weight={500} color={C.inkSoft}>
              ไม่ต้องพิมพ์เหมือนใคร
            </T>
            <T size={80} color={C.coral} style={{ lineHeight: 1.2, margin: "10px 0" }}>
              ↓
            </T>
            <div style={{ position: "relative", display: "inline-block" }}>
              <T size={84}>
                ให้ข้อมูล<Hi>ครบ</Hi>
              </T>
              <svg width="100%" height={20} viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -4, overflow: "visible" }}>
                <path d="M2,6 C30,2 60,9 98,4" fill="none" stroke={C.coral} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - underline} opacity={0.75} />
              </svg>
            </div>
          </div>
        </TornPaper>
        <Tape x={40} y={20} rot={-38} seed="c5a" />
        <Tape x={720} y={20} rot={38} seed="c5b" />
      </Card>
    </>
  );
};

// 6+7 ─ "ก่อนแก้" then "หลังแก้": the after card is stuck over half of the before card.
export const SceneBeforeAfter: React.FC<SceneProps & { afterAt: number }> = ({ exitAt, cue, afterAt }) => {
  const lines = [
    { k: "s7l0", el: <><NW>ฉันอายุ <Hi>30</Hi> รายได้ประจำ</NW> <NW>มีเงินสำรองแล้ว</NW></> },
    { k: "s7l1", el: <NW>อยากมีเงินเกษียณตอน <Hi>60</Hi></NW> },
    { k: "s7l2", el: <><NW>รับขึ้นลงได้ปานกลาง</NW> <NW>ควรแบ่งออมกับลงทุนยังไง?</NW></> },
  ];
  const frame = useCurrentFrame();
  const qf = quantize(frame);
  return (
    <>
      <Card x={CENTER_X - 40} y={720} rot={-5} from="left" exitAt={exitAt} seed="before" z={1}>
        <TornPaper w={700} h={250} seed="before" color={C.paperDark} tail="left">
          <div style={{ ...center, paddingTop: 34 }}>
            <T size={50}>เงินเดือนไม่ค่อยพอ</T>
            <T size={50}>ควรออมยังไงดี?</T>
          </div>
        </TornPaper>
        <div style={{ position: "absolute", left: -18, top: -44, transform: "rotate(-6deg)" }}>
          <Tag text="ก่อน" bg={C.coral} size={52} seed="tagBefore" />
        </div>
      </Card>
      <Card x={CENTER_X + 20} y={1105} rot={4} from="right" delay={afterAt} exitAt={exitAt} seed="after" z={2}>
        <TornPaper w={800} h={560} seed="after" color={C.paper} tail="right">
          <div style={{ padding: "70px 50px 0 50px", display: "flex", flexDirection: "column", gap: 18 }}>
            {lines.map((l) =>
              qf >= cue(l.k) ? (
                <div key={l.k} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div style={{ marginTop: 12 }}>
                    <Check size={40} />
                  </div>
                  <T size={44} style={{ lineHeight: 1.45 }}>
                    {l.el}
                  </T>
                </div>
              ) : null,
            )}
          </div>
        </TornPaper>
        <div style={{ position: "absolute", right: -16, top: -48, transform: "rotate(5deg)" }}>
          <Tag text="หลัง" bg={C.teal} size={52} seed="tagAfter" />
        </div>
        <div style={{ position: "absolute", right: 24, bottom: 18, transform: "rotate(-3deg)" }}>
          <Tag text="ตัวอย่างสมมติ" bg={C.ink} size={28} seed="tagExample" />
        </div>
        <Tape x={70} y={8} rot={-30} seed="aftert" />
      </Card>
    </>
  );
};

// 8 ─ "สูตรที่เราสรุปเอง": three notes stuck on in sequence (channel's formula).
export const Scene8: React.FC<SceneProps> = ({ exitAt, cue }) => {
  const frame = useCurrentFrame();
  const notes = [
    { k: "s8n0", n: "①", t: "สถานการณ์", rot: -2 },
    { k: "s8n1", n: "②", t: "เป้าหมาย + ระยะเวลา", rot: 1.5 },
    { k: "s8n2", n: "③", t: "ความเสี่ยงที่รับได้", rot: -1 },
  ];
  return (
    <>
      <Headline h={120} y={570} w={600} from="left" exitAt={exitAt} seed="h8" rot={-2}>
        <T size={60}>
          สูตร <Hi>3</Hi> บรรทัด
        </T>
      </Headline>
      <Card x={700} y={680} rot={4} from="pop" delay={4} exitAt={exitAt} seed="tag8" z={11}>
        <Tag text="สูตรของช่อง ไม่ใช่ผลวิจัย" bg={C.ink} size={30} seed="tag8" />
      </Card>
      {notes.map((n, i) => {
        const at = cue(n.k);
        return (
          <Card key={n.k} x={CENTER_X + (i % 2 ? 20 : -20)} y={830 + i * 170} rot={n.rot} from="left" delay={at} exitAt={exitAt} seed={`n8${i}`}>
            <TornPaper w={720} h={140} seed={`n8${i}`} color={i % 2 ? C.paper : C.paperDark}>
              <div style={{ ...center, flexDirection: "row", gap: 18 }}>
                <T size={56} color={C.coral}>
                  {n.n}
                </T>
                <T size={52}>{n.t}</T>
              </div>
            </TornPaper>
            {frame >= at + 6 && <Tape x={i % 2 ? 690 : 30} y={14} rot={i % 2 ? 35 : -35} seed={`n8t${i}`} w={120} />}
          </Card>
        );
      })}
      <Card x={CENTER_X} y={1340} rot={-1.5} from="bottom" delay={cue("s8n3")} exitAt={exitAt} seed="noname">
        <Tag text="✕ ไม่ต้องใส่ชื่อ/เลขบัญชี" bg={C.coral} size={36} seed="noname" />
      </Card>
    </>
  );
};

// 9 ─ "แล้วถามปิดท้าย": closing question + AI's answer patch.
export const Scene9: React.FC<SceneProps> = ({ exitAt, cue }) => (
  <>
    <Headline h={130} y={580} from="right" exitAt={exitAt} seed="h9" rot={1}>
      <T size={54}>
        + ถามว่า “<Hi>ลืมถามอะไรไหม?</Hi>”
      </T>
    </Headline>
    <Card x={CENTER_X + 30} y={850} rot={2} from="pop" delay={3} exitAt={exitAt} seed="q9">
      <TornPaper w={760} h={230} seed="q9" color={C.paperDark} tail="right">
        <div style={center}>
          <T size={48}>มีอะไรที่ฉันควรรู้</T>
          <T size={48}>แต่ยังไม่ได้ถามไหม?</T>
        </div>
      </TornPaper>
    </Card>
    <Card x={CENTER_X - 20} y={1170} rot={-2.5} from="pop" delay={15} exitAt={exitAt} seed="a9">
      <TornPaper w={760} h={230} seed="a9" color={C.paper} tail="left">
        <div style={{ ...center, flexDirection: "row", gap: 26, padding: "0 40px" }}>
          <AiStar size={110} />
          <T size={40} weight={500} style={{ textAlign: "left" }}>
            AI มักพูดถึงเรื่อง
            <br />
            ที่เราไม่ได้ถาม
          </T>
        </div>
      </TornPaper>
    </Card>
    <Card x={CENTER_X + 120} y={1300} rot={-6} from="drop" delay={cue("s9answer")} exitAt={exitAt} seed="ans9" z={3}>
      <Tag text="เงินสำรองที่ใช้ได้ทันที" bg={C.coral} size={40} seed="ans9" />
      <Tape x={20} y={6} rot={-40} seed="ans9t" w={100} />
    </Card>
  </>
);

// 10 ─ "แต่ระวังนะคะ": paper pie whose pieces don't fit + warning sticker.
export const Scene10: React.FC<SceneProps> = ({ exitAt }) => {
  const R = 220;
  const slices = [
    { a0: 0, a1: 120, color: C.teal, off: [18, -10] },
    { a0: 120, a1: 200, color: C.coral, off: [-14, 22] },
    { a0: 200, a1: 290, color: C.line, off: [-24, -6] },
    { a0: 290, a1: 360, color: C.paperDark, off: [10, -26] },
  ];
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [R + R * Math.cos(((a - 90) * Math.PI) / 180), R + R * Math.sin(((a - 90) * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M${R},${R} L${x0},${y0} A${R},${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1} Z`;
  };
  return (
    <>
      <Headline h={210} y={630} from="left" exitAt={exitAt} seed="h10" rot={-1.5}>
        <T size={52}>AI ยังพลาดเรื่อง</T>
        <T size={60} color={C.coral}>
          ปรับสัดส่วนพอร์ต
        </T>
      </Headline>
      {slices.map((s, i) => (
        <Card key={i} x={CENTER_X - 40 + s.off[0]} y={1060 + s.off[1]} rot={(i % 2 ? 4 : -5) + i} from="bottom" delay={2 + i * 2.5} exitAt={exitAt} jitter={3} seed={`pie${i}`}>
          <svg width={R * 2} height={R * 2} style={{ overflow: "visible", filter: "drop-shadow(0 12px 12px rgba(31,41,55,0.18))" }}>
            <path d={arc(s.a0, s.a1)} fill={s.color} stroke="#FFFDF8" strokeWidth={6} strokeLinejoin="round" />
          </svg>
        </Card>
      ))}
      <Card x={790} y={860} rot={10} from="pop" delay={14} exitAt={exitAt} jitter={1.5} seed="warn" z={3}>
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: "50%",
            background: C.coral,
            border: "6px solid #FFFDF8",
            boxShadow: "0 12px 24px rgba(31,41,55,0.18)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <T size={100} color="#fff" style={{ lineHeight: 1 }}>
            !
          </T>
        </div>
      </Card>
    </>
  );
};

// 11 ─ "ใช้ AI ช่วย": AI → understanding → you decide (pen-drawn arrows).
export const Scene11: React.FC<SceneProps> = ({ exitAt, cue }) => {
  const a1 = useDraw(cue("s11a") - 4, 12);
  const a2 = useDraw(cue("s11b") - 4, 12);
  const frame = useCurrentFrame();
  const exitE = exitAt === undefined ? 0 : interpolate(frame, [exitAt, exitAt + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Headline h={210} y={630} from="right" exitAt={exitAt} seed="h11" rot={1.2}>
        <T size={54}>AI ช่วยให้เข้าใจ</T>
        <T size={60}>
          เรา<Hi>ตัดสินใจเอง</Hi>
        </T>
      </Headline>
      <Card x={190} y={950} rot={-6} from="left" delay={2} exitAt={exitAt} seed="i11a">
        <AiStar size={190} />
      </Card>
      <Card x={490} y={1040} rot={4} from="pop" delay={8} exitAt={exitAt} seed="i11b">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Bulb size={150} />
          <T size={36} weight={500}>
            เข้าใจ
          </T>
        </div>
      </Card>
      <Card x={790} y={1180} rot={-3} from="pop" delay={Math.max(10, cue("s11b") - 6)} exitAt={exitAt} seed="i11c">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Person size={150} />
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Check size={38} />
            <T size={36}>ตัดสินใจเอง</T>
          </div>
        </div>
      </Card>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - exitE }}>
        {[
          { d: "M280,960 C340,930 380,960 410,990", p: a1 },
          { d: "M580,1070 C650,1080 690,1110 715,1150", p: a2 },
        ].map((ar, i) => (
          <g key={i} fill="none" stroke={C.coral} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
            <path d={ar.d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ar.p} />
            {ar.p > 0.95 && <path d={i ? "M690,1150 L717,1153 L716,1125" : "M385,995 L412,992 L404,966"} />}
          </g>
        ))}
      </svg>
    </>
  );
};

// 12 ─ "เซฟคลิปนี้ไว้": summary collage + bookmark sticker. Last scene: no exit.
export const Scene12: React.FC<SceneProps> = () => (
  <>
    <Headline h={210} y={630} from="left" seed="h12" rot={-1.2}>
      <T size={52}>
        <Hi>เซฟไว้</Hi> แล้วลองแก้คำถามของคุณ
      </T>
      <T size={36} weight={500} color={C.inkSoft}>
        ไม่ใช่คำแนะนำการลงทุน
      </T>
    </Headline>
    <Card x={330} y={1080} rot={-4} from="left" delay={3} seed="m12a">
      <TornPaper w={420} h={330} seed="m12a" color={C.paper} tail="right">
        <div style={{ padding: "60px 28px 0", display: "flex", flexDirection: "column", gap: 6 }}>
          {["อายุ 30 · รายได้ประจำ", "เกษียณตอน 60", "เสี่ยงได้ปานกลาง"].map((t) => (
            <div key={t} style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Check size={30} />
              <T size={30} weight={500}>
                {t}
              </T>
            </div>
          ))}
        </div>
      </TornPaper>
      <div style={{ position: "absolute", left: -10, top: -36, transform: "rotate(-5deg)" }}>
        <Tag text="หลัง" bg={C.teal} size={40} seed="m12tag" />
      </div>
      <div style={{ position: "absolute", right: 10, bottom: -30, transform: "rotate(3deg)" }}>
        <Tag text="ตัวอย่างสมมติ" bg={C.ink} size={24} seed="m12ex" />
      </div>
    </Card>
    {["① สถานการณ์", "② เป้าหมาย + เวลา", "③ ความเสี่ยงที่รับได้"].map((t, i) => (
      <Card key={t} x={725} y={960 + i * 105} rot={i % 2 ? 3 : -2} from="right" delay={6 + i * 3} seed={`m12n${i}`}>
        <TornPaper w={360} h={88} seed={`m12n${i}`} color={i % 2 ? C.paper : C.paperDark}>
          <div style={center}>
            <T size={32}>{t}</T>
          </div>
        </TornPaper>
      </Card>
    ))}
    <Card x={725} y={1300} rot={2} from="pop" delay={14} seed="m12tag8">
      <Tag text="สูตรของช่อง" bg={C.ink} size={26} seed="m12tag8" />
    </Card>
    <Card x={820} y={850} rot={12} from="drop" delay={20} seed="bookmark" z={4}>
      <svg width={110} height={150} viewBox="0 0 110 150" style={{ overflow: "visible", filter: "drop-shadow(0 12px 12px rgba(31,41,55,0.18))" }}>
        <path d="M8,4 L102,4 L102,146 L55,112 L8,146 Z" fill={C.coral} stroke="#FFFDF8" strokeWidth={6} strokeLinejoin="round" />
        <path d="M38,52 L52,66 L76,38" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Card>
  </>
);
