import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Scene } from "./scene/Scene";
import { Captions } from "./captions/Captions";

export type VideoProps = {
  /** File in public/ used as soundtrack / voiceover. Empty string = no audio. */
  audioFile: string;
  /** File in public/ holding captions (Remotion Caption[] JSON). Empty string = no captions. */
  captionsFile: string;
  background: string;
};

export const videoSchemaDefaults: VideoProps = {
  audioFile: "audio.mp3",
  captionsFile: "captions.json",
  background: "#0b0d17",
};

export const Video: React.FC<VideoProps> = ({ audioFile, captionsFile, background }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: background }}>
      <Scene />
      {captionsFile ? <Captions src={staticFile(captionsFile)} /> : null}
      {audioFile ? <Audio src={staticFile(audioFile)} volume={0.8} /> : null}
    </AbsoluteFill>
  );
};
