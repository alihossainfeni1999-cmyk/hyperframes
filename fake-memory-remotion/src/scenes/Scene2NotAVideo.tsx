import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CaptionRow, Word, YELLOW } from "../Caption";
import { SceneMedia } from "../SceneMedia";

/** 5–10 s: "NOT A VIDEO" — the line slides up, "VIDEO" in yellow. */
export const Scene2NotAVideo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <SceneMedia scene={2} />
      <CaptionRow
        style={{
          translate: interpolate(frame, [4, 12], ["0px 60px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Word delay={4}>NOT</Word>
        <Word delay={9}>A</Word>
        <Word delay={14} color={YELLOW}>
          VIDEO
        </Word>
      </CaptionRow>
    </AbsoluteFill>
  );
};
