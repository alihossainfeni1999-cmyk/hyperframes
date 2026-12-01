import { Audio, Video } from "@remotion/media";
import React from "react";
import { staticFile, useVideoConfig } from "remotion";
import { VOICE_LINES } from "./timing";

/** A scene's Google Flow clip (muted, full frame) plus its narration sentence. */
export const SceneMedia: React.FC<{ scene: number }> = ({ scene }) => {
  const { fps } = useVideoConfig();
  const line = VOICE_LINES[scene - 1];
  return (
    <>
      <Video
        name={`Clip ${scene}`}
        src={staticFile(`clips/clip${scene}.mp4`)}
        muted
        objectFit="cover"
        style={{ position: "absolute", width: "100%", height: "100%" }}
      />
      <Audio
        name={`Voice line ${scene}`}
        src={staticFile("audio/voiceover.mp3")}
        trimBefore={Math.round(line.start * fps)}
        trimAfter={Math.round(line.end * fps)}
      />
    </>
  );
};
