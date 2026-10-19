import React from "react";
import { AbsoluteFill } from "remotion";
import { Background, Footer, Logo } from "./components/layers";
import { Hi, MarkerCircle, T, TornPaper } from "./components/paper";
import { Scene1 } from "./scenes/scenes";

// Cover: scene 1 frame + cover text option 1 ("ถาม AI เรื่องเงิน แก้คำถามก่อน!").
export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <Scene1 cue={() => 0} hideHeadline circleDone />
    <Logo />
    <div style={{ position: "absolute", left: 50, top: 290, transform: "rotate(-1.5deg)", zIndex: 20 }}>
      <TornPaper w={870} h={420} seed="cover">
        <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <T size={84}>ถาม AI เรื่องเงิน</T>
          <T size={112} style={{ lineHeight: 1.5 }}>
            <span style={{ position: "relative", display: "inline-block", padding: "0 12px" }}>
              แก้คำถาม
              <MarkerCircle w={470} h={160} progress={1} />
            </span>
            <Hi>ก่อน!</Hi>
          </T>
        </div>
      </TornPaper>
    </div>
    <Footer source={false} />
  </AbsoluteFill>
);
