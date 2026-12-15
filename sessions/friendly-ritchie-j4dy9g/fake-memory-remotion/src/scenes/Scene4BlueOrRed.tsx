import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BLUE, CaptionRow, RED, Word } from "../Caption";
import { SceneMedia } from "../SceneMedia";

/** 15–20 s: "BLUE... OR RED?" — real colors, outline flashes blue/red like the glitching shirt. */
export const Scene4BlueOrRed: React.FC = () => {
  const frame = useCurrentFrame();
  const flashing = frame >= 27 && frame < 45;
  const stroke = flashing ? (Math.floor((frame - 27) / 3) % 2 === 0 ? BLUE : RED) : "#000000";
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <SceneMedia scene={4} />
      <CaptionRow>
        <Word delay={4} color={BLUE} strokeColor={stroke}>
          BLUE...
        </Word>
        <Word delay={14} strokeColor={stroke}>
          OR
        </Word>
        <Word delay={19} color={RED} strokeColor={stroke}>
          RED?
        </Word>
      </CaptionRow>
    </AbsoluteFill>
  );
};
