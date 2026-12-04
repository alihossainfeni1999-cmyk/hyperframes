import { Composition } from "remotion";
import { Video, videoSchemaDefaults } from "./Video";
import { HeadRush } from "./headrush/HeadRush";
import { HEADRUSH_FRAMES, HeadRushReal } from "./headrush/HeadRushReal";

const FPS = 30;
const DURATION_SECONDS = 10;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Landscape 16:9 (YouTube) */}
      <Composition
        id="Main3D"
        component={Video}
        durationInFrames={FPS * DURATION_SECONDS}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={videoSchemaDefaults}
      />
      {/* Vertical 9:16 (Shorts / Reels / TikTok) */}
      <Composition
        id="Short3D"
        component={Video}
        durationInFrames={FPS * DURATION_SECONDS}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={videoSchemaDefaults}
      />
      {/* Factomind 3D: "Why Do You See Stars When You Stand Up Fast?" (first 10 s test) */}
      <Composition
        id="HeadRushTest"
        component={HeadRush}
        durationInFrames={FPS * 10}
        fps={FPS}
        width={1080}
        height={1920}
      />
      {/* Factomind 3D: full Short from AI stills + voiceover */}
      <Composition
        id="HeadRushShort"
        component={HeadRushReal}
        durationInFrames={HEADRUSH_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
