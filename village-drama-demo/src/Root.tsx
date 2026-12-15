import React from "react";
import { Composition } from "remotion";
import { Video, TOTAL_FRAMES } from "./Video";
import { FPS } from "./kit";

export const RemotionRoot: React.FC = () => (
  <Composition id="VillageDemo" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
