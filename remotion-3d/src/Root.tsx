import { Composition } from "remotion";
import { Video, videoSchemaDefaults } from "./Video";
import { HypnicJerk, HYPNIC_FRAMES } from "./hypnic/HypnicJerk";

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
      {/* Short: Why You Feel Like You're Falling Before Sleep (hypnic jerk) */}
      <Composition id="HypnicJerk" component={HypnicJerk} durationInFrames={HYPNIC_FRAMES} fps={30} width={1080} height={1920} />
      {/* Same Short using Google Flow (Veo) footage for the shots */}
      <Composition id="HypnicJerkFlow" component={HypnicJerk} durationInFrames={HYPNIC_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ flow: true }} />
    </>
  );
};
