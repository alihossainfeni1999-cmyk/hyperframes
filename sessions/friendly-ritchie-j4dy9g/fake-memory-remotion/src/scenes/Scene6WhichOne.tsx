import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { CAPTION_FONT, CaptionRow, Word, YELLOW } from "../Caption";
import { SceneMedia } from "../SceneMedia";

/** 25–30 s: "WHICH ONE?" — bounce, then a yellow "COMMENT BELOW" tag. */
export const Scene6WhichOne: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <SceneMedia scene={6} />
      <CaptionRow>
        <Word delay={4} color={YELLOW}>
          WHICH
        </Word>
        <Word
          delay={9}
          style={{
            transform: `scale(1, ${interpolate(frame, [19, 24, 29], [1, 0.86, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })})`,
          }}
        >
          ONE?
        </Word>
      </CaptionRow>
      <Interactive.Div
        name="Comment below tag"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1500,
          display: "flex",
          justifyContent: "center",
          opacity: interpolate(frame, [31, 34, 142, 148], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          scale: interpolate(frame, [31, 36, 39], [0.6, 1.1, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <span
          style={{
            fontFamily: CAPTION_FONT,
            fontStyle: "italic",
            fontWeight: 900,
            fontSize: 62,
            letterSpacing: 3,
            color: "#000000",
            backgroundColor: YELLOW,
            padding: "10px 28px",
            boxShadow: "0 8px 0 rgba(0,0,0,0.55)",
          }}
        >
          COMMENT BELOW
        </span>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
