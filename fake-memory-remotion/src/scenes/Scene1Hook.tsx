import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CaptionRow, RED, Word } from "../Caption";
import { SceneMedia } from "../SceneMedia";

/** 0–5 s: "IS IT REAL?" — "REAL?" in red with a glitch shake. */
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <SceneMedia scene={1} />
      <CaptionRow>
        <Word delay={4}>IS</Word>
        <Word delay={9}>IT</Word>
        <Word
          delay={14}
          color={RED}
          style={{
            rotate: `${interpolate(frame, [24, 26, 28, 30, 32, 34], [0, 7, -7, 5, -4, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}deg`,
          }}
        >
          REAL?
        </Word>
      </CaptionRow>
    </AbsoluteFill>
  );
};
