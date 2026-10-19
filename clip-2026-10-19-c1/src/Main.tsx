import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background, Footer, Logo, Subtitles } from "./components/layers";
import { Scene1, Scene10, Scene11, Scene12, Scene2, Scene3, Scene4, Scene5, Scene8, Scene9, SceneBeforeAfter, SceneProps } from "./scenes/scenes";
import { EXIT_FRAMES, EXIT_LEAD } from "./theme";
import type { Timeline } from "./types";

const SOURCE_SCENES = new Set([2, 3, 4, 9, 10]);
const CAPTIONS: Record<number, string> = {
  3: "เทียบกับคำถามจากคนที่เคยถาม AI เรื่องเงิน",
  10: "คำสั่งละเอียดที่ทีมวิจัยทดลอง ช่วยเรื่องออม/ใช้จ่าย แต่ไม่ช่วยเรื่องปรับพอร์ต",
};

export const Main: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { sceneStarts: s, cues, durationInFrames: total } = timeline;
  const end = (i: number) => (i + 1 < s.length ? s[i + 1] : total); // i is 0-based
  const sceneNo = s.filter((x) => x <= frame).length; // 1-based current scene

  // Old cards are pulled out starting EXIT_LEAD frames before the next trigger, so the next
  // scene's cards slide in as its phrase starts.
  const seq = (from: number, to: number, last: boolean, render: (p: SceneProps) => React.ReactNode) => {
    const cue = (k: string) => cues[k] - from;
    return (
      <Sequence key={from} from={from} durationInFrames={to - from + (last ? 0 : EXIT_FRAMES - EXIT_LEAD)} layout="none">
        {render({ exitAt: last ? undefined : to - from - EXIT_LEAD, cue })}
      </Sequence>
    );
  };

  return (
    <AbsoluteFill>
      <Background />
      {seq(s[0], end(0), false, (p) => <Scene1 {...p} />)}
      {seq(s[1], end(1), false, (p) => <Scene2 {...p} />)}
      {seq(s[2], end(2), false, (p) => <Scene3 {...p} />)}
      {seq(s[3], end(3), false, (p) => <Scene4 {...p} />)}
      {seq(s[4], end(4), false, (p) => <Scene5 {...p} />)}
      {seq(s[5], end(6), false, (p) => <SceneBeforeAfter {...p} afterAt={s[6] - s[5]} />)}
      {seq(s[7], end(7), false, (p) => <Scene8 {...p} />)}
      {seq(s[8], end(8), false, (p) => <Scene9 {...p} />)}
      {seq(s[9], end(9), false, (p) => <Scene10 {...p} />)}
      {seq(s[10], end(10), false, (p) => <Scene11 {...p} />)}
      {seq(s[11], end(11), true, (p) => <Scene12 {...p} />)}
      <Logo />
      <Subtitles pages={timeline.subtitlePages} />
      <Footer source={SOURCE_SCENES.has(sceneNo)} caption={CAPTIONS[sceneNo]} />
      <Audio src={staticFile("voice.mp3")} />
    </AbsoluteFill>
  );
};
