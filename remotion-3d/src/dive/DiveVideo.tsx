import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { DiveScene } from "./DiveScene";
import { Hud } from "./Hud";
import { DiveCaptions } from "./DiveCaptions";

export type DiveProps = { audioFile: string; clean?: boolean };
export const diveDefaults: DiveProps = { audioFile: "dive-reflex/mix.wav", clean: false };

/** "What happens in your first 60 seconds underwater" — Factomind 3D Short. */
export const DiveVideo: React.FC<DiveProps> = ({ audioFile, clean }) => (
  <AbsoluteFill style={{ backgroundColor: "#02050d" }}>
    <DiveScene />
    {clean ? null : <Hud />}
    {clean ? null : <DiveCaptions src={staticFile("dive-reflex/captions.json")} />}
    {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
  </AbsoluteFill>
);
