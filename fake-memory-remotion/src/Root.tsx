import { Composition, Folder } from "remotion";
import { MemoryDemo3D } from "./demo3d/MemoryDemo3D";
import { FakeMemoryShort } from "./FakeMemoryShort";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2NotAVideo } from "./scenes/Scene2NotAVideo";
import { Scene3Rebuilt } from "./scenes/Scene3Rebuilt";
import { Scene4BlueOrRed } from "./scenes/Scene4BlueOrRed";
import { Scene5NeverHappened } from "./scenes/Scene5NeverHappened";
import { Scene6WhichOne } from "./scenes/Scene6WhichOne";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="FakeMemory-Scenes">
        <Composition id="Scene1Hook" component={Scene1Hook} width={1080} height={1920} fps={30} durationInFrames={150} />
        <Composition id="Scene2NotAVideo" component={Scene2NotAVideo} width={1080} height={1920} fps={30} durationInFrames={150} />
        <Composition id="Scene3Rebuilt" component={Scene3Rebuilt} width={1080} height={1920} fps={30} durationInFrames={150} />
        <Composition id="Scene4BlueOrRed" component={Scene4BlueOrRed} width={1080} height={1920} fps={30} durationInFrames={150} />
        <Composition id="Scene5NeverHappened" component={Scene5NeverHappened} width={1080} height={1920} fps={30} durationInFrames={150} />
        <Composition id="Scene6WhichOne" component={Scene6WhichOne} width={1080} height={1920} fps={30} durationInFrames={150} />
      </Folder>
      <Composition
        id="MemoryDemo3D"
        component={MemoryDemo3D}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={300}
      />
      <Composition
        id="FakeMemoryShort"
        component={FakeMemoryShort}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={900}
      />
    </>
  );
};
