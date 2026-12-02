import { Composition } from "remotion";
import { Video, videoSchemaDefaults } from "./Video";
import { DiveVideo, diveDefaults } from "./dive/DiveVideo";
import { DURATION_FRAMES as DIVE_FRAMES } from "./dive/timeline";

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
      {/* Factomind 3D Short: the mammalian dive reflex (9:16, 30 fps) */}
      <Composition
        id="DiveReflex"
        component={DiveVideo}
        durationInFrames={DIVE_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={diveDefaults}
      />
    </>
  );
};
