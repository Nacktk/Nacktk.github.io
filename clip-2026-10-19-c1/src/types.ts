export type SubUnit = { text: string; space: boolean; start: number; end: number };
export type SubPage = { units: SubUnit[]; start: number; end: number };
export type Timeline = {
  fps: number;
  audioSec: number;
  durationInFrames: number;
  sceneStarts: number[];
  cues: Record<string, number>;
  subtitlePages: SubPage[];
};
