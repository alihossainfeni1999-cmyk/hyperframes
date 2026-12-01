import { Audio } from "@remotion/media";
import { AbsoluteFill, Series, staticFile } from "remotion";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2NotAVideo } from "./scenes/Scene2NotAVideo";
import { Scene3Rebuilt } from "./scenes/Scene3Rebuilt";
import { Scene4BlueOrRed } from "./scenes/Scene4BlueOrRed";
import { Scene5NeverHappened } from "./scenes/Scene5NeverHappened";
import { Scene6WhichOne } from "./scenes/Scene6WhichOne";
import { musicVolume } from "./timing";

/** The full 30-second Short: six 5-second scenes plus the music bed. */
export const FakeMemoryShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Series>
        <Series.Sequence name="1 Hook" durationInFrames={150}>
          <Scene1Hook />
        </Series.Sequence>
        <Series.Sequence name="2 Not a video" durationInFrames={150}>
          <Scene2NotAVideo />
        </Series.Sequence>
        <Series.Sequence name="3 Rebuilt" durationInFrames={150}>
          <Scene3Rebuilt />
        </Series.Sequence>
        <Series.Sequence name="4 Blue or red" durationInFrames={150}>
          <Scene4BlueOrRed />
        </Series.Sequence>
        <Series.Sequence name="5 Never happened" durationInFrames={150}>
          <Scene5NeverHappened />
        </Series.Sequence>
        <Series.Sequence name="6 Which one" durationInFrames={150}>
          <Scene6WhichOne />
        </Series.Sequence>
      </Series>
      <Audio name="Music" src={staticFile("audio/music.mp3")} volume={musicVolume} />
    </AbsoluteFill>
  );
};
