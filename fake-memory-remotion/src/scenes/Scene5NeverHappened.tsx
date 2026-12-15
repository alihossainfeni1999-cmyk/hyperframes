import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CaptionRow, RED, Word } from "../Caption";
import { SceneMedia } from "../SceneMedia";

/** 20–25 s: "NEVER HAPPENED" — eerie blur-in, "NEVER" in red. */
export const Scene5NeverHappened: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <SceneMedia scene={5} />
      <CaptionRow
        style={{
          filter: `blur(${interpolate(frame, [4, 22], [18, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}px)`,
        }}
      >
        <Word delay={4} color={RED}>
          NEVER
        </Word>
        <Word delay={9}>
          HAPPENED
        </Word>
      </CaptionRow>
    </AbsoluteFill>
  );
};
