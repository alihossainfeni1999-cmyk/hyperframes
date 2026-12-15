import { Composition } from "remotion";
import { Video, videoSchemaDefaults } from "./Video";
import { BadMemories, TOTAL_FRAMES } from "./bad-memories/BadMemories";
import { MayerBank, TOTAL as MAYER_TOTAL } from "./mayer-bank/Story";
import { MayerBankThumb } from "./mayer-bank/Thumb";
import { ChibiDemo } from "./chibi/ChibiBoy";
import { Story2DDemo } from "./story2d/Demo";
import { MotionDemo } from "./story2d/MotionDemo";
import { DadarTinerThala, TOTAL as DADA_TOTAL } from "./dada-thala/Story";
import { DadaThumb } from "./dada-thala/Thumb";
import { DadaThumbAI } from "./dada-thala/ThumbAI";
import { DadaThumbV3 } from "./dada-thala/ThumbV3";
import { SquareOverlay } from "./dada-thala/SquareOverlay";
import { DadaThumbSquare } from "./dada-thala/ThumbSquare";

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
      {/* Factomind 3D Short: "Why Do Bad Memories Stick?" (9:16, 35 s) */}
      <Composition
        id="BadMemories"
        component={BadMemories}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      {/* Bangla 2D cartoon drama: "মায়ের মাটির ব্যাংক" (16:9) */}
      <Composition id="MayerBank" component={MayerBank} durationInFrames={MAYER_TOTAL} fps={FPS} width={1920} height={1080} />
      <Composition id="MayerBankThumb" component={MayerBankThumb} durationInFrames={1} fps={FPS} width={1280} height={720} />
      <Composition id="ChibiDemo" component={ChibiDemo} durationInFrames={120} fps={FPS} width={1080} height={1920} />
      <Composition id="Story2DDemo" component={Story2DDemo} durationInFrames={180} fps={FPS} width={1920} height={1080} />
      <Composition id="MotionDemo" component={MotionDemo} durationInFrames={240} fps={FPS} width={1920} height={1080} />
      {/* Bangla 2D drama: "দাদার টিনের থালা" (16:9, ~5 min) */}
      <Composition id="DadarTinerThala" component={DadarTinerThala} durationInFrames={DADA_TOTAL} fps={FPS} width={1920} height={1080} />
      <Composition id="DadaThumb" component={DadaThumb} durationInFrames={1} fps={FPS} width={1280} height={720} />
      <Composition id="DadaThumbAI" component={DadaThumbAI} durationInFrames={1} fps={FPS} width={1280} height={720} defaultProps={{ src: "dada-thala/thumb-ai-1.png" }} />
      <Composition id="DadaThumbV3" component={DadaThumbV3} durationInFrames={1} fps={FPS} width={1280} height={720} defaultProps={{ hook1: "বুড়া হইলে তোমারেও", hook2: "এই থালায় খাইতে দিমু!" }} />
      <Composition id="SquareOverlay" component={SquareOverlay} durationInFrames={1} fps={FPS} width={1080} height={1080} />
      <Composition id="DadaThumbSquare" component={DadaThumbSquare} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    </>
  );
};
