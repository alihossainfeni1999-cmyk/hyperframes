import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CaptionRow, GOLD, Word } from "../Caption";
import { SceneMedia } from "../SceneMedia";

/** Flip a word down into place, like a puzzle piece landing. */
const flipIn = (frame: number, delay: number) =>
  `perspective(700px) rotateX(${interpolate(frame, [delay, delay + 8], [-90, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  })}deg)`;

/** 10–15 s: "REBUILT EVERY TIME" — words flip in, "REBUILT" in gold. */
export const Scene3Rebuilt: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <SceneMedia scene={3} />
      <CaptionRow>
        <Word delay={4} color={GOLD} style={{ transform: flipIn(frame, 4) }}>
          REBUILT
        </Word>
        <div style={{ flexBasis: "100%", height: 0 }} />
        <Word delay={9} style={{ transform: flipIn(frame, 9) }}>
          EVERY
        </Word>
        <Word delay={14} style={{ transform: flipIn(frame, 14) }}>
          TIME
        </Word>
      </CaptionRow>
    </AbsoluteFill>
  );
};
