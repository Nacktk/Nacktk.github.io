import React from "react";
import { Composition, Still } from "remotion";
import { Cover } from "./Cover";
import { Main } from "./Main";
import { H, W } from "./theme";
import { timeline } from "./timeline.gen";

export const Root: React.FC = () => (
  <>
    <Composition id="Clip" component={Main} durationInFrames={timeline.durationInFrames} fps={timeline.fps} width={W} height={H} defaultProps={{ timeline }} />
    <Still id="Cover" component={Cover} width={W} height={H} />
  </>
);
