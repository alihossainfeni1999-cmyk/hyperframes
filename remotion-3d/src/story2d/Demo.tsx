import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Person2, PatternDefs } from "./CharacterV2";
import { Courtyard2, Vignette2 } from "./SetsV2";

/** 6 s demo of the v2 cast in the new courtyard. */
export const Story2DDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const z = 1 + 0.04 * (t / 6);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <PatternDefs />
        <g transform={`translate(960,700) scale(${z}) translate(-960,-700)`}>
          <Courtyard2 t={t}>
            <Person2 kind="father" x={330} y={980} t={t} expr="smile" seed={1} arm="hold" armL="hold" />
            <Person2 kind="mother" x={560} y={990} t={t} expr={t > 3 ? "laugh" : "smile"} seed={2} talking={t > 1 && t < 3} />
            <Person2 kind="girl" x={760} y={1010} t={t} expr="smile" seed={3} arm="wave" />
            <Person2 kind="rafiq" x={1000} y={995} t={t} expr="smile" seed={4} talking={t > 3.2 && t < 5} arm={t > 3.2 ? "point" : "down"} facing={-1} />
            <Person2 kind="bhabi" x={1230} y={990} t={t} expr={t > 2 ? "angry" : "neutral"} seed={5} arm="hips" armL="hips" facing={-1} />
            <Person2 kind="brother" x={1450} y={995} t={t} expr="worried" seed={6} facing={-1} />
            <Person2 kind="boy" x={1640} y={1010} t={t} expr="laugh" seed={7} facing={-1} walk={null} />
          </Courtyard2>
        </g>
        <Vignette2 />
      </svg>
    </AbsoluteFill>
  );
};
