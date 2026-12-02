import {Composition} from 'remotion';
import {Main} from './Main';
import {Short} from './short/Short';
import {Thumbnail} from './short/Thumbnail';
import {Atlas} from './short/Atlas';
import {Night, nightDuration} from './night/Night';
import {MosquitoShort, mosquitoDuration} from './mosquito/MosquitoShort';
import {FoodNoise, foodNoiseDuration} from './foodnoise/FoodNoise';
import {NoSleep, noSleepDuration} from './nosleep/NoSleep';
import {FoodThumb} from './foodnoise/FoodThumb';
import {Story, storyDuration} from './story/Story';
import {CharacterSheet} from './story/CharacterSheet';

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={150} fps={30} width={1920} height={1080} />
    {/* 60 s vertical 3D Short: "5 Body Parts You Can Live Without" */}
    <Composition id="ThumbVertical" component={Thumbnail} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ThumbLandscape" component={Thumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    {/* "Why do we overthink at night?" - English and Bangla */}
    <Composition id="NightEnglish" component={Night} durationInFrames={nightDuration('en')} fps={30} width={1080} height={1920} defaultProps={{lang: 'en' as const}} />
    <Composition id="NightBangla" component={Night} durationInFrames={nightDuration('bn')} fps={30} width={1080} height={1920} defaultProps={{lang: 'bn' as const}} />
    {/* Factomind 3D: "Why do mosquitoes bite some people more?" */}
    <Composition id="Mosquito" component={MosquitoShort} durationInFrames={mosquitoDuration} fps={30} width={1080} height={1920} />
    {/* Factomind 3D: "What is food noise?" */}
    <Composition id="NoSleep" component={NoSleep} durationInFrames={noSleepDuration} fps={30} width={1080} height={1920} />
    <Composition id="NoSleepBangla" component={NoSleep} durationInFrames={noSleepDuration} fps={30} width={1080} height={1920} defaultProps={{lang: 'bn' as const}} />
    <Composition id="FoodNoise" component={FoodNoise} durationInFrames={foodNoiseDuration} fps={30} width={1080} height={1920} />
    <Composition id="FoodThumbVertical" component={FoodThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="FoodThumbLandscape" component={FoodThumb} durationInFrames={1} fps={30} width={1280} height={720} />
    {/* 2D Bangla village story: "জ্বর হলেই অ্যান্টিবায়োটিক?" (16:9) */}
    <Composition id="Story" component={Story} durationInFrames={storyDuration} fps={30} width={1920} height={1080} />
    <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Atlas" component={Atlas} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{rotY: 0.5}} />
    <Composition id="Short" component={Short} durationInFrames={1800} fps={30} width={1080} height={1920} />
    {/* Bangla version */}
    <Composition id="ShortBangla" component={Short} durationInFrames={1800} fps={30} width={1080} height={1920} defaultProps={{lang: 'bn' as const}} />
  </>
);
